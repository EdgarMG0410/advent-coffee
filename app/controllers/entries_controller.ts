import type { HttpContext } from '@adonisjs/core/http'
import Entry from '#models/entry'
import { entryValidator } from '#validators/entry'
import {
  FLAVOR_GROUPS,
  SENSORY_AXES,
  dayMeta,
  isValidDay,
  joinFlavors,
  splitFlavors,
} from '#services/advent'
import { parseClock, stepsToText, textToSteps } from '#services/steps'
import { DrippiaError, fetchSharedRecipe } from '#services/drippia'
import { COFFEE_CATALOGS, catalogOptions, resolveCoffee } from '#services/catalog'

export default class EntriesController {
  /** Devuelve el día pedido o corta la petición si no existe o aún no toca. */
  private guardDay({ params, response, session }: HttpContext) {
    const day = Number(params.day)
    if (!isValidDay(day)) {
      response.redirect('/')
      return null
    }
    const meta = dayMeta(day)
    if (!meta.unlocked) {
      session.flash(
        'notice',
        `Paciencia ☕ La puerta ${day} se abre en ${meta.daysUntil} día${meta.daysUntil === 1 ? '' : 's'}.`
      )
      response.redirect('/')
      return null
    }
    return meta
  }

  /** Pestañas 13.1 / 13.2… de una caja con varios cafés. */
  private tabs(entries: Entry[], active: number, href: (slot: number) => string) {
    return entries.map((e) => ({
      slot: e.slot,
      label: e.label,
      title: e.title,
      href: href(e.slot),
      active: e.slot === active,
    }))
  }

  async show(ctx: HttpContext) {
    const meta = this.guardDay(ctx)
    if (!meta) return

    const entries = await Entry.forDay(meta.day)
      .withScopes((scopes) => scopes.withCoffee())
      .preload('companions', (q) => q.orderBy('id', 'asc'))
      .preload('photos', (q) => q.orderBy('id', 'asc'))
    const slot = Entry.pickSlot(entries, ctx.request.input('cafe'))
    const entry = entries.find((e) => e.slot === slot) ?? null

    return ctx.view.render('pages/day', {
      meta,
      entries,
      entry,
      slot,
      boxTitle: Entry.boxTitle(entries.filter((e) => e.hasCoffee)),
      tabs: entries.length > 1 ? this.tabs(entries, slot, (s) => `/dia/${meta.day}?cafe=${s}`) : [],
      catalogs: COFFEE_CATALOGS,
      flavorGroups: FLAVOR_GROUPS,
      sensoryAxes: SENSORY_AXES,
      prev: meta.day > 1 ? meta.day - 1 : null,
      next: meta.day < 24 && dayMeta(meta.day + 1).unlocked ? meta.day + 1 : null,
    })
  }

  async edit(ctx: HttpContext) {
    const meta = this.guardDay(ctx)
    if (!meta) return

    const entries = await Entry.forDay(meta.day).withScopes((scopes) => scopes.withCoffee())
    const slot = Entry.pickSlot(entries, ctx.request.input('cafe'), true)
    const entry = entries.find((e) => e.slot === slot) ?? null
    const href = (s: number) => `/dia/${meta.day}/editar?cafe=${s}`
    const nextSlot = Math.max(0, ...entries.map((e) => e.slot)) + 1

    const tabs = this.tabs(entries, slot, href)
    if (!entry) {
      tabs.push({ slot, label: `${meta.day}.${slot}`, title: 'Café nuevo', href: href(slot), active: true })
    } else if (entries.length < 9) {
      tabs.push({ slot: nextSlot, label: '＋', title: 'Otro café de la caja', href: href(nextSlot), active: false })
    }

    const coffee = Object.fromEntries(
      COFFEE_CATALOGS.map((c) => [c.field, entry?.[c.field]?.name ?? ''])
    )
    return ctx.view.render('pages/day_edit', {
      meta,
      entry,
      slot,
      tabs,
      coffee,
      catalogs: COFFEE_CATALOGS,
      options: await catalogOptions(),
      flavors: splitFlavors(entry?.myFlavors),
      stepsText: stepsToText(entry?.steps),
      flavorGroups: FLAVOR_GROUPS,
      sensoryAxes: SENSORY_AXES,
    })
  }

  async update(ctx: HttpContext) {
    const meta = this.guardDay(ctx)
    if (!meta) return

    const p = await ctx.request.validateUsing(entryValidator)
    const slot = Entry.pickSlot(await Entry.forDay(meta.day), p.slot, true)
    const v = <T>(value: T | undefined) => value ?? null
    // Un slider en 0 significa "no lo evalué".
    const sense = (value: number | undefined) => value || null

    await Entry.updateOrCreate(
      { day: meta.day, slot },
      {
        ...(await resolveCoffee(p)),
        producerNotes: joinFlavors(null, p.producerNotes),
        method: v(p.method),
        coffeeG: v(p.coffeeG),
        waterMl: v(p.waterMl),
        ratio: v(p.ratio),
        temperatureC: v(p.temperatureC),
        grind: v(p.grind),
        totalTimeSec: parseClock(p.totalTime),
        steps: textToSteps(p.stepsText),
        myFlavors: joinFlavors(p.flavors, p.flavorsExtra),
        myNotes: v(p.myNotes),
        myRating: v(p.myRating),
        aroma: sense(p.aroma),
        acidity: sense(p.acidity),
        sweetness: sense(p.sweetness),
        body: sense(p.body),
        bitterness: sense(p.bitterness),
        aftertaste: sense(p.aftertaste),
      }
    )

    ctx.session.flash('success', '¡Guardado en tu bitácora! ☕✨')
    return ctx.response.redirect(`/dia/${meta.day}?cafe=${slot}`)
  }

  async importDrippia(ctx: HttpContext) {
    const meta = this.guardDay(ctx)
    if (!meta) return

    const slot = Entry.pickSlot(await Entry.forDay(meta.day), ctx.request.input('slot'), true)
    try {
      const { code, raw, fields } = await fetchSharedRecipe(ctx.request.input('code', ''))
      const { coffee, ...recipe } = fields
      // Solo pisa lo que Drippia sí trae; lo que ya escribiste se queda.
      const filled = Object.fromEntries(
        Object.entries(recipe).filter(([, value]) =>
          Array.isArray(value) ? value.length > 0 : value !== null
        )
      )
      await Entry.updateOrCreate(
        { day: meta.day, slot },
        {
          ...filled,
          ...(await resolveCoffee(coffee, true)),
          drippiaCode: code,
          drippiaRaw: JSON.stringify(raw),
        }
      )
      ctx.session.flash('success', `Receta ${code} importada desde Drippia 🎉 Revisa y completa tus notas.`)
    } catch (error) {
      if (!(error instanceof DrippiaError)) throw error
      ctx.session.flash('error', error.message)
    }
    return ctx.response.redirect(`/dia/${meta.day}/editar?cafe=${slot}`)
  }
}
