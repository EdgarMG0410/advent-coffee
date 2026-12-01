import app from '@adonisjs/core/services/app'
import env from '#start/env'
import { defineConfig } from '@adonisjs/lucid'

const migrations = {
  naturalSort: true,
  paths: ['database/migrations'],
}

/**
 * Con DATABASE_URL (Neon / Lakebase Postgres) la app usa Postgres con el
 * driver `pg` sobre la URL con pooling; sin ella, cae a SQLite local.
 */
const dbConfig = defineConfig({
  connection: env.get('DATABASE_URL') ? 'pg' : 'sqlite',
  connections: {
    pg: {
      client: 'pg',
      connection: {
        // `pg` ya trata sslmode=require como verify-full; se declara explícito.
        connectionString: env.get('DATABASE_URL')?.replace('sslmode=require', 'sslmode=verify-full'),
      },
      pool: { min: 0, max: 10 },
      migrations,
    },
    sqlite: {
      client: 'better-sqlite3',
      connection: {
        filename: app.makePath('storage/db.sqlite3'),
      },
      useNullAsDefault: true,
      migrations,
    },
  },
})

export default dbConfig
