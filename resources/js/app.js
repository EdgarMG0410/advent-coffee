// Muestra el valor de los sliders sensoriales mientras se mueven.
document.querySelectorAll('input[type="range"][data-output]').forEach((input) => {
  const output = input.parentElement.querySelector('output')
  input.addEventListener('input', () => (output.textContent = input.value))
})

// Vista previa de las fotos antes de subirlas.
document.querySelectorAll('input[type="file"][data-preview]').forEach((input) => {
  const preview = document.querySelector(input.dataset.preview)
  const label = input.closest('.dropzone')?.querySelector('.dropzone__text')
  input.addEventListener('change', () => {
    preview.replaceChildren()
    for (const file of input.files) {
      const img = document.createElement('img')
      img.src = URL.createObjectURL(file)
      img.alt = file.name
      preview.append(img)
    }
    if (label) {
      const n = input.files.length
      label.textContent = n ? `${n} foto${n === 1 ? '' : 's'} lista${n === 1 ? '' : 's'} para subir` : 'Elige fotos de este café'
    }
  })
})

// Los avisos se desvanecen solos.
document.querySelectorAll('.toast--ok, .toast--info').forEach((toast) => {
  setTimeout(() => toast.classList.add('is-hiding'), 4500)
})

// ───────────── gabinete del calendario: 3D ─────────────
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const cabinet = document.querySelector('.cabinet')
const doorsGrid = cabinet?.querySelector('.doors')

// El gabinete se inclina siguiendo el cursor.
if (doorsGrid && !reduceMotion && window.matchMedia('(hover: hover)').matches) {
  cabinet.addEventListener('pointermove', (e) => {
    const r = cabinet.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    doorsGrid.style.setProperty('--ry', `${(x * 7).toFixed(2)}deg`)
    doorsGrid.style.setProperty('--rx', `${(-y * 6).toFixed(2)}deg`)
  })
  cabinet.addEventListener('pointerleave', () => {
    doorsGrid.style.setProperty('--ry', '0deg')
    doorsGrid.style.setProperty('--rx', '0deg')
  })
}

// Al abrir una puerta, la hoja gira del todo y se acerca antes de navegar.
document.querySelectorAll('a.door').forEach((door) => {
  door.addEventListener('click', (e) => {
    if (reduceMotion || e.defaultPrevented || e.button !== 0) return
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    door.classList.add('is-opening')
    doorsGrid?.classList.add('has-opening')
    document.body.classList.add('is-leaving')
    setTimeout(() => (window.location.href = door.href), 650)
  })
})

// Las puertas cerradas sólo traquetean.
document.querySelectorAll('[data-locked]').forEach((door) => {
  door.addEventListener('click', () => {
    door.classList.remove('is-rattling')
    void door.offsetWidth
    door.classList.add('is-rattling')
  })
  door.addEventListener('animationend', (e) => {
    if (e.animationName === 'lock-swing') door.classList.remove('is-rattling')
  })
})

// Al volver con "atrás" (bfcache) la puerta no debe quedar abierta.
window.addEventListener('pageshow', (e) => {
  if (!e.persisted) return
  document.querySelectorAll('.door.is-opening').forEach((d) => d.classList.remove('is-opening'))
  doorsGrid?.classList.remove('has-opening')
  document.body.classList.remove('is-leaving')
})
