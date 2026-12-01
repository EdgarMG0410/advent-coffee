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

// ───────────── navidad ─────────────

// Nieve cayendo; el cursor mueve un poco el viento.
const snowCanvas = document.querySelector('.snowfall')
if (snowCanvas && !reduceMotion) {
  const ctx = snowCanvas.getContext('2d')
  let w = 0
  let h = 0
  let wind = 0
  let windTarget = 0
  const flakes = []
  const makeFlake = (anywhere) => {
    const z = Math.random()
    return {
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : -8,
      z,
      r: 0.6 + z * 2.2,
      vy: 0.35 + z * 1.1,
      phase: Math.random() * Math.PI * 2,
      amp: 0.3 + Math.random() * 0.8,
    }
  }
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    w = window.innerWidth
    h = window.innerHeight
    snowCanvas.width = w * dpr
    snowCanvas.height = h * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const count = Math.round(Math.min(160, (w * h) / 9000))
    while (flakes.length < count) flakes.push(makeFlake(true))
    flakes.length = count
  }
  resize()
  window.addEventListener('resize', resize)
  window.addEventListener('pointermove', (e) => (windTarget = (e.clientX / w - 0.5) * 1.2))

  let last = performance.now()
  const tick = (now) => {
    const dt = Math.min(3, (now - last) / 16.7)
    last = now
    wind += (windTarget - wind) * 0.02
    ctx.clearRect(0, 0, w, h)
    ctx.fillStyle = '#fbf6ea'
    for (const f of flakes) {
      f.phase += 0.01 * dt
      f.y += f.vy * dt
      f.x += (Math.sin(f.phase) * f.amp + wind * (0.4 + f.z)) * dt * 0.6
      if (f.y > h + 6) Object.assign(f, makeFlake(false))
      if (f.x > w + 6) f.x = -6
      else if (f.x < -6) f.x = w + 6
      ctx.globalAlpha = 0.3 + f.z * 0.55
      ctx.beginPath()
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2)
      ctx.fill()
    }
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}

// Muñeco de nieve: al tocarlo le vuela la cabeza.
const snowman = document.querySelector('.snowman')
if (snowman) {
  const lines = ['¡Ay!', '¡Mi cabeza!', '¡Otra vez no!', '¡Feliz Navidad!', '¡Ese café pega!', '¡Jo, jo, jo!']
  const say = snowman.querySelector('.snowman__say')
  let lastLine = -1

  snowman.addEventListener('click', () => {
    if (snowman.classList.contains('is-popped')) return
    let i = Math.floor(Math.random() * lines.length)
    if (i === lastLine) i = (i + 1) % lines.length
    lastLine = i
    say.textContent = lines[i]

    if (reduceMotion) return
    snowman.classList.add('is-popped')
    for (let n = 0; n < 12; n++) {
      const puff = document.createElement('span')
      puff.className = 'puff'
      const angle = -Math.PI * (0.1 + Math.random() * 0.8)
      const dist = 30 + Math.random() * 40
      puff.style.setProperty('--dx', `${Math.cos(angle) * dist}px`)
      puff.style.setProperty('--dy', `${Math.sin(angle) * dist}px`)
      snowman.append(puff)
      puff.addEventListener('animationend', () => puff.remove())
    }
  })

  snowman.addEventListener('animationend', (e) => {
    if (e.animationName === 'head-pop') snowman.classList.remove('is-popped')
  })
}

// Trineo de Santa: cruza el cielo cada 35–70 s dejando chispas doradas.
const sleigh = document.querySelector('.sleigh')
if (sleigh && !reduceMotion) {
  const sparkle = (x, y) => {
    const s = document.createElement('span')
    s.className = 'sparkle'
    s.style.left = `${x + (Math.random() - 0.5) * 10}px`
    s.style.top = `${y + (Math.random() - 0.5) * 8}px`
    s.style.setProperty('--sx', `${(Math.random() - 0.5) * 24}px`)
    document.body.append(s)
    s.addEventListener('animationend', () => s.remove())
  }

  const schedule = (ms = 35000 + Math.random() * 35000) => setTimeout(fly, ms)

  function fly() {
    if (document.hidden) return schedule(5000)
    const vw = window.innerWidth
    const vh = window.innerHeight
    const w = sleigh.offsetWidth
    const dir = Math.random() < 0.5 ? 1 : -1
    sleigh.classList.toggle('is-left', dir < 0)

    const y0 = vh * (0.05 + Math.random() * 0.18)
    const arc = vh * (0.04 + Math.random() * 0.06)
    const frames = []
    for (let k = 0; k <= 40; k++) {
      const t = k / 40
      const travel = (vw + w * 1.3) * t
      const x = dir > 0 ? -w * 1.1 + travel : vw + w * 0.2 - travel
      const y = y0 - Math.sin(t * Math.PI) * arc + Math.sin(t * Math.PI * 7) * 6
      const r = Math.cos(t * Math.PI * 7) * 2.5 * dir - (t - 0.5) * 6 * dir
      const s = 0.75 + 0.25 * Math.sin(t * Math.PI)
      frames.push({ transform: `translate3d(${x}px, ${y}px, 0) rotate(${r}deg) scale(${s})` })
    }

    sleigh.style.visibility = 'visible'
    const anim = sleigh.animate(frames, { duration: 11000 + Math.random() * 3000, easing: 'linear' })
    const trail = setInterval(() => {
      const b = sleigh.getBoundingClientRect()
      sparkle(dir > 0 ? b.left + b.width * 0.08 : b.right - b.width * 0.08, b.top + b.height * 0.85)
    }, 60)
    anim.onfinish = () => {
      clearInterval(trail)
      sleigh.style.visibility = 'hidden'
      schedule()
    }
  }

  schedule(6000 + Math.random() * 6000)
}
