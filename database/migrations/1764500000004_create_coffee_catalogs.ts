import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * El café del calendario no trae un "nombre": se identifica por quién lo
 * produce, su varietal, proceso, región, la casa tostadora y el tueste.
 * Cada uno es su propia entidad para poder reutilizarlos entre días.
 */
const CATALOGS = [
  { table: 'producers', column: 'producer_id', legacy: null },
  { table: 'varietals', column: 'varietal_id', legacy: 'varietal' },
  { table: 'processes', column: 'process_id', legacy: 'process' },
  { table: 'regions', column: 'region_id', legacy: 'origin' },
  { table: 'roasters', column: 'roaster_id', legacy: 'roaster' },
  { table: 'roast_levels', column: 'roast_level_id', legacy: 'roast_level' },
] as const

const LEGACY_COLUMNS = ['coffee_name', 'roaster', 'origin', 'process', 'varietal', 'roast_level']

export default class extends BaseSchema {
  async up() {
    for (const { table } of CATALOGS) {
      this.schema.createTable(table, (t) => {
        t.increments('id')
        t.string('name').notNullable().unique()
        t.timestamp('created_at')
        t.timestamp('updated_at')
      })
    }

    this.schema.alterTable('entries', (t) => {
      for (const { table, column } of CATALOGS) {
        t.integer(column).unsigned().nullable().references('id').inTable(table).onDelete('SET NULL')
      }
    })

    // Pasa lo que ya estuviera escrito como texto a sus entidades.
    this.defer(async (db) => {
      const now = new Date()
      const rows = await db.from('entries').select('*')
      for (const row of rows) {
        const update: Record<string, number> = {}
        for (const { table, column, legacy } of CATALOGS) {
          const name = legacy ? String(row[legacy] ?? '').trim() : ''
          if (!name) continue
          let item = await db.from(table).where('name', name).first()
          if (!item) {
            await db.table(table).insert({ name, created_at: now, updated_at: now })
            item = await db.from(table).where('name', name).first()
          }
          update[column] = item.id
        }
        if (Object.keys(update).length) await db.from('entries').where('id', row.id).update(update)
      }
    })

    this.schema.alterTable('entries', (t) => {
      t.dropColumns(...LEGACY_COLUMNS)
    })
  }

  async down() {
    this.schema.alterTable('entries', (t) => {
      t.string('coffee_name').nullable()
      for (const legacy of LEGACY_COLUMNS.slice(1)) t.string(legacy).nullable()
      t.dropColumns(...CATALOGS.map((c) => c.column))
    })
    for (const { table } of [...CATALOGS].reverse()) this.schema.dropTable(table)
  }
}
