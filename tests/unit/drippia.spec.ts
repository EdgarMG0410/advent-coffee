import { test } from '@japa/runner'
import { mapRecipe, parseShareCode } from '#services/drippia'
import { stepsToText, textToSteps } from '#services/steps'
import { joinFlavors, splitFlavors } from '#services/advent'

test.group('Drippia · código de receta', () => {
  test('acepta link, código con guion, esquema antiguo y mensaje completo', ({ assert }) => {
    assert.equal(parseShareCode('https://drippia.app/r/ABC2345'), 'ABC2345')
    assert.equal(parseShareCode('abc-2345'), 'ABC2345')
    assert.equal(parseShareCode('drippia://recipe?code=abc2345'), 'ABC2345')
    assert.equal(parseShareCode('Mira mi receta 👉 https://drippia.app/r/XYZ2345?x=1 ☕'), 'XYZ2345')
  })

  test('rechaza códigos con letras ambiguas o largo incorrecto', ({ assert }) => {
    assert.isNull(parseShareCode('ABC0I1L'))
    assert.isNull(parseShareCode('ABC23'))
    assert.isNull(parseShareCode(''))
  })
})

test.group('Drippia · mapeo de receta', () => {
  test('convierte el snapshot compartido en campos del día', ({ assert }) => {
    const fields = mapRecipe({
      method: 'V60',
      coffeeG: 15,
      waterMl: 250,
      ratio: 16.7,
      temperatureC: 93,
      coffeeSnapshot: { name: 'Etiopía Hambela', farm: 'Finca Hambela', region: 'Guji', process: 'Natural', varietal: 'Heirloom', roastLevel: 'Claro' },
      grinderSnapshot: { name: 'Comandante C40', clicks: 22 },
      steps: [
        { title: 'Bloom', description: 'Preinfusión', waterAmount: 45, durationSeconds: 40 },
        { type: 'pour', water_ml: 205, time_sec: 110 },
      ],
    })
    assert.deepEqual(fields.coffee, {
      producer: 'Finca Hambela',
      varietal: 'Heirloom',
      process: 'Natural',
      region: 'Guji',
      roaster: null,
      roastLevel: 'Claro',
    })
    assert.equal(fields.method, 'V60')
    assert.equal(fields.coffeeG, 15)
    assert.equal(fields.grind, 'Comandante C40 · 22 clicks')
    assert.deepEqual(fields.steps[1], {
      title: 'pour',
      description: '',
      waterAmount: 205,
      durationSeconds: 110,
    })
  })
})

test.group('Pasos y notas de cata', () => {
  test('los pasos van y vuelven del texto editable', ({ assert }) => {
    const steps = [
      { title: 'Bloom', description: '', waterAmount: 50, durationSeconds: 45 },
      { title: 'Vertido', description: 'en espiral', waterAmount: 200, durationSeconds: 75 },
    ]
    assert.equal(stepsToText(steps), 'Bloom · 50 ml · 0:45\nVertido · 200 ml · 1:15 · en espiral')
    assert.deepEqual(textToSteps(stepsToText(steps)), steps)
  })

  test('junta chips y notas libres sin repetir', ({ assert }) => {
    const joined = joinFlavors(['Chocolate', 'Miel'], 'mandarina, chocolate , ')
    assert.equal(joined, 'Chocolate, Miel, mandarina')
    assert.deepEqual(splitFlavors(joined), { checked: ['Chocolate', 'Miel'], extra: 'mandarina' })
  })
})
