/*
|--------------------------------------------------------------------------
| Environment variables service
|--------------------------------------------------------------------------
|
| The `Env.create` method creates an instance of the Env service. The
| service validates the environment variables and also cast values
| to JavaScript data types.
|
*/

import { Env } from '@adonisjs/core/env'

export default await Env.create(new URL('../', import.meta.url), {
  NODE_ENV: Env.schema.enum(['development', 'production', 'test'] as const),
  PORT: Env.schema.number(),
  APP_KEY: Env.schema.string(),
  HOST: Env.schema.string({ format: 'host' }),
  LOG_LEVEL: Env.schema.string(),

  /*
  |----------------------------------------------------------
  | Variables for configuring session package
  |----------------------------------------------------------
  */
  SESSION_DRIVER: Env.schema.enum(['cookie', 'memory'] as const),

  /*
  |----------------------------------------------------------
  | Calendario de adviento
  |----------------------------------------------------------
  */
  ADVENT_YEAR: Env.schema.number.optional(),
  ADVENT_TZ: Env.schema.string.optional(),
  ADVENT_UNLOCK_ALL: Env.schema.boolean.optional(),
  DRIPPIA_API_URL: Env.schema.string.optional(),

  /*
  |----------------------------------------------------------
  | Neon: Postgres y Object Storage (los escribe `neon env pull`)
  |----------------------------------------------------------
  */
  DATABASE_URL: Env.schema.string.optional(),
  NEON_BUCKET: Env.schema.string.optional(),
  AWS_ACCESS_KEY_ID: Env.schema.string.optional(),
  AWS_SECRET_ACCESS_KEY: Env.schema.string.optional(),
  AWS_ENDPOINT_URL_S3: Env.schema.string.optional(),
  AWS_REGION: Env.schema.string.optional(),
})
