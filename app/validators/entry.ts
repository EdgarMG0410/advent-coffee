import vine from '@vinejs/vine'

const text = (max = 120) => vine.string().trim().maxLength(max).optional()
const amount = () => vine.number().min(0).max(100000).optional()
const sense = () => vine.number().range([0, 5]).optional()
/** Qué café de la caja: 1 → "13.1", 2 → "13.2"… */
const slot = () => vine.number().withoutDecimals().range([1, 9]).optional()

export const entryValidator = vine.compile(
  vine.object({
    slot: slot(),
    producer: text(),
    varietal: text(),
    process: text(),
    region: text(),
    roaster: text(),
    roastLevel: text(),
    producerNotes: text(500),

    method: text(),
    coffeeG: amount(),
    waterMl: amount(),
    ratio: amount(),
    temperatureC: amount(),
    grind: text(),
    totalTime: vine.string().trim().regex(/^\d{1,3}(:\d{1,2})?$/).optional(),
    stepsText: text(5000),

    flavors: vine.array(vine.string().trim().maxLength(60)).optional(),
    flavorsExtra: text(500),
    myNotes: text(5000),
    myRating: vine.number().range([1, 5]).optional(),
    aroma: sense(),
    acidity: sense(),
    sweetness: sense(),
    body: sense(),
    bitterness: sense(),
    aftertaste: sense(),
  })
)

export const companionValidator = vine.compile(
  vine.object({
    slot: slot(),
    name: vine.string().trim().minLength(1).maxLength(80),
    flavors: vine.array(vine.string().trim().maxLength(60)).optional(),
    flavorsExtra: text(500),
    notes: text(3000),
    rating: vine.number().range([1, 5]).optional(),
  })
)
