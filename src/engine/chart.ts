import type { Area, Box, Shape, Tone } from './types.ts'
import { inside } from './record.ts'

/** Lines and bars over two axes. Every value may be larger than `top`: a line then leaves the picture, and a bar is cut. */
export interface Chart {
  title?: string
  /** Names what the colours stand for. */
  key?: { text: string; tone: Tone }[]
  left?: number
  right: number
  top: number
  /** The smallest value, if it is below 0. */
  low?: number
  xs: { at: number; text: string }[]
  /** Without numbers on the left. */
  plain?: boolean
  lines?: { id: string; points: [x: number, y: number][]; tone: Tone; dash?: boolean; width?: number; /** Marks every point. */ dots?: boolean }[]
  bars?: { id: string | number; at: number; v: number; tone: Tone; text?: string }[]
  /** The width of a bar on the lower axis. 0.8 if left out. */
  wide?: number
  walls?: { id: string; at: number; text: string; tone: Tone }[]
  levels?: { id: string; at: number; text: string; tone: Tone }[]
}

/** A number that is easy to read: 1,200 or 3.5 million. */
export function brief(v: number): string {
  if (Math.abs(v) >= 1e15) return 'huge'
  for (const [size, word] of [[1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million']] as const) if (Math.abs(v) >= size) return `${Math.round((v / size) * 10) / 10} ${word}`
  return (Math.abs(v) >= 100 ? Math.round(v) : Math.abs(v) >= 1 ? Math.round(v * 10) / 10 : Math.round(v * 1000) / 1000).toLocaleString('en-GB').replace('-', '−')
}
/** A round number that is not smaller, such as 1, 2, 5, 10 or 20. */
export function nice(v: number) {
  const ten = 10 ** Math.floor(Math.log10(v))
  return ten * [1, 2, 5, 10].find(k => k * ten >= v * 0.999999)!
}

export function drawChart(c: Chart, a: Area): Shape[] {
  const out: Shape[] = []
  const { left = 0, low = 0 } = c
  const step = Math.max(nice((c.top - low) / 4), Number.isInteger(c.top) && c.top < 5 ? 1 : 0)
  const ticks: number[] = []
  if (!c.plain) for (let v = Math.ceil(low / step) * step; v <= c.top * 1.0001; v += step) ticks.push(v)
  let y = a.y
  if (c.title) {
    out.push({ id: 'ch:title', kind: 'text', x: inside(c.title, a.x + a.w / 2, a), y: y + 9, tone: 'soft', text: c.title, size: 12.5 })
    y += 18
  }
  let x = a.x + 4
  c.key?.forEach(({ text, tone }, i) => {
    const w = 20 + text.length * 6.9
    if (x + w > a.x + a.w && x > a.x + 4) {
      x = a.x + 4
      y += 17
    }
    out.push({ id: `ch:k${i}`, kind: 'box', x: x + 6, y: y + 9, w: 11, h: 11, r: 3, tone }, { id: `ch:n${i}`, kind: 'text', x: x + 16 + text.length * 3.3, y: y + 9, tone: 'ink', text, size: 12.5 })
    x += w
  })
  if (c.key?.length) y += 18
  const side = c.plain ? 8 : 10 + Math.max(...ticks.map(v => brief(v).length)) * 6.2
  const [x0, y0, x1, y1] = [a.x + side, a.y + a.h - 19, a.x + a.w - 10, y + (c.bars ? 15 : 8)]
  const X = (v: number) => x0 + ((v - left) / (c.right - left)) * (x1 - x0)
  const Y = (v: number) => y0 - ((Math.min(v, c.top) - low) / (c.top - low)) * (y0 - y1)
  for (const v of ticks) {
    out.push({ id: `ch:y${v}`, kind: 'line', x: x0, y: Y(v), x2: x1, y2: Y(v), tone: 'line', width: 1, alpha: 0.6 })
    out.push({ id: `ch:v${v}`, kind: 'text', x: x0 - 5 - brief(v).length * 3, y: Y(v), tone: 'soft', text: brief(v), size: 11.5 })
  }
  for (const t of c.xs) out.push({ id: `ch:x${t.at}`, kind: 'text', x: inside(t.text, X(t.at), a), y: a.y + a.h - 8, tone: 'soft', text: t.text, size: 12 })
  const wide = Math.min(46, X(left + (c.wide ?? 0.8)) - x0)
  for (const b of c.bars ?? []) {
    const [p, q] = [Y(Math.max(0, b.v)), Y(Math.min(0, b.v))]
    out.push({ id: `ch:b${b.id}`, kind: 'box', x: X(b.at), y: (p + q) / 2, w: wide, h: Math.max(2, q - p), r: Math.min(3, wide / 5), tone: b.tone })
    const size = b.text ? Math.min(12.5, (wide * 1.2) / (b.text.length * 0.56)) : 0
    if (size >= 7) out.push({ id: `ch:t${b.id}`, kind: 'text', x: X(b.at), y: p - 8, tone: 'ink', text: b.text, size })
  }
  out.push({ id: 'ch:floor', kind: 'line', x: x0, y: Y(0), x2: x1, y2: Y(0), tone: 'soft', width: 2 }, { id: 'ch:side', kind: 'line', x: x0, y: y1 - 4, x2: x0, y2: y0, tone: 'soft', width: 2 })
  for (const l of c.lines ?? []) {
    l.points.slice(1).forEach((q, i) => {
      const p = l.points[i]
      if (p[1] > c.top && q[1] > c.top) return
      // The part above the picture is left out.
      const cut = (from: [number, number], to: [number, number]): [number, number] => (to[1] <= c.top ? to : [from[0] + ((to[0] - from[0]) * (c.top - from[1])) / (to[1] - from[1]), c.top])
      const [s, t] = [cut(q, p), cut(p, q)]
      out.push({ id: `ch:l${l.id}:${i}`, kind: 'line', x: X(s[0]), y: Y(s[1]), x2: X(t[0]), y2: Y(t[1]), tone: l.tone, width: l.width ?? 3, dash: l.dash })
    })
    if (l.dots) l.points.forEach((p, i) => p[1] <= c.top && out.push({ id: `ch:d${l.id}:${i}`, kind: 'dot', x: X(p[0]), y: Y(p[1]), r: 4, tone: l.tone }))
  }
  // A small box behind the words keeps lines and bars from running through them.
  const word = (id: string, text: string, x: number, y: number): Shape => {
    const w = text.length * 6.6 + 8
    return { id, kind: 'box', x: Math.max(x0 + w / 2 + 2, Math.min(a.x + a.w - w / 2, x)), y, w, h: 16, r: 4, tone: 'sheet', text, size: 12.5 }
  }
  for (const w of c.walls ?? []) out.push({ id: `ch:w${w.id}`, kind: 'line', x: X(w.at), y: y0, x2: X(w.at), y2: y1, tone: w.tone, width: 2.5, dash: true }, word(`ch:wt${w.id}`, w.text, X(w.at), y1 + 6))
  c.levels?.forEach((l, i) => {
    out.push({ id: `ch:e${l.id}`, kind: 'line', x: x0, y: Y(l.at), x2: x1, y2: Y(l.at), tone: l.tone, width: 2.5, dash: true })
    // Names of levels that are close to each other stand side by side.
    out.push(word(`ch:et${l.id}`, l.text, x1 - 40 - (i * (x1 - x0)) / Math.max(3, c.levels!.length), Y(l.at)))
  })
  return out
}

/** Splits the stage for a picture and something that explains it: side by side when wide, below each other on phones. */
export function halves(box: Box, first = 0.5, upper = first): [Area, Area] {
  if (box.w > box.h * 1.6) {
    const w = box.w * first
    return [{ x: 0, y: 0, w: w - 6, h: box.h }, { x: w + 6, y: 0, w: box.w - w - 6, h: box.h }]
  }
  const h = box.h * upper
  return [{ x: 0, y: 0, w: box.w, h: h - 4 }, { x: 0, y: h + 4, w: box.w, h: box.h - h - 4 }]
}

/** What each operation really costs, next to what is paid for it. */
export interface Costs { costs: number[]; paid: number; now: string; /** The number of operations at the end. */ all: number; /** The largest cost at the end. */ most: number }
export const saved = ({ costs, paid }: Costs) => costs.length * paid - costs.reduce((a, b) => a + b, 0)
export function drawCosts(c: Costs, a: Area): Shape[] {
  const real = c.costs.reduce((x, y) => x + y, 0)
  const left = saved(c)
  const every = Math.ceil(c.all / 10)
  return drawChart({
    title: 'cost of each operation', left: 0.4, right: c.all + 0.6, top: Math.max(c.most, c.paid + 1),
    key: [{ text: `real ${real}`, tone: 'focus' }, { text: `paid ${c.costs.length * c.paid}`, tone: 'done' }, { text: left < 0 ? `missing ${-left}` : `saved ${left}`, tone: left < 0 ? 'red' : 'look' }],
    xs: Array.from({ length: c.all }, (_, i) => i + 1).filter(i => i % every === 0 || c.all <= 10).map(i => ({ at: i, text: String(i) })),
    bars: c.costs.map((v, i) => ({ id: i, at: i + 1, v, text: String(v), tone: i === c.costs.length - 1 && c.now ? 'look' : v > c.paid ? 'move' : 'focus' })),
    levels: [{ id: 'paid', at: c.paid, text: `paid ${c.paid}`, tone: 'done' }],
  }, a)
}
