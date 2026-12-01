import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Entry from '#models/entry'

export default class Companion extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column() declare entryId: number
  @column() declare name: string
  @column() declare flavors: string | null
  @column() declare notes: string | null
  @column() declare rating: number | null

  @belongsTo(() => Entry)
  declare entry: BelongsTo<typeof Entry>

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null

  get flavorList() {
    return (this.flavors ?? '')
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)
  }
}
