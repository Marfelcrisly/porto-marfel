/**
 * Frontier Field — a dotted terrain flown over toward a glowing horizon.
 * Pure Canvas 2D: no WebGL, no allocations in the hot loop beyond a few gradients per frame.
 */

const BLUE = [59, 123, 255] as const
const VIOLET = [139, 92, 246] as const
const COLOR_BUCKETS = 28

const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

interface Star {
  x: number
  y: number
  r: number
  phase: number
}

export class FrontierRenderer {
  private readonly ctx: CanvasRenderingContext2D
  private width = 0
  private height = 0
  private dpr = 1
  private cols = 48
  private rows = 36
  private readonly halfWidth = 15
  private readonly zNear = 0.9
  private readonly depth = 26
  private time = 0
  private travel = 0
  private progress = 0
  private intro = 0
  private pointer = { x: 0, y: 0, tx: 0, ty: 0, sx: -9999, sy: -9999, strength: 0, target: 0 }
  private stars: Star[] = []
  private readonly fills: string[] = []
  private raf = 0
  private last = 0
  private running = false

  private readonly canvas: HTMLCanvasElement
  private readonly reduced: boolean

  constructor(canvas: HTMLCanvasElement, reduced: boolean) {
    this.canvas = canvas
    this.reduced = reduced
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) throw new Error('Canvas 2D is not supported')
    this.ctx = ctx
    for (let i = 0; i < COLOR_BUCKETS; i++) {
      const t = i / (COLOR_BUCKETS - 1)
      const mix = (a: number, b: number) => Math.round(a + (b - a) * t)
      this.fills.push(`rgb(${mix(BLUE[0], VIOLET[0])},${mix(BLUE[1], VIOLET[1])},${mix(BLUE[2], VIOLET[2])})`)
    }
  }

  resize(width: number, height: number) {
    this.width = width
    this.height = height
    this.dpr = Math.min(window.devicePixelRatio || 1, width < 768 ? 1.5 : 2)
    this.canvas.width = Math.round(width * this.dpr)
    this.canvas.height = Math.round(height * this.dpr)
    this.cols = Math.round(Math.min(84, Math.max(34, width / 20)))
    this.rows = Math.round(Math.min(60, Math.max(30, height / 16)))
    this.seedStars()
    if (!this.running) this.draw()
  }

  /** Scroll progress through the pinned hero (0 → 1): the camera dives toward the horizon. */
  setProgress(value: number) {
    this.progress = value
    if (!this.running) this.draw()
  }

  /** Intro amount (0 → 1): the terrain rises out of the dark. */
  setIntro(value: number) {
    this.intro = value
    if (!this.running) this.draw()
  }

  setPointer(clientX: number, clientY: number, inside: boolean) {
    const rect = this.canvas.getBoundingClientRect()
    this.pointer.sx = clientX - rect.left
    this.pointer.sy = clientY - rect.top
    this.pointer.tx = (this.pointer.sx / Math.max(1, this.width) - 0.5) * 2
    this.pointer.ty = (this.pointer.sy / Math.max(1, this.height) - 0.5) * 2
    this.pointer.target = inside ? 1 : 0
  }

  start() {
    if (this.running || this.reduced) return
    this.running = true
    this.last = performance.now()
    const loop = (now: number) => {
      if (!this.running) return
      const dt = Math.min(0.05, (now - this.last) / 1000)
      this.last = now
      this.step(dt)
      this.draw()
      this.raf = requestAnimationFrame(loop)
    }
    this.raf = requestAnimationFrame(loop)
  }

  stop() {
    this.running = false
    cancelAnimationFrame(this.raf)
  }

  destroy() {
    this.stop()
  }

  private seedStars() {
    const count = Math.round(Math.min(160, (this.width * this.height) / 9000))
    // Deterministic pseudo-random so stars do not jump on resize.
    let seed = 7
    const rand = () => {
      seed = (seed * 16807) % 2147483647
      return seed / 2147483647
    }
    this.stars = Array.from({ length: count }, () => ({
      x: rand(),
      y: rand() * 0.55,
      r: 0.4 + rand() * 1.1,
      phase: rand() * Math.PI * 2,
    }))
  }

  private step(dt: number) {
    this.time += dt
    // Fly forward; diving (scroll) accelerates the flight.
    this.travel += dt * (1.15 + this.progress * 5)
    const p = this.pointer
    p.x += (p.tx - p.x) * Math.min(1, dt * 2.5)
    p.y += (p.ty - p.y) * Math.min(1, dt * 2.5)
    p.strength += (p.target - p.strength) * Math.min(1, dt * 3)
  }

  private draw() {
    const { ctx, width: w, height: h, dpr } = this
    if (!w || !h) return
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)

    const intro = this.intro
    const progress = this.progress
    const t = this.reduced ? 0 : this.time
    const focal = Math.max(w, h * 1.25) * 0.62
    const horizon = h * (0.5 - progress * 0.08) + this.pointer.y * 10
    const camX = this.pointer.x * 1.1
    const camY = 2.5 - progress * 1.2
    const amp = 1.25 * (0.15 + 0.85 * intro) * (1 + progress * 0.35)
    const fade = intro * (1 - progress * 0.55)

    // Stars above the horizon.
    for (const star of this.stars) {
      const twinkle = this.reduced ? 0.7 : 0.55 + 0.45 * Math.sin(t * 1.3 + star.phase)
      ctx.globalAlpha = 0.55 * twinkle * fade
      ctx.fillStyle = '#c9d6ff'
      const sx = star.x * w - this.pointer.x * 8
      const sy = star.y * horizon - this.pointer.y * 4
      ctx.fillRect(sx, sy, star.r, star.r)
    }

    // Horizon glow.
    const glow = ctx.createRadialGradient(w / 2, horizon, 0, w / 2, horizon, w * 0.55)
    glow.addColorStop(0, `rgba(59,123,255,${0.32 * fade})`)
    glow.addColorStop(0.35, `rgba(139,92,246,${0.12 * fade})`)
    glow.addColorStop(1, 'rgba(3,3,5,0)')
    ctx.globalAlpha = 1
    ctx.fillStyle = glow
    ctx.fillRect(0, horizon - h * 0.5, w, h)

    const line = ctx.createLinearGradient(0, 0, w, 0)
    line.addColorStop(0, 'rgba(59,123,255,0)')
    line.addColorStop(0.5, `rgba(160,190,255,${0.9 * fade})`)
    line.addColorStop(1, 'rgba(139,92,246,0)')
    ctx.fillStyle = line
    ctx.fillRect(0, horizon, w, 1)

    // Terrain.
    const { cols, rows, halfWidth, zNear, depth } = this
    const pointer = this.pointer
    const radius = Math.max(120, w * 0.12)
    const radiusSq = radius * radius
    const travel = this.travel

    for (let r = rows - 1; r >= 0; r--) {
      const offset = (r / rows) * depth - (travel % (depth / rows)) // sub-row scroll for smoothness
      const z = zNear + ((offset % depth) + depth) % depth
      const worldZ = z + travel
      const nearFade = smoothstep(0, 1.6, z - zNear)
      const farFade = 1 - smoothstep(depth * 0.55, depth, z - zNear)
      const rowAlpha = nearFade * farFade * fade
      if (rowAlpha <= 0.01) continue

      const bucket = Math.min(COLOR_BUCKETS - 1, Math.floor(((z - zNear) / depth) * COLOR_BUCKETS))
      ctx.fillStyle = this.fills[bucket] ?? '#3b7bff'
      const scale = focal / z
      const size = Math.max(0.7, Math.min(3.2, scale * 0.028))

      for (let c = 0; c < cols; c++) {
        const x = -halfWidth + (c / (cols - 1)) * halfWidth * 2
        const ax = Math.abs(x)
        const valley = 0.18 + 0.82 * Math.min(1, (ax / 6.5) ** 1.7)
        const height =
          (Math.sin(x * 0.38 + worldZ * 0.21) * 0.85 +
            Math.sin(x * 0.17 - worldZ * 0.33 + t * 0.35) * 0.65 +
            Math.sin((x + worldZ) * 0.11 + t * 0.22) * 1.05) *
          valley *
          amp

        const sx = w / 2 + (x - camX) * scale
        let sy = horizon + (camY - height) * scale
        if (sx < -10 || sx > w + 10 || sy > h + 10) continue

        let alpha = rowAlpha * (0.35 + 0.65 * Math.min(1, (height / amp + 2.2) / 3.2))
        if (pointer.strength > 0.01) {
          const dx = sx - pointer.sx
          const dy = sy - pointer.sy
          const distSq = dx * dx + dy * dy
          if (distSq < radiusSq) {
            const k = (1 - distSq / radiusSq) ** 2 * pointer.strength
            sy -= k * Math.min(60, scale * 0.9)
            alpha = Math.min(1, alpha + k * 0.8)
          }
        }
        if (sy < horizon) continue

        ctx.globalAlpha = alpha
        ctx.fillRect(sx - size / 2, sy - size / 2, size, size)
      }
    }
    ctx.globalAlpha = 1
  }
}
