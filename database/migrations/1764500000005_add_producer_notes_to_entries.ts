import { BaseSchema } from '@adonisjs/lucid/schema'

/** Notas de cata que declara el productor o la tostadora (no las mías). */
export default class extends BaseSchema {
  protected tableName = 'entries'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.text('producer_notes').nullable()
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('producer_notes')
    })
  }
}
