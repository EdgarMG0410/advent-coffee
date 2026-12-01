import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'entries'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.integer('day').notNullable().unique()

      // El café
      table.string('coffee_name').nullable()
      table.string('roaster').nullable()
      table.string('origin').nullable()
      table.string('process').nullable()
      table.string('varietal').nullable()
      table.string('roast_level').nullable()

      // La receta (normalmente importada de Drippia)
      table.string('drippia_code').nullable()
      table.string('method').nullable()
      table.float('coffee_g').nullable()
      table.float('water_ml').nullable()
      table.float('ratio').nullable()
      table.float('temperature_c').nullable()
      table.string('grind').nullable()
      table.integer('total_time_sec').nullable()
      table.text('steps').nullable()
      table.text('drippia_raw').nullable()

      // Mi bitácora
      table.text('my_flavors').nullable()
      table.text('my_notes').nullable()
      table.integer('my_rating').nullable()
      table.integer('aroma').nullable()
      table.integer('acidity').nullable()
      table.integer('sweetness').nullable()
      table.integer('body').nullable()
      table.integer('bitterness').nullable()
      table.integer('aftertaste').nullable()

      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
