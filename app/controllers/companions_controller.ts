import type { HttpContext } from '@adonisjs/core/http'
import Entry from '#models/entry'
import Companion from '#models/companion'
import { companionValidator } from '#validators/entry'
import { isUnlocked, isValidDay, joinFlavors } from '#services/advent'

export default class CompanionsController {
  async store({ params, request, response, session }: HttpContext) {
    const day = Number(params.day)
    if (!isValidDay(day) || !isUnlocked(day)) return response.redirect('/')

    const p = await request.validateUsing(companionValidator)
    const slot = Entry.pickSlot(await Entry.forDay(day), p.slot)
    const entry = await Entry.firstOrCreate({ day, slot })
    await entry.related('companions').create({
      name: p.name,
      flavors: joinFlavors(p.flavors, p.flavorsExtra),
      notes: p.notes ?? null,
      rating: p.rating ?? null,
    })

    session.flash('success', `Notas de ${p.name} guardadas 💛`)
    return response.redirect(`/dia/${day}?cafe=${slot}#acompanantes`)
  }

  async destroy({ params, response }: HttpContext) {
    const companion = await Companion.query().where('id', params.id).preload('entry').firstOrFail()
    const { day, slot } = companion.entry
    await companion.delete()
    return response.redirect(`/dia/${day}?cafe=${slot}#acompanantes`)
  }
}
