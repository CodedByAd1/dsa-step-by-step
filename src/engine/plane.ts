import { drawRows, type Row, rowSize } from './network.ts'
import { drawPills, type Pill } from './pills.ts'
import { points as spread } from './random.ts'
import { clamp } from './record.ts'
import { letter } from './table.ts'
import { drawTree, type TreeDot } from './tree.ts'
import type { Area, Box, Shape, Tone, Topic } from './types.ts'

export type P = [x: number, y: number]
export interface Spot { p: P; name: string; tone: Tone }
/** A rectangle between two corners. */
export interface Zone { id: string; low: P; high: P; tone: Tone; /** Only its border. */ line?: boolean; alpha?: number; width?: number; dash?: boolean }
export interface Field { id: string; corners: P[]; tone: Tone; alpha?: number; line?: boolean; width?: number }
export interface Cut { id: string; from: P; to: P; tone: Tone; width?: number; dash?: boolean; /** Ends before the point it leads to. */ arrow?: boolean }
/** Points between 0 and 100 in both directions, or up to `top`, with a tree or named lists next to them. */
export interface Plane {
  top?: number
  fields?: Field[]
  /** Places marked with a cross. */
  marks?: { id: string; at: P; tone: Tone }[]
  spots: Spot[]
  zones?: Zone[]
  cuts?: Cut[]
  circles?: { id: string; at: P; r: number; tone: Tone; dash?: boolean }[]
  tree?: { nodes: TreeDot[]; columns?: number; levels?: number }
  pills?: Pill[]
  rows?: Row[]
}

const dotSize = (w: number) => clamp(w / 30, 7, 12)

/** Where the plane and the things next to it go: side by side when wide, below each other on phones. */
export function planeAreas(s: Plane, box: Box): { plane: Area; side: Area | null; rows: Area | null } {
  const tree = !!(s.tree || s.pills)
  // The smallest pictures have no room for lists.
  const list = box.h > 190 ? s.rows ?? [] : []
  const flat = (s.top ?? 100) / 100
  const wide = box.w > box.h * 1.25
  // A point on the border of the plane must not be cut off.
  const m = dotSize(Math.min(box.w, box.h / flat)) + 1
  if (!tree && !list.length) {
    const size = Math.min(box.w - 2 * m, (box.h - 2 * m) / flat)
    return { plane: { x: (box.w - size) / 2, y: (box.h - size * flat) / 2, w: size, h: size * flat }, side: null, rows: null }
  }
  if (wide) {
    const size = Math.min((box.h - 2 * m) / flat, box.w * 0.52)
    const rest: Area = { x: size + 2 * m + 8, y: 4, w: box.w - size - 2 * m - 14, h: box.h - 8 }
    const high = Math.min(tree ? rest.h * 0.42 : rest.h, list.reduce((sum, r) => sum + rowSize(r, rest.w - 16).high, 4))
    return {
      plane: { x: m, y: (box.h - size * flat) / 2, w: size, h: size * flat },
      side: tree ? { ...rest, h: rest.h - (list.length ? high : 0) } : null,
      rows: list.length ? { ...rest, y: tree ? rest.y + rest.h - high : rest.y + (rest.h - high) / 2, h: high } : null,
    }
  }
  const high = list.length ? Math.min(box.h * (tree ? 0.24 : 0.34), list.reduce((sum, r) => sum + rowSize(r, box.w - 16).high, 4)) : 0
  const size = Math.min(box.w - 2 * m, ((box.h - high) * (tree ? 0.58 : 1) - 2 * m) / flat)
  return {
    plane: { x: (box.w - size) / 2, y: m + (tree || !list.length ? 0 : (box.h - high - size * flat) / 2 - m), w: size, h: size * flat },
    side: tree ? { x: 4, y: size * flat + 2 * m, w: box.w - 8, h: box.h - high - size * flat - 2 * m } : null,
    rows: list.length ? { x: 0, y: box.h - high, w: box.w, h: high } : null,
  }
}

export function drawPlane(s: Plane, box: Box): Shape[] {
  const { plane, side, rows } = planeAreas(s, box)
  const X = (v: number) => plane.x + (v / 100) * plane.w
  const Y = (v: number) => plane.y + plane.h - (v / 100) * plane.w
  const r = dotSize(plane.w)
  const out: Shape[] = []
  for (const f of s.fields ?? []) out.push({ id: `f:${f.id}`, kind: 'area', x: 0, y: 0, corners: f.corners.map(([x, y]): P => [X(x), Y(y)]), tone: f.tone, alpha: f.alpha ?? (f.line ? undefined : 0.3), hollow: f.line, width: f.width, clip: plane })
  for (const z of s.zones ?? []) out.push({
    id: `z:${z.id}`, kind: 'box', x: (X(z.low[0]) + X(z.high[0])) / 2, y: (Y(z.low[1]) + Y(z.high[1])) / 2, w: Math.max(2, X(z.high[0]) - X(z.low[0])), h: Math.max(2, Y(z.low[1]) - Y(z.high[1])),
    r: 2, tone: z.tone, hollow: z.line, alpha: z.alpha ?? (z.line ? undefined : 0.25), width: z.width ?? 2, dash: z.dash,
  })
  out.push({ id: 'frame', kind: 'box', x: plane.x + plane.w / 2, y: plane.y + plane.h / 2, w: plane.w, h: plane.h, r: 2, tone: 'line', hollow: true })
  for (const c of s.circles ?? []) out.push({ id: `o:${c.id}`, kind: 'dot', x: X(c.at[0]), y: Y(c.at[1]), r: Math.max(1, (c.r / 100) * plane.w), tone: c.tone, hollow: true, width: 2, dash: c.dash, clip: plane })
  for (const c of s.cuts ?? []) {
    const [dx, dy] = [X(c.to[0]) - X(c.from[0]), Y(c.to[1]) - Y(c.from[1])]
    const short = c.arrow ? (r + 2) / Math.max(r + 2, Math.hypot(dx, dy)) : 0
    out.push({ id: `l:${c.id}`, kind: 'line', x: X(c.from[0]), y: Y(c.from[1]), x2: X(c.to[0]) - dx * short, y2: Y(c.to[1]) - dy * short, tone: c.tone, width: c.width ?? 2, dash: c.dash, arrow: c.arrow, clip: plane })
  }
  for (const { id, at, tone } of s.marks ?? []) for (const k of [-1, 1]) out.push({ id: `x:${id}${k}`, kind: 'line', x: X(at[0]) - 7, y: Y(at[1]) - 7 * k, x2: X(at[0]) + 7, y2: Y(at[1]) + 7 * k, tone, width: 3.5 })
  for (const p of s.spots) out.push({ id: `p:${p.name}`, kind: 'dot', x: X(p.p[0]), y: Y(p.p[1]), r, tone: p.tone, text: p.name, size: r * (p.name.length > 1 ? 0.95 : 1.15) })
  if (side && s.tree) out.push(...drawTree(s.tree.nodes, side, s.tree))
  if (side && s.pills?.length) out.push(...drawPills(s.pills, side, 1.2).shapes)
  // Rows may name the same points, so their boxes get names of their own.
  if (rows) out.push(...drawRows(s.rows!, rows).map(x => ({ ...x, id: `row:${x.id}` })))
  return out
}

/** The place in the plane that was tapped. */
export function spotAt(s: Plane, box: Box, x: number, y: number): P | null {
  const { plane } = planeAreas(s, box)
  const at: P = [Math.round(((x - plane.x) / plane.w) * 100), Math.round(((plane.y + plane.h - y) / plane.w) * 100)]
  return at[0] >= 0 && at[0] <= 100 && at[1] >= 0 && at[1] <= (s.top ?? 100) ? at : null
}

export const write = (p: number[]) => `(${p.join(', ')})`

/** Reads points such as 20 30 / 50 60, all different, with coordinates from 0 to 100. */
export function readPoints(text: string, min: number, max: number, name = (i: number) => letter(i), top = 100): P[] | string {
  const parts = text.split('/').map(p => p.trim().split(/[\s,]+/).filter(Boolean))
  if (parts.length < min || parts.length > max) return `Enter ${min} to ${max} points, with a / between them. You have ${text.trim() ? parts.length : 0}.`
  const wrong = parts.findIndex(p => p.length !== 2 || p.some((v, k) => !/^\d{1,3}$/.test(v) || Number(v) > (k ? top : 100)))
  if (wrong >= 0) return top < 100 ? `Point ${name(wrong)} needs two numbers: first 0 to 100, then 0 to ${top}, such as 20 45.` : `Point ${name(wrong)} needs two numbers from 0 to 100, such as 20 65.`
  const points = parts.map(p => p.map(Number) as P)
  const twice = points.findIndex((p, i) => points.slice(0, i).some(q => q[0] === p[0] && q[1] === p[1]))
  return twice >= 0 ? `Point ${name(twice)} is there already. Use each point only once.` : points
}
export const writePoints = (points: P[]) => points.map(p => p.join(' ')).join(' / ')

/** Points, and a rectangle. Which points lie in it? */
export interface Window { points: P[]; low: P; high: P }
export const windowing: Pick<Topic<Window, any>, 'input' | 'text' | 'start' | 'tall' | 'tap' | 'tapHint'> = {
  input: { kind: 'text', min: 1, max: 14, phoneMax: 9, pairMax: 10 },
  text: {
    fields: ['Points: x y / next', 'Window: left bottom right top'],
    samples: [
      ['52 58 / 20 74 / 81 35 / 33 22 / 70 88 / 12 40 / 91 66 / 44 91 / 62 12', '58 28 96 72'],
      ['10 10 / 30 30 / 50 50 / 70 70 / 90 90', '20 20 60 60'],
      ['50 50 / 25 25 / 75 25 / 25 75 / 75 75 / 12 12 / 88 88', '0 0 40 100'],
      ['15 80 / 35 65 / 48 20 / 60 45 / 72 70 / 85 15 / 92 92 / 28 38 / 8 55 / 55 85 / 40 48 / 78 40', '30 35 80 75'],
    ],
    read([text, corners], max) {
      const points = readPoints(text, 1, max)
      if (typeof points === 'string') return points
      const c = corners.trim().split(/[\s,]+/)
      const [a, b, x, y] = c.map(Number)
      if (c.length !== 4 || c.some(v => !/^\d{1,3}$/.test(v) || Number(v) > 100) || a > x || b > y) return 'Write the window as left, bottom, right and top, from 0 to 100, such as 20 10 70 60.'
      return { points, low: [a, b], high: [x, y] }
    },
    show: ({ points, low, high }) => [writePoints(points), [...low, ...high].join(' ')],
    make(n) {
      const [a, b] = [Math.floor(Math.random() * 45), Math.floor(Math.random() * 45)]
      return { points: spread(n, 2) as P[], low: [a, b], high: [a + 45, b + 45] }
    },
    size: ({ points }) => points.length,
  },
  start: { points: [[52, 58], [20, 74], [81, 35], [33, 22], [70, 88], [12, 40], [91, 66], [44, 91], [62, 12]], low: [58, 28], high: [96, 72] },
  tall: true,
  /** The window keeps its size, and its middle goes to the place that was tapped. */
  tap(input, s, box, x, y) {
    const at = spotAt(s, box, x, y)
    if (!at) return null
    const size = input.high.map((v, k) => v - input.low[k])
    const low = at.map((v, k) => clamp(Math.round(v - size[k] / 2), 0, 100 - size[k])) as P
    return { ...input, low, high: low.map((v, k) => v + size[k]) as P }
  },
  tapHint: 'Tap to move the window.',
}
export const isIn = (p: number[], low: number[], high: number[]) => p.every((v, k) => low[k] <= v && v <= high[k])
/** Two rectangles share at least one point. */
export const meet = (a: { low: number[]; high: number[] }, b: { low: number[]; high: number[] }) => a.low.every((v, k) => v <= b.high[k] && b.low[k] <= a.high[k])
export const windowZone = (w: Window): Zone => ({ id: 'window', low: w.low, high: w.high, tone: 'look', alpha: 0.35 })
