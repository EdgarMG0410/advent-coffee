import { DateTime } from 'luxon'
import env from '#start/env'

export const ADVENT_DAYS = 24

const zone = () => env.get('ADVENT_TZ') || 'local'

export function adventYear() {
  return env.get('ADVENT_YEAR') ?? DateTime.now().setZone(zone()).year
}

export function today() {
  return DateTime.now().setZone(zone()).startOf('day')
}

export function dateForDay(day: number) {
  return DateTime.fromObject({ year: adventYear(), month: 12, day }, { zone: zone() }).setLocale(
    'es'
  )
}

export function isValidDay(day: number) {
  return Number.isInteger(day) && day >= 1 && day <= ADVENT_DAYS
}

export function isUnlocked(day: number) {
  if (env.get('ADVENT_UNLOCK_ALL')) return true
  return today() >= dateForDay(day)
}

export function daysUntil(day: number) {
  return Math.max(0, Math.ceil(dateForDay(day).diff(today(), 'days').days))
}

export function dayMeta(day: number) {
  const date = dateForDay(day)
  return {
    day,
    date,
    weekday: date.toFormat('ccc'),
    longLabel: date.toFormat("cccc d 'de' LLLL"),
    isToday: date.hasSame(today(), 'day'),
    unlocked: isUnlocked(day),
    daysUntil: daysUntil(day),
  }
}

/**
 * Notas de cata sugeridas, agrupadas como una mini rueda de sabores.
 */
export const FLAVOR_GROUPS: { name: string; emoji: string; flavors: string[] }[] = [
  {
    name: 'Dulce',
    emoji: '🍯',
    flavors: ['Chocolate', 'Cacao', 'Caramelo', 'Panela', 'Miel', 'Vainilla', 'Azúcar morena'],
  },
  {
    name: 'Frutal',
    emoji: '🍒',
    flavors: [
      'Frutos rojos',
      'Cereza',
      'Cítricos',
      'Naranja',
      'Durazno',
      'Manzana',
      'Uva',
      'Tropical',
      'Fruta deshidratada',
    ],
  },
  { name: 'Floral', emoji: '🌸', flavors: ['Jazmín', 'Azahar', 'Hibisco', 'Té negro'] },
  {
    name: 'Nueces y especias',
    emoji: '🌰',
    flavors: ['Nuez', 'Almendra', 'Avellana', 'Canela', 'Clavo', 'Especiado'],
  },
  { name: 'Otros', emoji: '✨', flavors: ['Vino', 'Tostado', 'Cereal', 'Herbal', 'Ácido brillante'] },
]

export const KNOWN_FLAVORS = FLAVOR_GROUPS.flatMap((g) => g.flavors)

export const SENSORY_AXES = [
  { key: 'aroma', label: 'Aroma' },
  { key: 'acidity', label: 'Acidez' },
  { key: 'sweetness', label: 'Dulzor' },
  { key: 'body', label: 'Cuerpo' },
  { key: 'bitterness', label: 'Amargor' },
  { key: 'aftertaste', label: 'Retrogusto' },
] as const

/**
 * Junta los chips marcados con las notas escritas a mano ("mandarina, cacao")
 * en una sola lista separada por comas, sin repetidos.
 */
export function joinFlavors(checked: string[] | undefined | null, extra: string | undefined | null) {
  const all = [...(checked ?? []), ...(extra ?? '').split(',')]
    .map((f) => f.trim())
    .filter(Boolean)
  const seen = new Set<string>()
  const unique = all.filter((f) => !seen.has(f.toLowerCase()) && seen.add(f.toLowerCase()))
  return unique.length ? unique.join(', ') : null
}

/** Separa una lista guardada en chips conocidos y notas libres. */
export function splitFlavors(value: string | null | undefined) {
  const list = (value ?? '')
    .split(',')
    .map((f) => f.trim())
    .filter(Boolean)
  return {
    checked: list.filter((f) => KNOWN_FLAVORS.includes(f)),
    extra: list.filter((f) => !KNOWN_FLAVORS.includes(f)).join(', '),
  }
}
