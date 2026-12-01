import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Algunas cajas del calendario traen más de un café: el primero vive en
 * `entries` y los demás aquí, con las mismas seis entidades reutilizables.
 */
export default class extends BaseSchema {
  protected tableName = 'extra_coffees'

  async up() {
    this.schema.createTable(this.tableName, (t) => {
      t.increments('id')
      t.integer('entry_id').unsigned().notNullable().references('id').inTable('entries').onDelete('CASCADE')
      t.integer('position').notNullable().defaultTo(2)
      t.integer('producer_id').unsigned().nullable().references('id').inTable('producers').onDelete('SET NULL')
      t.integer('varietal_id').unsigned().nullable().references('id').inTable('varietals').onDelete('SET NULL')
      t.integer('process_id').unsigned().nullable().references('id').inTable('processes').onDelete('SET NULL')
      t.integer('region_id').unsigned().nullable().references('id').inTable('regions').onDelete('SET NULL')
      t.integer('roaster_id').unsigned().nullable().references('id').inTable('roasters').onDelete('SET NULL')
      t.integer('roast_level_id').unsigned().nullable().references('id').inTable('roast_levels').onDelete('SET NULL')
      t.text('producer_notes').nullable()
      t.timestamp('created_at')
      t.timestamp('updated_at')
      t.unique(['entry_id', 'position'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
