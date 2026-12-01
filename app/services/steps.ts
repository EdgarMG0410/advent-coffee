import type { RecipeStep } from '#models/entry'

/**
 * Los pasos se editan como texto, uno por línea:
 *   Bloom · 50 ml · 0:45
 *   Primer vertido · 150 ml · 1:00 · en espiral
 */
export function stepsToText(steps: RecipeStep[] | null | undefined) {
  return (steps ?? [])
    .map((s) => {
      const parts = [s.title]
      if (s.waterAmount) parts.push(`${s.waterAmount} ml`)
      if (s.durationSeconds) {
        const m = Math.floor(s.durationSeconds / 60)
        parts.push(`${m}:${String(s.durationSeconds % 60).padStart(2, '0')}`)
      }
      if (s.description) parts.push(s.description)
      return parts.join(' · ')
    })
    .join('\n')
}

export function textToSteps(text: string | null | undefined): RecipeStep[] {
  return (text ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [title, ...rest] = line.split(/\s*[·|]\s*/)
      const step: RecipeStep = { title: title || 'Paso', description: '', waterAmount: 0, durationSeconds: 0 }
      const free: string[] = []
      for (const part of rest) {
        const water = part.match(/^(\d+(?:[.,]\d+)?)\s*(ml|g)$/i)
        const clock = part.match(/^(\d{1,3}):(\d{2})$/)
        const secs = part.match(/^(\d+)\s*(s|seg|segundos)$/i)
        if (water) step.waterAmount = Number.parseFloat(water[1].replace(',', '.'))
        else if (clock) step.durationSeconds = Number(clock[1]) * 60 + Number(clock[2])
        else if (secs) step.durationSeconds = Number(secs[1])
        else free.push(part)
      }
      step.description = free.join(' · ')
      return step
    })
}

export function parseClock(value: string | null | undefined) {
  if (!value) return null
  const [m, s] = value.split(':')
  return Number(m) * 60 + Number(s ?? 0)
}
