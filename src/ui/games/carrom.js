// Braddell void deck carrom. Distances are canvas units, time is in seconds.
export const instructions = 'Tap or drag to aim the mint striker. Slide to line up a shot, set power and press Strike. On a keyboard use A/D to slide, left/right to aim, up/down for power and Space to strike. Pocket both colours in 12 shots. The pink queen scores double.'

const INK = '#14202b', CREAM = '#fbf0de', MINT = '#8fdcac', GOLD = '#f5c451'
const TAU = 2 * Math.PI
const LOW = 28, HIGH = 376, CENTRE = 202, BASE = 329
const POCKETS = [[42, 42], [362, 42], [42, 362], [362, 362]]
const SINK = 16, SHOTS = 12, STEP = 1 / 180
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))

function box(c, x, y, w, h, r, fill, edge = null, width = 2) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  c.fillStyle = fill
  c.fill()
  if (edge) { c.strokeStyle = edge; c.lineWidth = width; c.stroke() }
}
function ring(c, x, y, r, fill, edge = null, width = 1.5) {
  c.beginPath()
  c.arc(x, y, r, 0, TAU)
  if (fill) { c.fillStyle = fill; c.fill() }
  if (edge) { c.strokeStyle = edge; c.lineWidth = width; c.stroke() }
}
function line(c, x, y, u, v, stroke, width = 2) {
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(u, v)
  c.lineWidth = width
  c.strokeStyle = stroke
  c.stroke()
}
function shade(c, y, h, ...colours) {
  const g = c.createLinearGradient(0, y, 0, y + h)
  colours.forEach((colour, i) => g.addColorStop(i / (colours.length - 1), colour))
  return g
}
function label(c, text, x, y, size, colour = INK, maxWidth = 212) {
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillStyle = colour
  c.font = '900 ' + size + 'px "Nunito", "Nunito Fallback", system-ui, sans-serif'
  c.fillText(text, x, y, maxWidth)
}

function drawDeck(c) {
  // A view through the pillars, with service balconies and laundry poles.
  box(c, 0, 0, 640, 410, 0, shade(c, 0, 190, '#77c3cc', '#ffedc0', '#d0a77e'))
  for (const [x, y] of [[400, 28], [430, 21], [516, 37], [543, 25], [601, 45]]) {
    ring(c, x, y, 21, '#fff9dcba')
  }
  for (const [x, y, w, accent] of [[410, 22, 72, '#5b989b'], [483, 39, 77, '#799ea3'], [553, 12, 83, '#c56b47']]) {
    box(c, x, y, w, 114, 1, '#ffeece', '#4c605e')
    box(c, x, y, 14, 115, 0, accent)
    box(c, x - 3, y - 3, w + 6, 6, 1, accent, '#4c605e', 1)
    for (let floor = y + 8; floor < 113; floor += 19) {
      for (let col = x + 18; col < x + w - 10; col += 14) {
        box(c, col, floor, 10, 10, 1, '#46717a')
        box(c, col + 1, floor + 1, 3, 7, 0, '#a4d0ca')
      }
      box(c, x, floor + 10, w, 5, 0, '#d4b79b')
      line(c, x, floor + 10, x + w, floor + 10, '#fff8dc')
    }
  }
  line(c, 629, 36, 566, 47, '#593b31', 2)
  for (let i = 0; i < 3; i++) {
    box(c, 571 + i * 16, 46 - i * 3, 12, 15 - i, 2, ['#ffbb62', '#cc6481', '#42a495'][i], '#644b43', 1)
  }
  for (let i = 0; i < 19; ++i) {
    const y = 102 + 8 * Math.cos(i)
    ring(c, 401 + i * 14, y, 22, '#4c8771')
    ring(c, 399 + i * 14, y - 8, 15, '#80b77b')
  }
  box(c, 0, 126, 640, 284, 0, shade(c, 126, 284, '#cba582', '#edc994'))
  for (let i = 0; i < 5; i++) line(c, 375 + i * 50, 126, 285 + i * 96, 410, '#89543e44')
  for (const y of [152, 208, 286, 396]) line(c, 340, y, 640, y, '#89543e44')
  for (const x of [372, 621]) {
    box(c, x, -3, 35, 160, 0, '#fff0ca', '#795c48')
    box(c, x, 0, 9, 156, 0, '#d7b595')
    box(c, x, 110, 35, 47, 0, '#568789', '#365658')
  }
  box(c, 429, 59, 184, 40, 12, '#1f4a4f', INK)
  box(c, 433, 63, 176, 32, 9, '#1f4a4f', CREAM, 1)
  label(c, 'Braddell', 521, 80, 24, CREAM)
}

function drawBoard(c) {
  box(c, 7, 13, 391, 395, 18, '#472714aa')
  box(c, 7, 8, 390, 395, 16, '#713825', INK, 3)
  box(c, 7, 7, 390, 390, 16, '#c67540', INK, 3)
  // Four mitred, varnished rails.
  c.save()
  c.translate(CENTRE, CENTRE)
  for (let side = 0; side < 4; ++side) {
    box(c, -181, -193, 362, 20, 2, shade(c, -193, 20, '#ffd288', '#cf7339', '#9c482d', '#d99452'))
    for (let i = 0; i < 9; ++i) {
      const x = -170 + i * 35, y = -188 + 4 * (i % 3)
      line(c, x, y, x + 48, y - 1, '#75342166', 1)
    }
    line(c, -190, -190, -173, -173, '#633724', 2)
    ring(c, -182, -182, 4.5, '#f6c75d', '#67473b')
    line(c, -184, -182, -180, -182, '#8e4f2b', 1.5)
    for (let i = -1; i <= 1; ++i) {
      ring(c, i * 88, -184, 3, '#f9dca0', '#67321e', 1)
    }
    c.rotate(Math.PI / 2)
  }
  c.restore()
  box(c, LOW, LOW, 348, 348, 9, shade(c, LOW, 348, '#e9ae69', '#ffe4ad', '#fff0c8', '#f7d9a0', '#e7a966'), '#502b20', 4)
  for (let i = 0; i < 42; i++) {
    const x = 43 + (i * 43) % 180, y = 36 + i * 8
    line(c, x, y, x + 132, y + Math.sin(i) * 2, i % 2 ? '#ad682a1a' : '#fff4c747', 1)
  }
  const ink = '#70432d'
  c.save()
  c.translate(CENTRE, CENTRE)
  for (const r of [35, 41, 45]) ring(c, 0, 0, r, null, ink, 1)
  for (let i = 0; i < 8; ++i) {
    c.beginPath()
    c.moveTo(-6, -9)
    c.lineTo(0, -33)
    c.lineTo(6, -9)
    c.closePath()
    c.fillStyle = i % 2 ? '#ca7d58' : '#526963'
    c.fill()
    c.rotate(Math.PI / 4)
  }
  ring(c, 0, 0, 11, '#bb5d49', ink)
  for (let side = 0; side < 4; ++side) {
    line(c, -97, 117, 97, 117, ink, 1)
    line(c, -97, 137, 97, 137, ink, 3)
    for (const x of [-97, 97]) {
      ring(c, x, 127, 10, '#f5c68d', ink)
      ring(c, x, 127, 7, '#b75540')
    }
    line(c, 75, 75, 140, 140, ink, 1.5)
    line(c, 140, 140, 138, 132, ink)
    line(c, 140, 140, 132, 138, ink)
    ring(c, 75, 75, 7, null, ink, 1.5)
    c.rotate(Math.PI / 2)
  }
  c.restore()
  for (const [x, y] of POCKETS) {
    ring(c, x, y, 18, '#683e29', '#f1bc72', 2)
    ring(c, x, y, 15.5, shade(c, y - 14, 28, '#0e151e', '#352a32', '#794c3d'))
    ring(c, x, y - 2, 12, '#121924')
  }
  // The movable section of the shooter's baseline.
  line(c, 119, 342, 285, 342, '#277968', 3)
  for (const side of [-1, 1]) {
    for (const v of [-1, 1]) line(c, 202 + side * 83, 342, 202 + side * 76, 342 + v * 4, '#277968', 3)
  }
}

const PALETTES = {
  ivory: ['#fffdf0', '#ffda89', '#be773c', '#995632'],
  ebony: ['#748697', '#324254', '#14202b', '#e8b657'],
  queen: ['#ffb6bd', '#eb517b', '#9c2850', '#fff6b8'],
  striker: ['#c8fff0', '#49d0ac', '#17776b', '#15474c']
}

function disc(c, kind, x, y, r) {
  const [light, face, base, groove] = PALETTES[kind]
  ring(c, x + 1, y + 3, r + 1, '#43241855')
  ring(c, x, y + 1, r, base, INK, 2)
  ring(c, x, y - 1.4, r - .5, shade(c, y - r, r * 2, light, face, base), INK)
  ring(c, x, y - 1.4, r * .67, null, groove, 1.4)
  ring(c, x, y - 1.4, r * .43, null, groove, 1)
  ring(c, x - 3, y - r * .64, 1.6, '#fffff1cc')
  if (kind === 'queen' || kind === 'striker') ring(c, x, y - 1.4, r * .31, GOLD, groove, 1)
}

function newRack(seed) {
  let state = seed >>> 0
  function jitter() {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return (state / 0x100000000 - .5) * 8
  }
  const rack = []
  function add(kind, x, y) {
    rack.push({ kind, x, y, vx: 0, vy: 0, r: 10, mass: 1, sunk: false })
  }
  for (const side of [-1, 1]) {
    // The opening shot is always clear. The other positions vary between racks.
    add('ivory', CENTRE + side * 117, 118)
    add('ebony', CENTRE + side * 58 + jitter(), 151 + jitter())
    add('ivory', CENTRE + side * 29 + jitter(), 230 + jitter())
    add('ebony', CENTRE + side * 122 + jitter(), 256 + jitter())
  }
  add('queen', CENTRE, CENTRE)
  return rack
}

// First contact of a ray against a circle, or Infinity for a miss.
function hit(x, y, dx, dy, cx, cy, radius) {
  const a = cx - x, b = cy - y
  const along = a * dx + b * dy
  const cross = a * dy - b * dx
  if (along <= 0 || Math.abs(cross) > radius) return Infinity
  return Math.max(0, along - Math.sqrt(radius * radius - cross * cross))
}

function trace(discs, p, dx, dy) {
  const tx = ((dx > 0 ? HIGH - p.r : LOW + p.r) - p.x) / (dx || 1e-15)
  const ty = ((dy > 0 ? HIGH - p.r : LOW + p.r) - p.y) / (dy || 1e-15)
  let distance = Math.min(dx ? tx : Infinity, dy ? ty : Infinity)
  let target = null, hole = null
  for (const q of discs) {
    if (q === p || q.sunk || q.kind === 'striker') continue
    const d = hit(p.x, p.y, dx, dy, q.x, q.y, q.r + p.r)
    if (d < distance) { target = q; distance = d }
  }
  for (const pocket of POCKETS) {
    const d = hit(p.x, p.y, dx, dy, ...pocket, SINK)
    if (d < distance) { hole = pocket; target = null; distance = d }
  }
  return { x: p.x + dx * distance, y: p.y + dy * distance, target, hole }
}

function drawGuide(c, discs, striker, angle) {
  const end = trace(discs, striker, Math.sin(angle), -Math.cos(angle))
  c.save()
  c.setLineDash([5, 6])
  line(c, striker.x, striker.y, end.x, end.y, '#184857', 3)
  c.setLineDash([])
  ring(c, end.x, end.y, striker.r, '#cfffe955', '#184857', 2)
  if (end.target) {
    const p = end.target
    const d = Math.hypot(p.x - end.x, p.y - end.y)
    const dx = (p.x - end.x) / d, dy = (p.y - end.y) / d
    const to = trace(discs, p, dx, dy)
    const colour = to.hole ? '#136653' : '#79412d'
    if (to.hole) ring(c, ...to.hole, 19, null, '#25bf91', 4)
    line(c, p.x, p.y, to.x, to.y, '#fff7d4aa', 6)
    line(c, p.x, p.y, to.x, to.y, colour, 2.5)
    for (const s of [-1, 1]) {
      line(c, to.x, to.y, to.x - dx * 10 + dy * 5 * s, to.y - dy * 10 - dx * 5 * s, colour, 3)
    }
  }
  c.restore()
}

function collide(a, b) {
  const x = b.x - a.x, y = b.y - a.y
  const distance = Math.hypot(x, y)
  if (distance >= a.r + b.r || distance === 0) return
  const nx = x / distance, ny = y / distance
  const mass = a.mass + b.mass
  const overlap = a.r + b.r - distance
  a.x -= nx * overlap * b.mass / mass
  a.y -= ny * overlap * b.mass / mass
  b.x += nx * overlap * a.mass / mass
  b.y += ny * overlap * a.mass / mass
  const speed = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny
  if (speed <= 0) return
  const impulse = 1.95 * speed / mass
  a.vx -= nx * impulse * b.mass
  a.vy -= ny * impulse * b.mass
  b.vx += nx * impulse * a.mass
  b.vy += ny * impulse * a.mass
}

function drawPanel(c, score, shots, power, moving, queenSunk) {
  box(c, 410, 112, 222, 91, 15, '#14202b45')
  box(c, 410, 108, 222, 91, 15, shade(c, 108, 91, '#2b6559', '#183c40'), INK, 2.5)
  line(c, 521, 125, 521, 183, '#a4ccba77')
  label(c, 'Score', 466, 132, 21, CREAM)
  label(c, score, 466, 169, 36, GOLD)
  label(c, 'Shots left', 576, 132, 20, CREAM, 99)
  label(c, shots, 576, 169, 36, MINT)
  box(c, 410, 214, 222, 91, 15, '#14202b45')
  box(c, 410, 210, 222, 91, 15, CREAM, INK)
  disc(c, 'ebony', 438, 236, 12)
  disc(c, 'ivory', 457, 236, 12)
  label(c, 'Each', 512, 236, 22)
  label(c, '+10', 592, 236, 23, '#7a5200')
  line(c, 425, 256, 617, 256, '#14202b24')
  disc(c, 'queen', 447, 278, 12)
  label(c, 'Queen', 512, 278, 21)
  label(c, queenSunk ? 'In!' : '+20', 592, 278, 23, queenSunk ? '#176253' : '#7a5200')
  box(c, 410, 316, 222, 85, 15, '#14202b45')
  box(c, 410, 312, 222, 85, 15, CREAM, INK)
  label(c, moving ? 'In play' : 'Power  ' + Math.round(power * 100) + '%', 521, 337, 23)
  box(c, 431, 360, 180, 17, 9, '#183c40', INK)
  box(c, 431, 360, 180 * power, 17, 9, MINT, INK)
  ring(c, 431 + power * 180, 368, 12, GOLD, INK, 2)
  ring(c, 428 + power * 180, 365, 4, '#fff3b6')
}

export function createGame({ ctx, controls, finish, announce, signal, seed, reducedMotion, models }) {
  const discs = newRack(seed)
  const queen = discs[discs.length - 1]
  const striker = { kind: 'striker', mass: 1.35, r: 13, vx: 0, vy: 0, x: CENTRE, y: BASE, sunk: false }
  discs.push(striker)
  let angle = Math.atan2(-117, BASE - 118), power = .75
  let shots = SHOTS, score = 0, moving = false, ended = false, shotPoints = 0
  let gesture = null, remainder = 0, settle = 0
  const spins = new Map()
  const bursts = []
  const held = new Map()
  const buttons = []

  // Paint the static artwork once. Cap the backing size on high-DPI mobiles.
  const background = document.createElement('canvas')
  background.width = 1280
  background.height = 820
  const bg = background.getContext('2d')
  bg.scale(2, 2)
  bg.lineCap = 'round'
  drawDeck(bg)
  drawBoard(bg)

  function button(name, callback, primary = false) {
    const el = document.createElement('button')
    el.textContent = name
    el.type = 'button'
    if (primary) el.className = 'primary'
    el.addEventListener('click', () => {
      if (!moving && !ended) callback()
    }, { signal })
    controls.append(el)
    buttons.push(el)
  }
  button('Slide left', () => slide(-16))
  button('Strike', strike, true)
  button('Slide right', () => slide(16))
  announce('The opening shot is lined up. Press Strike, or aim for another disc.')

  function clear(x, y) {
    return discs.every(p => p === striker || p.sunk || Math.hypot(p.x - x, p.y - y) > p.r + striker.r + .2)
  }

  function slide(amount) {
    const dir = Math.sign(amount)
    for (let x = striker.x + amount; x >= 105 && x <= 299; x += dir) {
      if (clear(x, striker.y)) { striker.x = x; break }
    }
  }

  function resetStriker() {
    striker.sunk = false
    striker.vx = striker.vy = 0
    // Try the middle first. A fully obstructed baseline gets a relief row.
    for (let y = BASE; y >= 203; y -= 18) {
      for (let delta = 0; delta <= 97; ++delta) {
        for (const x of [CENTRE - delta, CENTRE + delta]) {
          if (clear(x, y)) { striker.x = x; striker.y = y; return }
        }
      }
    }
  }

  function strike() {
    if (moving || ended || signal.aborted) return
    gesture = null
    held.clear()
    moving = true
    shotPoints = 0
    shots--
    const speed = 780 * power
    striker.vx = speed * Math.sin(angle)
    striker.vy = -speed * Math.cos(angle)
    for (const b of buttons) b.disabled = true
    announce('Shot ' + (SHOTS - shots) + ' of ' + SHOTS)
  }

  function pocket(p, x, y) {
    p.sunk = true
    p.vx = p.vy = 0
    const points = p === striker ? 0 : p === queen ? 20 : 10
    score += points
    shotPoints += points
    bursts.push({ x, y, life: .82, points })
    announce(points ? (p === queen ? 'Queen!' : 'Pocket!') + ' +' + points + ' · ' + score + ' points' : 'Striker in the pocket. No points for the striker.')
  }

  function step() {
    for (const p of discs) {
      if (p.sunk) continue
      p.x += p.vx * STEP
      p.y += p.vy * STEP
      for (const [x, y] of POCKETS) {
        if ((p.x - x) ** 2 + (p.y - y) ** 2 < SINK * SINK) { pocket(p, x, y); break }
      }
      if (p.sunk) continue
      const lo = LOW + p.r, hi = HIGH - p.r
      if (p.x < lo || p.x > hi) {
        p.vx = (p.x < lo ? 1 : -1) * Math.abs(p.vx) * .8
        p.x = clamp(p.x, lo, hi)
      }
      if (p.y < lo || p.y > hi) {
        p.vy = (p.y < lo ? 1 : -1) * Math.abs(p.vy) * .8
        p.y = clamp(p.y, lo, hi)
      }
      const speed = Math.hypot(p.vx, p.vy)
      if (speed > 0) {
        const friction = Math.max(0, 1 - 240 * STEP / speed)
        p.vx *= friction
        p.vy *= friction
      }
    }
    for (let i = 0; i < discs.length; i++) {
      if (discs[i].sunk) continue
      for (let j = i + 1; j < discs.length; j++) {
        if (!discs[j].sunk) collide(discs[i], discs[j])
      }
    }
    if (discs.every(p => p.vx === 0 && p.vy === 0)) settle += STEP
    else settle = 0
    if (settle < .23) return
    settle = 0
    moving = false
    remainder = 0
    if (!shots || score === 100) {
      ended = true
      const count = discs.filter(p => p !== striker && p.sunk).length
      finish(score, score === 100 ? 'You cleared the board in ' + (SHOTS - shots) + ' shots!' :
        'You pocketed ' + count + (count === 1 ? ' disc' : ' discs') + (queen.sunk ? ', including the queen.' : ' at Braddell.'))
      return
    }
    resetStriker()
    for (const b of buttons) b.disabled = false
    announce((shotPoints ? '+' + shotPoints + ' points. ' : '') + shots + (shots === 1 ? ' shot left.' : ' shots left.') + ' Aim for a green pocket rim.')
  }

  // Small touch tolerance for a clean cut into a pocket. Only snap if both
  // legs are unobstructed. The actual stroke still uses the full simulation.
  function aim(x, y) {
    if (Math.hypot(x - striker.x, y - striker.y) < 8) return
    const raw = Math.atan2(x - striker.x, striker.y - y)
    angle = raw
    let best = .028
    for (const p of discs) {
      if (p.sunk || p === striker) continue
      for (const hole of POCKETS) {
        const a = hole[0] - p.x, b = hole[1] - p.y
        const length = Math.hypot(a, b)
        const dx = a / length, dy = b / length
        const u = p.x - dx * (striker.r + p.r) - striker.x
        const v = p.y - dy * (striker.r + p.r) - striker.y
        const candidate = Math.atan2(u, -v)
        const gap = Math.abs(Math.atan2(Math.sin(raw - candidate), Math.cos(raw - candidate)))
        if (gap >= best || u * dx + v * dy < .42 * Math.hypot(u, v)) continue
        if (trace(discs, striker, Math.sin(candidate), -Math.cos(candidate)).target !== p) continue
        if (trace(discs, p, dx, dy).hole !== hole) continue
        angle = candidate
        best = gap
      }
    }
  }

  function pointer(type, x, y) {
    if (type === 'cancel') { gesture = null; return }
    if (moving || ended) return
    if (type === 'down') {
      gesture = x < 405 ? 'aim' : y >= 312 ? 'power' : null
    }
    if (gesture === 'power') power = clamp((x - 431) / 180, .15, 1)
    if (gesture === 'aim') aim(x, y)
    if (type === 'up') gesture = null
  }

  function adjust(code) {
    if (code === 'ArrowLeft') angle -= .003
    if (code === 'ArrowRight') angle += .003
    if (code === 'ArrowUp') power = Math.min(1, power + .05)
    if (code === 'ArrowDown') power = Math.max(.15, power - .05)
    if (code === 'KeyA') slide(-4)
    if (code === 'KeyD') slide(4)
  }

  function key(code, down) {
    if (!down) { held.delete(code); return }
    if (moving || ended || held.has(code)) return
    if (code === 'Space' || code === 'Enter') { strike(); return }
    held.set(code, 0)
    adjust(code)
  }

  function update(dt) {
    if (ended || signal.aborted) return
    for (const [code, elapsed] of held) {
      const next = elapsed + dt
      held.set(code, next)
      if (next < .2) continue
      if (code === 'ArrowLeft' || code === 'ArrowRight') {
        // Taps fine-tune the cut. A sustained press sweeps the board.
        angle += (code === 'ArrowLeft' ? -1 : 1) * Math.min(dt, next - .2) * Math.min(1.85, 2 * next)
      } else {
        adjust(code)
        held.set(code, next - .065)
      }
    }
    for (let i = bursts.length - 1; i >= 0; --i) {
      bursts[i].life -= dt
      if (bursts[i].life <= 0) bursts.splice(i, 1)
    }
    if (!moving) return
    if (models && !reducedMotion) for(const p of discs)if(!p.sunk)
      spins.set(p,(spins.get(p)||0)+dt*(p.vx-p.vy*.362)*.081/p.r)
    remainder += dt
    while (moving && remainder >= STEP) { remainder -= STEP; step() }
  }

  function draw() {
    const c = ctx
    c.save()
    c.lineCap = 'round'
    c.drawImage(background, 0, 0, 640, 410)
    drawPanel(c, score, shots, power, moving, queen.sunk)
    if (!moving && !ended) drawGuide(c, discs, striker, angle)
    if (!models?.('carrom',{discs,spins,calm:reducedMotion}))for (const p of discs) {
      if (!p.sunk) disc(c, p.kind, p.x, p.y, p.r)
    }
    for (const { x, y, life, points } of bursts) {
      const t = 1 - life / .82
      c.globalAlpha = reducedMotion ? 1 : Math.min(1, life * 4)
      if (!reducedMotion && points) {
        for (let i = 0; i < 8; i++) {
          const a = TAU * i / 8, r = 15 + 35 * t
          ring(c, x + r * Math.cos(a), y + r * Math.sin(a), 4 - 3 * t, GOLD, '#8a4c24', 1)
        }
      }
      const top = clamp(y - (reducedMotion ? 0 : 20 * t), 24, 380)
      box(c, x - 32, top - 16, 64, 32, 13, points ? GOLD : CREAM, INK)
      label(c, points ? '+' + points : 'Out', x, top, 22)
    }
    c.restore()
  }

  return { update, draw, pointer, key }
}
