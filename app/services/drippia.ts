import env from '#start/env'
import type { RecipeStep } from '#models/entry'

const DEFAULT_API = 'https://ehfcgfgdjpzmaqxn2u6z3dc2be0zddvq.lambda-url.us-east-1.on.aws/api'
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'
const CODE_LENGTH = 7

export class DrippiaError extends Error {}

const sanitize = (raw: string) => raw.replace(/[\s-]/g, '').toUpperCase()
const isValid = (code: string) =>
  code.length === CODE_LENGTH && [...code].every((c) => ALPHABET.includes(c))

/**
 * Acepta lo mismo que la app: el link `drippia.app/r/<código>`, el esquema
 * antiguo `drippia://recipe?code=<código>`, el código suelto (con o sin guion)
 * o el mensaje completo de "compartir" que contiene el link.
 */
export function parseShareCode(input: string): string | null {
  const text = input.trim()
  if (!text) return null

  const url = text.match(/https?:\/\/(?:www\.)?drippia\.app\/r\/([^/?#\s]+)/i)
  if (url) {
    const code = sanitize(url[1])
    return isValid(code) ? code : null
  }

  const legacy = text.match(/drippia:\/\/recipe\?(?:[^\s]*&)?code=([^&\s]+)/i)
  if (legacy) {
    const code = sanitize(legacy[1])
    return isValid(code) ? code : null
  }

  const code = sanitize(text)
  return isValid(code) ? code : null
}

type Json = Record<string, any>

const pick = (obj: Json | null | undefined, ...keys: string[]) => {
  for (const key of keys) {
    const value = obj?.[key]
    if (value !== undefined && value !== null && value !== '') return value
  }
  return null
}

const num = (value: unknown) => {
  const n = typeof value === 'string' ? Number.parseFloat(value) : value
  return typeof n === 'number' && Number.isFinite(n) ? n : null
}

export function mapRecipe(raw: Json) {
  const recipe: Json = raw.recipe ?? raw.data ?? raw
  const coffee: Json = pick(recipe, 'coffeeSnapshot', 'coffee_snapshot') ?? {}
  const grinder: Json = pick(recipe, 'grinderSnapshot', 'grinder_snapshot') ?? {}

  const clicks = pick(grinder, 'clicks', 'grindClicks', 'grind_clicks')
  const grind = [
    pick(grinder, 'name', 'model', 'brand'),
    clicks !== null ? `${clicks} clicks` : null,
    pick(grinder, 'grindLevel', 'grind_level', 'level'),
  ]
    .filter(Boolean)
    .join(' · ')

  const steps: RecipeStep[] = (Array.isArray(recipe.steps) ? recipe.steps : []).map((s: Json) => ({
    title: pick(s, 'title', 'type') ?? 'Paso',
    description: pick(s, 'description') ?? '',
    waterAmount: num(pick(s, 'waterAmount', 'water_ml')) ?? 0,
    durationSeconds: num(pick(s, 'durationSeconds', 'time_sec')) ?? 0,
  }))

  return {
    coffee: {
      producer: pick(coffee, 'farm', 'producer', 'finca') as string | null,
      varietal: pick(coffee, 'varietal', 'variety') as string | null,
      process: pick(coffee, 'process') as string | null,
      region: pick(coffee, 'region', 'origin', 'country') as string | null,
      roaster: pick(coffee, 'roaster', 'roastery', 'brand') as string | null,
      roastLevel: pick(coffee, 'roastLevel', 'roast_level') as string | null,
    },
    method: pick(recipe, 'method'),
    coffeeG: num(pick(recipe, 'coffeeG', 'coffee_g')),
    waterMl: num(pick(recipe, 'waterMl', 'water_ml')),
    ratio: num(pick(recipe, 'ratio')),
    temperatureC: num(pick(recipe, 'temperatureC', 'temperature_c')),
    totalTimeSec: num(pick(recipe, 'totalTimeSec', 'total_time_sec')),
    grind: grind || null,
    steps,
  }
}

export async function fetchSharedRecipe(input: string) {
  const code = parseShareCode(input)
  if (!code) {
    throw new DrippiaError(
      'No reconocí ese código. Pega el link drippia.app/r/… o el código de 7 letras.'
    )
  }

  const base = (env.get('DRIPPIA_API_URL') || DEFAULT_API).replace(/\/$/, '')
  let response: Response
  try {
    response = await fetch(`${base}/shares/recipe/${code}`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(10_000),
    })
  } catch {
    throw new DrippiaError('No pude conectar con Drippia. Revisa tu conexión e inténtalo de nuevo.')
  }

  if (response.status === 404) {
    throw new DrippiaError(`No encontré ninguna receta con el código ${code}.`)
  }
  if (!response.ok) {
    throw new DrippiaError(`Drippia respondió con un error (${response.status}).`)
  }

  const raw = (await response.json()) as Json
  return { code, raw, fields: mapRecipe(raw) }
}
