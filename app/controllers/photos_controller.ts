import type { HttpContext } from '@adonisjs/core/http'
import { cuid } from '@adonisjs/core/helpers'
import { readFile } from 'node:fs/promises'
import Entry from '#models/entry'
import Photo from '#models/photo'
import { isUnlocked, isValidDay } from '#services/advent'
import { photoStore, SIGNED_URL_SECONDS } from '#services/photo_store'

const SAFE_NAME = /^[\w-]+\.(jpe?g|png|webp|gif|heic|heif)$/i

export default class PhotosController {
  async store({ params, request, response, session }: HttpContext) {
    const day = Number(params.day)
    if (!isValidDay(day) || !isUnlocked(day)) return response.redirect('/')

    const files = request.files('photos', {
      size: '15mb',
      extnames: ['jpg', 'jpeg', 'png', 'webp', 'gif', 'heic', 'heif'],
    })
    const slot = Entry.pickSlot(await Entry.forDay(day), request.input('slot'))
    if (files.length === 0) {
      session.flash('error', 'Elige al menos una foto 📷')
      return response.redirect(`/dia/${day}?cafe=${slot}#fotos`)
    }

    const entry = await Entry.firstOrCreate({ day, slot })
    const caption = request.input('caption') || null
    const rejected: string[] = []

    for (const file of files) {
      if (!file.isValid) {
        rejected.push(`${file.clientName}: ${file.errors.map((e) => e.message).join(', ')}`)
        continue
      }
      const filename = `dia${day}-${cuid()}.${file.extname!.toLowerCase()}`
      try {
        const body = await readFile(file.tmpPath!)
        const contentType = file.type && file.subtype ? `${file.type}/${file.subtype}` : undefined
        await photoStore().upload(filename, body, { contentType })
      } catch (error) {
        rejected.push(`${file.clientName}: no se pudo subir`)
        console.error('[fotos] upload falló', error)
        continue
      }
      await entry.related('photos').create({ filename, caption })
    }

    const saved = files.length - rejected.length
    if (saved) session.flash('success', `${saved} foto${saved === 1 ? '' : 's'} guardada${saved === 1 ? '' : 's'} 📸`)
    if (rejected.length) session.flash('error', `No pude guardar: ${rejected.join(' · ')}`)
    return response.redirect(`/dia/${day}?cafe=${slot}#fotos`)
  }

  async destroy({ params, response }: HttpContext) {
    const photo = await Photo.query().where('id', params.id).preload('entry').firstOrFail()
    const { day, slot } = photo.entry
    await photoStore()
      .delete(photo.filename)
      .catch((error) => console.error('[fotos] delete falló', error))
    await photo.delete()
    return response.redirect(`/dia/${day}?cafe=${slot}#fotos`)
  }

  async serve({ params, response }: HttpContext) {
    if (!SAFE_NAME.test(params.file)) return response.notFound()
    // El bucket es privado: redirige a un enlace firmado de corta duración.
    const url = await photoStore().url(params.file, { expiresIn: SIGNED_URL_SECONDS })
    response.header('Cache-Control', `private, max-age=${SIGNED_URL_SECONDS - 300}`)
    return response.redirect(url)
  }
}
