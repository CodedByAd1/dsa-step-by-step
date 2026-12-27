import type { Shape, Tone } from './types.ts'

type Rgb = [number, number, number]
type Num = 'x' | 'y' | 'x2' | 'y2' | 'w' | 'h' | 'r' | 'size' | 'width' | 'alpha'
type Live = Shape & Record<Num, number> & { fill: Rgb; ink: Rgb; edge: Rgb }

const NUMS: Num[] = ['x', 'y', 'x2', 'y2', 'w', 'h', 'r', 'size', 'width', 'alpha']
const TONES: Tone[] = ['idle', 'dim', 'look', 'move', 'focus', 'done', 'ink', 'soft', 'line', 'sheet', 'red', 'black']

/** Reads #rrggbb, and #rgb because the build shortens colours when it can. */
export const toRgb = (hex: string): Rgb => {
  const digits = hex.trim().slice(1)
  const n = parseInt(digits.length === 3 ? digits.replace(/./g, '$&$&') : digits, 16)
  return [n >> 16, (n >> 8) & 255, n & 255]
}
/** The three corners of an arrowhead at the end of a line, and the point where the line should stop. */
export function arrowhead(s: { x: number; y: number; x2?: number; y2?: number; width?: number }) {
  const [dx, dy] = [s.x2! - s.x, s.y2! - s.y]
  const len = Math.hypot(dx, dy) || 1
  const [ux, uy] = [dx / len, dy / len]
  const size = Math.min(len, 4 + 2 * (s.width ?? 2))
  const back = [s.x2! - ux * size, s.y2! - uy * size]
  const half = size * 0.55
  return { tip: [s.x2!, s.y2!], left: [back[0] - uy * half, back[1] + ux * half], right: [back[0] + uy * half, back[1] - ux * half], stop: back }
}
/** Areas and very small shapes have no outline. It would cover them. */
export const outlined = (s: Shape) => (s.kind === 'dot' ? 2 * s.r! : s.kind === 'box' ? Math.min(s.w!, s.h!) : 0) > 3 && !s.hollow
const css = (c: Rgb) => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`
const ease = (p: number) => 1 - (1 - p) ** 3

/**
 * Draws shapes on a canvas and glides them from one step to the next.
 * It only uses the processor while something is moving, which is what keeps old phones smooth.
 */
export function createPainter(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!
  let palette = {} as Record<Tone, { fill: Rgb; ink: Rgb; edge: Rgb }>
  let sheet = '#fff'
  let family = 'sans-serif'
  let latest: Shape[] = []
  let live: Live[] = []
  let raf = 0
  let font = ''

  function readTheme() {
    const s = getComputedStyle(canvas)
    for (const t of TONES) {
      const fill = s.getPropertyValue(`--${t}`)
      // Pale colours have an outline, so that they can be seen on a projector in daylight.
      palette[t] = { fill: toRgb(fill), edge: toRgb(s.getPropertyValue(`--edge-${t}`) || fill), ink: toRgb(s.getPropertyValue(`--on-${t}`) || s.getPropertyValue('--ink')) }
    }
    sheet = s.getPropertyValue('--sheet')
    family = s.fontFamily
  }

  const toLive = (s: Shape): Live => ({
    x2: 0, y2: 0, w: 0, h: 0, r: 0, size: 14, width: 2, alpha: 1,
    ...s,
    fill: palette[s.tone].fill,
    ink: palette[s.tone].ink,
    edge: palette[s.tone].edge,
  })

  function setFont(size: number) {
    const next = `600 ${Math.round(size * 2) / 2}px ${family}`
    if (next !== font) ctx.font = font = next // changing the font is slow, so only do it when needed
  }

  /** A pale line is drawn on top of a slightly wider one, which gives it an outline. */
  function stroke(s: Live, fill: string, edge: string) {
    ctx.setLineDash(s.dash ? [6, 5] : [])
    if (edge !== fill) {
      ctx.lineWidth = s.width + 2
      ctx.strokeStyle = edge
      ctx.stroke()
    }
    ctx.lineWidth = s.width
    ctx.strokeStyle = fill
    ctx.stroke()
  }

  function paint() {
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    for (const s of live) {
      if (s.alpha < 0.01) continue
      ctx.globalAlpha = Math.min(1, s.alpha)
      if (s.clip) {
        ctx.save()
        ctx.beginPath()
        ctx.rect(s.clip.x, s.clip.y, s.clip.w, s.clip.h)
        ctx.clip()
      }
      const fill = css(s.fill)
      const edge = css(s.edge)
      if (s.kind === 'line') {
        const head = s.arrow && arrowhead(s)
        const [endX, endY] = head ? head.stop : [s.x2, s.y2]
        ctx.beginPath()
        ctx.moveTo(s.x, s.y)
        ctx.lineTo(endX, endY)
        stroke(s, fill, edge)
        if (head) {
          ctx.beginPath()
          ctx.moveTo(head.tip[0], head.tip[1])
          ctx.lineTo(head.left[0], head.left[1])
          ctx.lineTo(head.right[0], head.right[1])
          ctx.closePath()
          ctx.fillStyle = fill
          ctx.fill()
          if (edge !== fill) {
            ctx.lineWidth = 1
            ctx.strokeStyle = edge
            ctx.setLineDash([])
            ctx.stroke()
          }
        }
      } else if (s.kind !== 'text') {
        ctx.beginPath()
        if (s.kind === 'dot') ctx.arc(s.x, s.y, Math.max(0, s.r), 0, 7)
        else if (s.kind === 'area') {
          s.corners!.forEach(([x, y]) => ctx.lineTo(x, y))
          ctx.closePath()
        } else ctx.roundRect(s.x - s.w / 2, s.y - s.h / 2, s.w, s.h, s.r)
        if (s.hollow) stroke(s, fill, edge)
        else {
          ctx.fillStyle = fill
          ctx.fill()
          if (edge !== fill && outlined(s)) {
            ctx.lineWidth = 1.5
            ctx.strokeStyle = edge
            ctx.setLineDash([])
            ctx.stroke()
          }
        }
      }
      if (s.text) {
        setFont(s.size)
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillStyle = s.kind === 'text' ? fill : css(s.ink)
        ctx.fillText(s.text, s.x, s.y + s.size * 0.06)
      }
      if (s.clip) {
        ctx.restore()
        font = ''
      }
    }
    ctx.globalAlpha = 1
  }

  function show(next: Shape[], ms: number) {
    cancelAnimationFrame(raf)
    latest = next
    const target = next.map(toLive)
    if (ms <= 0 || !live.length) {
      live = target
      paint()
      return
    }
    const before = new Map(live.map(s => [s.id, s]))
    const ids = new Set(next.map(s => s.id))
    const pairs = target.map(to => {
      const from = before.get(to.id) ?? { ...to, alpha: 0 }
      return { from: { ...from }, to, now: { ...to, fill: [...to.fill] as Rgb, ink: [...to.ink] as Rgb, edge: [...to.edge] as Rgb } }
    })
    const leaving = live.filter(s => !ids.has(s.id)).map(s => ({ from: s, to: { ...s, alpha: 0 }, now: { ...s } }))
    const all = [...leaving, ...pairs]
    live = all.map(p => p.now)
    const began = performance.now()
    const tick = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - began) / ms))
      const e = ease(p)
      for (const { from, to, now } of all) {
        for (const k of NUMS) now[k] = from[k] + (to[k] - from[k]) * e
        for (let c = 0; c < 3; c++) {
          now.fill[c] = from.fill[c] + (to.fill[c] - from.fill[c]) * e
          now.ink[c] = from.ink[c] + (to.ink[c] - from.ink[c]) * e
          now.edge[c] = from.edge[c] + (to.edge[c] - from.edge[c]) * e
        }
      }
      paint()
      if (p < 1) raf = requestAnimationFrame(tick)
      else live = target
    }
    raf = requestAnimationFrame(tick)
  }

  readTheme()
  return {
    show,
    /** Matches the drawing buffer to the space on screen. Capped at 2x: sharper costs speed nobody can see. */
    resize(w: number, h: number) {
      const ratio = Math.min(2, window.devicePixelRatio || 1)
      canvas.width = Math.round(w * ratio)
      canvas.height = Math.round(h * ratio)
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      font = ''
    },
    retheme() {
      readTheme()
      show(latest, 0)
    },
    stop: () => cancelAnimationFrame(raf),
  }
}
export type Painter = ReturnType<typeof createPainter>
