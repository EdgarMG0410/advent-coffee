import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Entry from '#models/entry'

export default class Photo extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column() declare entryId: number
  @column() declare filename: string
  @column() declare caption: string | null

  @belongsTo(() => Entry)
  declare entry: BelongsTo<typeof Entry>

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null

  get url() {
    return `/recuerdos/${this.filename}`
  }
}
