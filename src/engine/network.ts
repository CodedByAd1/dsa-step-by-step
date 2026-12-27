import type { Area, Box, Shape, Tone } from './types.ts'
import type { Item } from './cells.ts'
import type { GraphInput } from './graphs.ts'
import { clamp, inside, recorder } from './record.ts'

export interface NetNode { id: string; x: number; y: number; tone: Tone; /** Shown in it instead of its id. */ label?: string; /** Written above it, or below it in the lower half. */ tag?: string; ring?: Tone }
export interface NetEdge { a: string; b: string; tone: Tone | null; text?: string; dash?: boolean }
/** A named list below or beside the graph. The space for `room` items of `chars` letters is kept free, so that nothing moves when it grows. */
export interface Row { name: string; items: Item[]; room: number; chars?: number }
export interface GridCell { text: string; tone?: Tone; /** Written small in its corner. */ mark?: string; /** Not filled in yet. */ open?: boolean }
export interface Grid {
  name?: string
  rows: string[]
  cols: string[]
  cells: GridCell[][]
  /** The names of this row and this column light up. */
  at?: [row: number, col: number]
  /** The largest width and height of a cell. */
  most?: [number, number]
}
export interface Net { nodes: NetNode[]; edges: NetEdge[]; directed: boolean; rows: Row[]; grid?: Grid }

/** What the picture should show of the graph at this moment. */
export interface Look {
  node(id: string): Partial<NetNode>
  edge(a: string, b: string, i: number): Tone | null | Partial<NetEdge>
  rows?: Row[]
  grid?: Grid
  directed?: boolean
  /** Edges that are not in the input. */
  more?: NetEdge[]
}

/** Records the steps of a run on a graph. */
export const film = (g: GraphInput, counts: string[], look: () => Look) =>
  recorder(counts, (): Net => {
    const { node, edge, rows = [], grid, directed = !!g.directed, more = [] } = look()
    return {
      nodes: g.nodes.map(n => ({ ...n, tone: 'idle', ...node(n.id) })),
      edges: [...g.edges.map(([a, b], i) => {
        const e = edge(a, b, i)
        return { a, b, tone: null, ...(typeof e === 'string' ? { tone: e } : e) }
      }), ...more],
      directed, rows, grid,
    }
  })

export interface Step { to: string; w: number; /** Its place in the list of edges. */ i: number }
/** The edges that leave each node, in order of their names. */
export function near(g: GraphInput, back = false) {
  const out = new Map(g.nodes.map(n => [n.id, [] as Step[]]))
  g.edges.forEach(([a, b, w], i) => {
    if (!g.directed || !back) out.get(a)!.push({ to: b, w, i })
    if (!g.directed || back) out.get(b)!.push({ to: a, w, i })
  })
  for (const list of out.values()) list.sort((p, q) => (p.to < q.to ? -1 : 1))
  return out
}
export const chips = (ids: string[], tone: (id: string) => Tone = () => 'idle'): Item[] => ids.map(id => ({ id, text: id, tone: tone(id) }))
/** Shows a distance. */
export const far = (d: number | undefined) => (d === undefined || d === Infinity ? '∞' : String(d).replace('-', '−'))
/** A, B and C */
export const names = (ids: string[]) => (ids.length < 2 ? ids.join('') : `${ids.slice(0, -1).join(', ')} and ${ids.at(-1)}`)
/** Colours for parts that belong together. There are more parts than colours only in rare graphs, and each part has a number too. */
export const PARTS: Tone[] = ['done', 'focus', 'move', 'red', 'look', 'soft', 'black', 'ink']

const TITLE = 18
const GAP = 8
/** Too small for lists: only the graph or only the table is shown. */
const tiny = (box: Box) => box.w < 480 && box.h < 200

function areas(s: Net, box: Box): { graph: Area | null; side: Area | null } {
  const all = { x: 0, y: 0, w: box.w, h: box.h }
  if (s.grid) {
    if (tiny(box)) return { graph: null, side: all }
    const w = Math.min(box.w * 0.53, (box.h / (s.grid.rows.length + 1)) * (s.grid.cols.length + 1), 34 * (s.grid.cols.length + 1) + 8)
    return { graph: { ...all, w: box.w - w }, side: { ...all, x: box.w - w, w } }
  }
  if (!s.rows.length || tiny(box)) return { graph: all, side: null }
  if (box.w > box.h * 1.6) {
    const w = clamp(box.w * 0.32, 150, 270)
    return { graph: { ...all, w: box.w - w }, side: { ...all, x: box.w - w, w } }
  }
  const h = Math.min(box.h * 0.45, s.rows.reduce((sum, r) => sum + rowSize(r, box.w - 2 * GAP).high, 0) + 6)
  return { graph: { ...all, h: box.h - h }, side: { ...all, y: box.h - h, h } }
}

export function rowSize(r: Row, w: number) {
  const chip = Math.max(27, 11 + (r.chars ?? 1) * 7.6)
  const per = Math.max(1, Math.floor(w / chip))
  return { chip, per, high: TITLE + Math.ceil(r.room / per) * 27 + 4 }
}

export function drawRows(rows: Row[], a: Area): Shape[] {
  const out: Shape[] = []
  const w = a.w - 2 * GAP
  const sizes = rows.map(r => rowSize(r, w))
  const squeeze = Math.min(1, (a.h - 4 - rows.length * (TITLE + 4)) / sizes.reduce((sum, s) => sum + s.high - TITLE - 4, 0))
  let y = a.y + 2
  rows.forEach((r, k) => {
    const { chip, per, high } = sizes[k]
    const pitch = 27 * squeeze
    out.push({ id: `rt:${k}`, kind: 'text', x: a.x + GAP + r.name.length * 2.9, y: y + 9, tone: 'soft', text: r.name, size: 12.5 })
    r.items.forEach((item, i) => out.push({
      id: `v:${item.id}`, kind: 'box', x: a.x + GAP + ((i % per) + 0.5) * chip, y: y + TITLE + (Math.floor(i / per) + 0.5) * pitch,
      w: chip - 3, h: pitch - 3, r: 5, tone: item.tone ?? 'idle', text: item.text, size: Math.min(14, pitch * 0.55),
    }))
    y += TITLE + 4 + (high - TITLE - 4) * squeeze
  })
  return out
}

export function drawGrid(g: Grid, a: Area): Shape[] {
  const [n, m] = [g.rows.length + 1, g.cols.length + 1]
  const top = g.name ? TITLE : 0
  const [wide, high] = g.most ?? [46, 34]
  const letters = (names: string[]) => Math.max(1, ...names.map(t => t.length))
  // Rows with real names, and not only a letter, get a wider first column.
  const named = letters(g.rows) > 2 ? letters(g.rows) * 7.4 + 10 : 0
  const [w, h] = [Math.min(wide, named ? (a.w - 6 - named) / (m - 1) : (a.w - 6) / m), Math.min(high, (a.h - 6 - top) / n)]
  const first = named || w
  const [x0, y0] = [a.x + (a.w - first - w * (m - 1)) / 2, a.y + top + (a.h - top - h * n) / 2]
  const longest = Math.max(1, ...g.cells.flat().map(c => c.text.length))
  const size = Math.min(15, h * 0.62, (w - 3) / Math.max(1.4, longest * 0.6))
  const at = (r: number, c: number) => ({ x: c ? x0 + first + (c - 0.5) * w : x0 + first / 2, y: y0 + (r + 0.5) * h })
  const head = (id: string, text: string, r: number, c: number, size: number, lit: boolean): Shape =>
    lit ? { id, kind: 'box', ...at(r, c), w: (c ? w : first) - 2, h: h - 2, r: 4, tone: 'look', text, size } : { id, kind: 'text', ...at(r, c), tone: 'ink', text, size }
  const out: Shape[] = g.name ? [{ id: 'gt', kind: 'text', x: inside(g.name, a.x + a.w / 2, a), y: y0 - 7, tone: 'soft', text: g.name, size: 12.5 }] : []
  g.cols.forEach((t, c) => out.push(head(`gc:${c}`, t, 0, c + 1, Math.min(14, h * 0.6, w / (letters(g.cols) * 0.62)), g.at?.[1] === c)))
  g.rows.forEach((t, r) => out.push(head(`gr:${r}`, t, r + 1, 0, Math.min(14, h * 0.6), g.at?.[0] === r)))
  g.cells.forEach((row, r) => row.forEach((c, k) => {
    const p = at(r + 1, k + 1)
    // A long number moves over to make room for the small letter in the corner. If it would get too small, the letter goes.
    const beside = Math.min(size, (w - 16) / (c.text.length * 0.6))
    const mark = c.mark && w >= 30 && beside > 9
    const aside = mark && c.text.length * size * 0.6 > w - 28
    const ink: Tone = c.tone === 'focus' || c.tone === 'done' || c.tone === 'move' ? 'sheet' : 'ink'
    out.push({ id: `g:${r},${k}`, kind: 'box', ...p, w: w - 2, h: h - 2, r: 4, tone: c.open ? 'line' : c.tone ?? 'dim', hollow: c.open, width: 1.5, text: aside ? '' : c.text, size })
    if (aside) out.push({ id: `gt:${r},${k}`, kind: 'text', x: p.x + 6, y: p.y, tone: ink, text: c.text, size: beside })
    if (mark) out.push({ id: `gm:${r},${k}`, kind: 'text', x: p.x - w / 2 + 8, y: p.y - h * 0.24, tone: ink, text: c.mark, size: Math.min(11, h * 0.36) })
  }))
  return out
}

function placing(s: Net, a: Area) {
  const r = clamp(Math.min(a.w, a.h) / (a.h < 200 ? 13 : 15), 11, 20)
  // Tags stand on the outside, where fewer edges are.
  const below = (n: { y: number }) => n.y > 0.55
  const tags = s.nodes.some(n => n.tag !== undefined)
  const top = r + (tags ? 20 : 8)
  const foot = r + (tags ? 20 : 8)
  return { r, below, at: (n: { x: number; y: number }) => ({ x: a.x + r + 10 + n.x * (a.w - 2 * r - 20), y: a.y + top + n.y * (a.h - top - foot) }) }
}

export function drawNet(s: Net, a: Area): Shape[] {
  const { r, at, below } = placing(s, a)
  const place = new Map(s.nodes.map(n => [n.id, at(n)]))
  const tagAt = (n: NetNode, p = place.get(n.id)!) => ({ x: inside(n.tag!, p.x, a), y: p.y + (below(n) ? r + 11 : -r - 10) })
  const tags = s.nodes.filter(n => n.tag).map(n => tagAt(n))
  const pair = (e: NetEdge) => (e.a < e.b ? `${e.a} ${e.b}` : `${e.b} ${e.a}`)
  const same = new Map<string, number[]>()
  s.edges.forEach((e, i) => same.set(pair(e), [...(same.get(pair(e)) ?? []), i]))
  const lines: Shape[] = []
  const labels: Shape[] = []
  s.edges.forEach((e, i) => {
    const style = { tone: e.tone ?? ('line' as const), width: e.tone ? 4 : 2, dash: e.dash }
    const [p, q] = [place.get(e.a)!, place.get(e.b)!]
    if (e.a === e.b) {
      lines.push({ id: `e:${i}`, kind: 'dot', x: p.x + r * 0.9, y: p.y + r * 0.6, r: r * 0.75, hollow: true, ...style })
      return
    }
    const len = Math.hypot(q.x - p.x, q.y - p.y) || 1
    const [ux, uy] = [(q.x - p.x) / len, (q.y - p.y) / len]
    // Edges between the same two nodes lie side by side. The sign makes both directions count from the same side.
    const mates = same.get(pair(e))!
    const shift = (mates.indexOf(i) - (mates.length - 1) / 2) * 11 * (e.a < e.b ? 1 : -1)
    const [dx, dy] = [-uy * shift, ux * shift]
    const cut = s.directed ? Math.min(r + 3, len / 2) : 0
    lines.push({ id: `e:${i}`, kind: 'line', x: p.x + dx, y: p.y + dy, x2: q.x + dx - ux * cut, y2: q.y + dy - uy * cut, arrow: s.directed, ...style })
    if (e.text === undefined) return
    // The label takes the first place on its edge where it covers no node and no other label.
    const spot = (t: number) => ({ x: p.x + (q.x - p.x) * t + dx * 1.6, y: p.y + (q.y - p.y) * t + dy * 1.6 })
    const free = (t: number) => {
      const c = spot(t)
      return !labels.some(l => Math.abs(l.x - c.x) < 28 && Math.abs(l.y - c.y) < 17) && !tags.some(l => Math.abs(l.x - c.x) < 20 && Math.abs(l.y - c.y) < 15) && ![...place.values()].some(n => Math.hypot(n.x - c.x, n.y - c.y) < r + 9)
    }
    const t = [0.5, 0.42, 0.58, 0.34, 0.66, 0.28, 0.72].find(free) ?? 0.5
    labels.push({ id: `w:${i}`, kind: 'box', ...spot(t), w: 8 + 7.4 * e.text.length, h: 17, r: 5, tone: 'sheet', text: e.text, size: 13 })
  })
  const dots = s.nodes.flatMap((n): Shape[] => {
    const p = place.get(n.id)!
    return [
      { id: `n:${n.id}`, kind: 'dot', ...p, r, tone: n.tone, text: n.label ?? n.id, size: r * ((n.label?.length ?? 1) > 1 ? 0.78 : 0.85) },
      ...(n.ring ? [{ id: `r:${n.id}`, kind: 'dot' as const, ...p, r: r + 2, tone: n.ring, hollow: true, width: 4 }] : []),
      ...(n.tag ? [{ id: `t:${n.id}`, kind: 'text' as const, ...tagAt(n), tone: 'ink' as const, text: n.tag, size: a.h < 200 ? 13 : 15 }] : []),
    ]
  })
  return [...lines, ...labels, ...dots]
}

export function drawNetwork(s: Net, box: Box): Shape[] {
  const { graph, side } = areas(s, box)
  return [...(graph ? drawNet(s, graph) : []), ...(side ? (s.grid ? drawGrid(s.grid, side) : drawRows(s.rows, side)) : [])]
}

/** What the graph topics have in common. */
export const network = { tall: true, draw: drawNetwork, input: { kind: 'graph' as const, min: 3, max: 12, phoneMax: 8 } }

/** The node at this place on the picture. */
export function tapped(s: Net, box: Box, x: number, y: number) {
  const { graph } = areas(s, box)
  if (!graph) return undefined
  const { r, at } = placing(s, graph)
  return s.nodes.find(n => Math.hypot(at(n).x - x, at(n).y - y) < r + 12)?.id
}
export const tapStart = {
  tap(input: GraphInput, s: Net, box: Box, x: number, y: number) {
    const hit = tapped(s, box, x, y)
    return hit ? { ...input, start: hit } : null
  },
  tapHint: 'Tap any node to start from it.',
}
