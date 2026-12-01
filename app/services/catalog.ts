import Producer from '#models/producer'
import Varietal from '#models/varietal'
import CoffeeProcess from '#models/process'
import Region from '#models/region'
import Roaster from '#models/roaster'
import RoastLevel from '#models/roast_level'
import type CatalogItem from '#models/catalog_item'

type CatalogModel = typeof CatalogItem

/**
 * Las seis entidades del café, en el orden en que se muestran.
 * `field` es el nombre del input del formulario; `column` la FK en entries.
 */
export const COFFEE_CATALOGS = [
  {
    field: 'producer',
    column: 'producerId',
    label: 'Productor',
    emoji: '👩‍🌾',
    placeholder: 'Finca, productor o cooperativa',
    model: Producer as CatalogModel,
    suggestions: [] as string[],
  },
  {
    field: 'varietal',
    column: 'varietalId',
    label: 'Varietal',
    emoji: '🌱',
    placeholder: 'Gesha, Caturra, Bourbon…',
    model: Varietal as CatalogModel,
    suggestions: ['Gesha', 'Caturra', 'Bourbon', 'Typica', 'Catuaí', 'SL28', 'Pacamara', 'Heirloom', 'Castillo'],
  },
  {
    field: 'process',
    column: 'processId',
    label: 'Proceso',
    emoji: '💧',
    placeholder: 'Lavado, natural, honey…',
    model: CoffeeProcess as CatalogModel,
    suggestions: ['Lavado', 'Natural', 'Honey', 'Semi-lavado', 'Anaeróbico', 'Maceración carbónica'],
  },
  {
    field: 'region',
    column: 'regionId',
    label: 'Región / origen',
    emoji: '📍',
    placeholder: 'Huila, Colombia',
    model: Region as CatalogModel,
    suggestions: [] as string[],
  },
  {
    field: 'roaster',
    column: 'roasterId',
    label: 'Casa tostadora',
    emoji: '🔥',
    placeholder: '¿Quién lo tostó?',
    model: Roaster as CatalogModel,
    suggestions: [] as string[],
  },
  {
    field: 'roastLevel',
    column: 'roastLevelId',
    label: 'Tueste',
    emoji: '🌡️',
    placeholder: 'Claro, medio, oscuro…',
    model: RoastLevel as CatalogModel,
    suggestions: ['Claro', 'Medio-claro', 'Medio', 'Medio-oscuro', 'Oscuro'],
  },
] as const

export type CoffeeField = (typeof COFFEE_CATALOGS)[number]['field']

/**
 * Devuelve el id de la entidad con ese nombre, creándola si no existe.
 * Ignora mayúsculas y espacios para no duplicar "Lavado" y "lavado ".
 */
export async function resolveCatalogId(model: CatalogModel, raw: string | null | undefined) {
  const name = (raw ?? '').trim().replace(/\s+/g, ' ')
  if (!name) return null
  const existing = await model.query().whereRaw('lower(name) = ?', [name.toLowerCase()]).first()
  if (existing) return existing.id
  const created = await model.create({ name })
  return created.id
}

/** Convierte { producer: 'Finca X', … } en { producerId: 3, … }. */
export async function resolveCoffee(values: Partial<Record<CoffeeField, string | null>>, onlyFilled = false) {
  const ids: Record<string, number | null> = {}
  for (const catalog of COFFEE_CATALOGS) {
    const value = values[catalog.field]
    if (onlyFilled && !value) continue
    ids[catalog.column] = await resolveCatalogId(catalog.model, value)
  }
  return ids
}

/** Opciones para autocompletar: lo que ya usaste + sugerencias comunes. */
export async function catalogOptions() {
  const options: Record<string, string[]> = {}
  for (const catalog of COFFEE_CATALOGS) {
    const used = (await catalog.model.query().orderBy('name')).map((item) => item.name)
    const lower = new Set(used.map((n) => n.toLowerCase()))
    options[catalog.field] = [...used, ...catalog.suggestions.filter((s) => !lower.has(s.toLowerCase()))]
  }
  return options
}
