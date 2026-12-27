import type { Area, Box, Shape, Tone } from './types.ts'
import { drawRows, type Row, rowSize } from './network.ts'
import { clamp } from './record.ts'
import { letter } from './table.ts'

export interface Square { text?: string; tone: Tone }
/** A board of squares, such as a chessboard or a maze, with named lists next to it. */
export interface Squares {
  cells: Square[][]
  rows: Row[]
  /** Columns are called A, B, C and rows 1, 2, 3. */
  named?: boolean
  /** A line through the middle of these squares. */
  path?: [row: number, col: number][]
  /** Thick lines around blocks of this size. */
  block?: [rows: number, cols: number]
}

export const chess = (r: number, c: number): Tone => ((r + c) % 2 ? 'idle' : 'dim')
export const field = (r: number, c: number) => `${letter(c)}${r + 1}`

function place(s: Squares, box: Box) {
  const [n, m] = [s.cells.length, s.cells[0].length]
  const wide = box.w > box.h * 1.6
  const side: Area | null = !s.rows.length ? null
    : wide ? { x: box.w - clamp(box.w * 0.4, 170, 320), y: 0, w: clamp(box.w * 0.4, 170, 320), h: box.h }
      : (high => ({ x: 0, y: box.h - high, w: box.w, h: high }))(Math.min(box.h * 0.4, s.rows.reduce((sum, r) => sum + rowSize(r, box.w - 16).high, 4)))
  const a = !side ? { x: 0, y: 0, ...box } : wide ? { x: 0, y: 0, w: box.w - side.w, h: box.h } : { x: 0, y: 0, w: box.w, h: box.h - side.h }
  const edge = s.named ? 15 : 0
  const u = Math.min(46, (a.w - 6 - edge) / m, (a.h - 6 - edge) / n)
  return { side, u, x: a.x + (a.w - edge - u * m) / 2 + edge, y: a.y + (a.h - edge - u * n) / 2 + edge }
}

export function drawSquares(s: Squares, box: Box): Shape[] {
  const { side, u, x, y } = place(s, box)
  const middle = (r: number, c: number) => ({ x: x + (c + 0.5) * u, y: y + (r + 0.5) * u })
  const [n, m] = [s.cells.length, s.cells[0].length]
  const out: Shape[] = s.cells.flatMap((row, r) => row.map((c, k): Shape => ({
    id: `s:${r},${k}`, kind: 'box', ...middle(r, k), w: u - 2, h: u - 2, r: 3, tone: c.tone, text: c.text || undefined,
    size: Math.min(24, u * (c.text && c.text.length > 1 ? 0.5 : 0.62)),
  })))
  if (s.named) {
    s.cells[0].forEach((_, c) => out.push({ id: `sc:${c}`, kind: 'text', x: middle(0, c).x, y: y - 8, tone: 'soft', text: letter(c), size: 12 }))
    s.cells.forEach((_, r) => out.push({ id: `sr:${r}`, kind: 'text', x: x - 9, y: middle(r, 0).y, tone: 'soft', text: String(r + 1), size: 12 }))
  }
  if (s.block) {
    const [high, wide] = s.block
    for (let r = 0; r <= n; r += high) out.push({ id: `bh:${r}`, kind: 'line', x, y: y + r * u, x2: x + m * u, y2: y + r * u, tone: 'ink', width: 2 })
    for (let c = 0; c <= m; c += wide) out.push({ id: `bv:${c}`, kind: 'line', x: x + c * u, y, x2: x + c * u, y2: y + n * u, tone: 'ink', width: 2 })
  }
  s.path?.slice(1).forEach(([r, c], i) => {
    const [p, q] = [middle(...s.path![i]), middle(r, c)]
    // The line stays out of the middle, where the text is.
    const cut = (u * 0.3) / Math.hypot(p.x - q.x, p.y - q.y)
    out.push({ id: `p:${i}`, kind: 'line', x: p.x + (q.x - p.x) * cut, y: p.y + (q.y - p.y) * cut, x2: q.x + (p.x - q.x) * cut, y2: q.y + (p.y - q.y) * cut, tone: 'focus', width: 2.5 })
  })
  return side ? [...out, ...drawRows(s.rows, side)] : out
}

/** The square at this place on the picture. */
export function squareAt(s: Squares, box: Box, px: number, py: number): [number, number] | null {
  const { u, x, y } = place(s, box)
  const [r, c] = [Math.floor((py - y) / u), Math.floor((px - x) / u)]
  return s.cells[r]?.[c] ? [r, c] : null
}

/** A text of rows with a / between them. */
export const rowsOf = (text: string) => text.toUpperCase().split('/').map(r => r.trim())
