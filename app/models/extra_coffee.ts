import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Producer from '#models/producer'
import Varietal from '#models/varietal'
import CoffeeProcess from '#models/process'
import Region from '#models/region'
import Roaster from '#models/roaster'
import RoastLevel from '#models/roast_level'

/** Un café adicional dentro de la misma caja (día) del calendario. */
export default class ExtraCoffee extends BaseModel {
  static table = 'extra_coffees'

  @column({ isPrimary: true })
  declare id: number

  @column() declare entryId: number
  @column() declare position: number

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

  @column() declare producerNotes: string | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null

  private nameOf(relation: 'producer' | 'varietal' | 'region') {
    return (this.$preloaded[relation] as unknown as { name: string } | null | undefined)?.name ?? null
  }

  get title() {
    return this.nameOf('producer') ?? this.nameOf('varietal') ?? this.nameOf('region')
  }

  get producerNoteList() {
    return (this.producerNotes ?? '')
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)
  }
}
