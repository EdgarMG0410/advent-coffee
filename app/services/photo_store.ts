import { Files } from 'files-sdk'
import { neon } from 'files-sdk/neon'
import env from '#start/env'

/** Los enlaces firmados duran una hora; el navegador puede cachearlos un poco menos. */
export const SIGNED_URL_SECONDS = 3600

let files: Files | null = null

/**
 * Fotos en Neon Object Storage (bucket privado, compatible con S3).
 * Las credenciales de la rama vienen de las variables AWS_* que escribe
 * `neon env pull`; en la base sólo se guarda la clave del objeto.
 */
export function photoStore() {
  files ??= new Files({
    adapter: neon({
      bucket: env.get('NEON_BUCKET') ?? 'uploads',
      endpoint: env.get('AWS_ENDPOINT_URL_S3'),
      region: env.get('AWS_REGION'),
      accessKeyId: env.get('AWS_ACCESS_KEY_ID'),
      secretAccessKey: env.get('AWS_SECRET_ACCESS_KEY'),
      defaultUrlExpiresIn: SIGNED_URL_SECONDS,
    }),
  })
  return files
}
