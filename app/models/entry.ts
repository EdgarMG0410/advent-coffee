import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column, hasMany, scope } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import type { ModelQueryBuilderContract } from '@adonisjs/lucid/types/model'
import Companion from '#models/companion'
import Photo from '#models/photo'
import Producer from '#models/producer'
import Varietal from '#models/varietal'
import CoffeeProcess from '#models/process'
import Region from '#models/region'
import Roaster from '#models/roaster'
import RoastLevel from '#models/roast_level'

export interface RecipeStep {
  title: string
  description?: string
  waterAmount?: number
  durationSeconds?: number
}

const splitTags = (value: string | null) =>
  (value ?? '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean)

export default class Entry extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare day: number

  /** Número del café dentro de la caja del día: 1 → "13.1", 2 → "13.2"… */
  @column()
  declare slot: number

  // El café: cada dato es su propia entidad reutilizable
  @column() declare producerId: number | null
  @column() declare varietalId: number | null
  @column() declare processId: number | null
  @column() declare regionId: number | null
  @column() declare roasterId: number | null
  @column() declare roastLevelId: number | null

  @belongsTo(() => Producer) declare producer: BelongsTo<typeof Producer>
  @belongsTo(() => Varietal) declare varietal: BelongsTo<typeof Varietal>
  @belongsTo(() => CoffeeProcess) declare process: BelongsTo<typeof CoffeeProcess>
  @belongsTo(() => Region) declare region: BelongsTo<typeof Region>
  @belongsTo(() => Roaster) declare roaster: BelongsTo<typeof Roaster>
  @belongsTo(() => RoastLevel) declare roastLevel: BelongsTo<typeof RoastLevel>

  /** Notas de cata según el productor / la tostadora, separadas por coma. */
  @column() declare producerNotes: string | null

  @column() declare drippiaCode: string | null
  @column() declare method: string | null
  @column() declare coffeeG: number | null
  @column() declare waterMl: number | null
  @column() declare ratio: number | null
  @column() declare temperatureC: number | null
  @column() declare grind: string | null
  @column() declare totalTimeSec: number | null

  @column({
    prepare: (value: RecipeStep[] | null) => (value?.length ? JSON.stringify(value) : null),
    consume: (value: string | null) => (value ? JSON.parse(value) : []),
  })
  declare steps: RecipeStep[]

  @column({ serializeAs: null })
  declare drippiaRaw: string | null

  @column() declare myFlavors: string | null
  @column() declare myNotes: string | null
  @column() declare myRating: number | null
  @column() declare aroma: number | null
  @column() declare acidity: number | null
  @column() declare sweetness: number | null
  @column() declare body: number | null
  @column() declare bitterness: number | null
  @column() declare aftertaste: number | null

  @hasMany(() => Companion)
  declare companions: HasMany<typeof Companion>

  @hasMany(() => Photo)
  declare photos: HasMany<typeof Photo>

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null

  /** Precarga las seis entidades del café en una consulta de Entry. */
  static withCoffee = scope((query: ModelQueryBuilderContract<typeof Entry>) => {
    query
      .preload('producer')
      .preload('varietal')
      .preload('process')
      .preload('region')
      .preload('roaster')
      .preload('roastLevel')
  })

  /** Nombre de la entidad ya precargada, o null. */
  private nameOf(relation: 'producer' | 'varietal' | 'process' | 'region' | 'roaster' | 'roastLevel') {
    return (this.$preloaded[relation] as unknown as { name: string } | null | undefined)?.name ?? null
  }

  get hasCoffee() {
    return Boolean(
      this.producerId ||
        this.varietalId ||
        this.processId ||
        this.regionId ||
        this.roasterId ||
        this.roastLevelId
    )
  }

  /**
   * El café no trae nombre: lo llamamos por su productor y, si no hay,
   * por su varietal o región.
   */
  get title() {
    return this.nameOf('producer') ?? this.nameOf('varietal') ?? this.nameOf('region')
  }

  /** "13.2": el día y, si la caja trae varios cafés, cuál de ellos. */
  get label() {
    return `${this.day}.${this.slot}`
  }

  /** Los cafés de un día, en el orden de la caja. */
  static forDay(day: number) {
    return Entry.query().where('day', day).orderBy('slot', 'asc')
  }

  /**
   * El slot pedido si ese café ya existe (o, con `allowNew`, si es el
   * siguiente libre); si no, el primero de la caja.
   */
  static pickSlot(entries: Entry[], raw: unknown, allowNew = false) {
    const wanted = Number(raw)
    const slots = entries.map((e) => e.slot)
    const next = Math.max(0, ...slots) + 1
    if (slots.includes(wanted) || (allowNew && wanted === next)) return wanted
    return slots[0] ?? 1
  }

  /** Título con todos los cafés de una caja: "Dionel Chilito & Banko Taratu". */
  static boxTitle(entries: Entry[]) {
    return entries.map((e) => e.title).filter(Boolean).join(' & ') || null
  }

  /** "Gesha · Lavado · Huila" sin repetir lo que ya es el título. */
  get subtitle() {
    const title = this.title
    const parts = [this.nameOf('varietal'), this.nameOf('process'), this.nameOf('region')].filter(
      (p): p is string => Boolean(p) && p !== title
    )
    return parts.length ? parts.join(' · ') : null
  }

  get producerNoteList() {
    return splitTags(this.producerNotes)
  }

  get myFlavorList() {
    return splitTags(this.myFlavors)
  }

  get hasRecipe() {
    return Boolean(this.method || this.coffeeG || this.waterMl || this.steps?.length)
  }

  get ratioLabel() {
    const ratio = this.ratio ?? (this.coffeeG && this.waterMl ? this.waterMl / this.coffeeG : null)
    return ratio ? `1:${Math.round(ratio * 10) / 10}` : null
  }

  get totalTimeLabel() {
    if (!this.totalTimeSec) return null
    const m = Math.floor(this.totalTimeSec / 60)
    const s = String(this.totalTimeSec % 60).padStart(2, '0')
    return `${m}:${s}`
  }
}
