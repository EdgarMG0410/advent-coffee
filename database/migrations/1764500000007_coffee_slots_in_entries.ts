import { BaseSchema } from '@adonisjs/lucid/schema'

const COFFEE_COLUMNS = [
  'producer_id',
  'varietal_id',
  'process_id',
  'region_id',
  'roaster_id',
  'roast_level_id',
  'producer_notes',
] as const

/**
 * Cada café de una caja es ahora una entrada completa (13.1, 13.2…) con su
 * propia receta, notas, acompañantes y fotos: `entries` gana `slot` y los
 * cafés de `extra_coffees` pasan a ser entradas con su número de slot.
 */
export default class extends BaseSchema {
  async up() {
    this.schema.alterTable('entries', (t) => {
      t.integer('slot').notNullable().defaultTo(1)
    })
    this.schema.alterTable('entries', (t) => {
      t.dropUnique(['day'])
      t.unique(['day', 'slot'])
    })

    this.defer(async (db) => {
      const extras = await db
        .from('extra_coffees')
        .join('entries', 'entries.id', 'extra_coffees.entry_id')
        .select('entries.day', 'extra_coffees.*')
      for (const extra of extras) {
        await db.table('entries').insert({
          day: extra.day,
          slot: extra.position,
          ...Object.fromEntries(COFFEE_COLUMNS.map((c) => [c, extra[c]])),
          created_at: extra.created_at,
          updated_at: extra.updated_at,
        })
      }
    })

    this.schema.dropTable('extra_coffees')
  }

  async down() {
    this.schema.createTable('extra_coffees', (t) => {
      t.increments('id')
      t.integer('entry_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('entries')
        .onDelete('CASCADE')
      t.integer('position').notNullable().defaultTo(2)
      t.integer('producer_id')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('producers')
        .onDelete('SET NULL')
      t.integer('varietal_id')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('varietals')
        .onDelete('SET NULL')
      t.integer('process_id')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('processes')
        .onDelete('SET NULL')
      t.integer('region_id')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('regions')
        .onDelete('SET NULL')
      t.integer('roaster_id')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('roasters')
        .onDelete('SET NULL')
      t.integer('roast_level_id')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('roast_levels')
        .onDelete('SET NULL')
      t.text('producer_notes').nullable()
      t.timestamp('created_at')
      t.timestamp('updated_at')
      t.unique(['entry_id', 'position'])
    })

    // Solo el café vuelve a extra_coffees; recetas y notas de slots > 1 se pierden.
    this.defer(async (db) => {
      const extras = await db.from('entries').where('slot', '>', 1)
      for (const extra of extras) {
        const main = await db.from('entries').where({ day: extra.day, slot: 1 }).first()
        if (!main) continue
        await db.table('extra_coffees').insert({
          entry_id: main.id,
          position: extra.slot,
          ...Object.fromEntries(COFFEE_COLUMNS.map((c) => [c, extra[c]])),
          created_at: extra.created_at,
          updated_at: extra.updated_at,
        })
      }
      await db.from('entries').where('slot', '>', 1).delete()
    })

    this.schema.alterTable('entries', (t) => {
      t.dropUnique(['day', 'slot'])
      t.unique(['day'])
    })
    this.schema.alterTable('entries', (t) => {
      t.dropColumn('slot')
    })
  }
}
