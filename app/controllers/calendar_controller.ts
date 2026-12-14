import type { HttpContext } from '@adonisjs/core/http'
import Entry from '#models/entry'
import { ADVENT_DAYS, adventYear, dayMeta } from '#services/advent'

export default class CalendarController {
  async index({ view }: HttpContext) {
    const entries = await Entry.query()
      .withScopes((scopes) => scopes.withCoffee())
      .preload('photos', (q) => q.orderBy('id', 'asc'))
      .preload('companions')
      .orderBy('slot', 'asc')
    const byDay = new Map<number, Entry[]>()
    for (const e of entries) byDay.set(e.day, [...(byDay.get(e.day) ?? []), e])

    // Una puerta por día, aunque la caja traiga varios cafés.
    const doors = Array.from({ length: ADVENT_DAYS }, (_, i) => {
      const meta = dayMeta(i + 1)
      const box = byDay.get(i + 1) ?? []
      const served = box.filter((e) => e.hasCoffee)
      const roasters = [...new Set(served.map((e) => e.roaster?.name).filter(Boolean))]
      return {
        ...meta,
        done: served.length > 0,
        title: Entry.boxTitle(served),
        roasters: roasters.join(' · ') || null,
        rating: box.find((e) => e.myRating)?.myRating ?? null,
        cover: box.flatMap((e) => e.photos)[0]?.url ?? null,
      }
    })

    const logged = new Set(entries.filter((e) => e.hasCoffee || e.myNotes || e.myFlavors).map((e) => e.day))
    const rated = entries.filter((e) => e.myRating)
    const flavorCount = new Map<string, number>()
    for (const e of entries) {
      for (const f of e.myFlavorList) flavorCount.set(f, (flavorCount.get(f) ?? 0) + 1)
    }
    const topFlavors = [...flavorCount.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([flavor, count]) => ({ flavor, count }))
    const favorite = [...rated].sort((a, b) => (b.myRating ?? 0) - (a.myRating ?? 0))[0] ?? null
    const companionNames = new Set(entries.flatMap((e) => e.companions.map((c) => c.name.trim())))

    return view.render('pages/calendar', {
      year: adventYear(),
      doors,
      stats: {
        logged: logged.size,
        total: ADVENT_DAYS,
        photos: entries.reduce((n, e) => n + e.photos.length, 0),
        companions: companionNames.size,
        topFlavors,
        favorite,
      },
    })
  }
}
