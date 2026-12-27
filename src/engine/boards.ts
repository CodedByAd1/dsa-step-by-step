import type { Area, Box, Shape, Tone } from './types.ts'
import type { GridCell } from './network.ts'
import { plural } from './record.ts'

/** A small table, such as a matrix. */
export interface Board {
  id: string
  title?: string
  cells: GridCell[][]
  /** Names beside the rows and above the columns. */
  rows?: string[]
  cols?: string[]
  /** Names for the columns that stay the same when they change places, so that they glide. */
  keys?: string[]
}
/** Boards next to each other. A text between two of them is a sign, such as ×. */
export type Line = (Board | string)[]
/** Ways to arrange the picture, the fullest one first. The first that stays readable is drawn. */
export interface Boards { ways: Line[][] }

const TITLE = 17
const SIGN = 20
const GAP = 14

const beside = (b: Board) => (b.rows ? Math.max(...b.rows.map(t => t.length)) * 7 + 9 : 0)
const high = (b: Board) => b.cells.length + (b.cols ? 0.8 : 0)

/** The size of a cell, if these lines have to fit. */
function cellSize(lines: Line[], a: Area) {
  let w = 52
  let rows = 0
  let fixed = 4
  lines.forEach((line, k) => {
    const boards = line.filter(b => typeof b !== 'string')
    const signs = line.length - boards.length
    const taken = signs * SIGN + Math.max(0, boards.length - 1 - signs) * GAP + boards.reduce((sum, b) => sum + beside(b), 0) + 8
    w = Math.min(w, (a.w - taken) / boards.reduce((sum, b) => sum + b.cells[0].length, 0))
    rows += Math.max(...boards.map(high))
    fixed += (boards.some(b => b.title) ? TITLE : 0) + (k ? 6 : 0)
  })
  return { w, h: Math.min(32, w * 1.15, (a.h - fixed) / rows), fixed, rows }
}

export function drawBoards({ ways }: Boards, box: Box, a: Area = { x: 0, y: 0, ...box }): Shape[] {
  const sizes = ways.map(lines => cellSize(lines, a))
  const room = (s: { w: number; h: number }) => Math.min(s.w, s.h * 1.3)
  let pick = sizes.findIndex(s => s.w >= 21 && s.h >= 17)
  if (pick < 0) pick = sizes.reduce((best, s, i) => (room(s) > room(sizes[best]) ? i : best), 0)
  const { w, h, fixed, rows } = sizes[pick]
  const out: Shape[] = []
  let y = a.y + (a.h - fixed - rows * h) / 2 + 2
  for (const line of ways[pick]) {
    const boards = line.filter(b => typeof b !== 'string')
    const tall = Math.max(...boards.map(high)) * h
    if (boards.some(b => b.title)) y += TITLE
    const wide = line.reduce((sum, b, i) => sum + (typeof b === 'string' ? SIGN : beside(b) + b.cells[0].length * w + (i && typeof line[i - 1] !== 'string' ? GAP : 0)), 0)
    let x = a.x + (a.w - wide) / 2
    line.forEach((b, i) => {
      if (typeof b === 'string') {
        out.push({ id: `sign:${out.length}`, kind: 'text', x: x + SIGN / 2, y: y + tall / 2, tone: 'ink', text: b, size: 17 })
        x += SIGN
        return
      }
      if (i && typeof line[i - 1] !== 'string') x += GAP
      const left = x + beside(b)
      const top = y + (tall - high(b) * h) / 2 + (b.cols ? 0.8 * h : 0)
      const cols = b.cells[0].length
      const middle = left + (cols * w) / 2
      if (b.title) out.push({ id: `${b.id}:title`, kind: 'text', x: Math.max(a.x + b.title.length * 3.2, Math.min(a.x + a.w - b.title.length * 3.2, middle)), y: top - (b.cols ? 0.8 * h : 0) - 8, tone: 'soft', text: b.title, size: 12.5 })
      b.cols?.forEach((t, c) => out.push({ id: `${b.id}:c${b.keys?.[c] ?? c}`, kind: 'text', x: left + (c + 0.5) * w, y: top - 0.38 * h, tone: 'soft', text: t, size: Math.min(12.5, w / (Math.max(1.6, t.length) * 0.6)) }))
      b.rows?.forEach((t, r) => out.push({ id: `${b.id}:r${r}`, kind: 'text', x: left - 5 - t.length * 3.4, y: top + (r + 0.5) * h, tone: 'ink', text: t, size: Math.min(13, h * 0.68) }))
      const longest = Math.max(1, ...b.cells.flat().map(c => c.text.length))
      const size = Math.min(15, h * 0.64, (w - 3) / Math.max(1.3, longest * 0.58))
      b.cells.forEach((row, r) => row.forEach((c, k) => out.push({
        id: `${b.id}:${r},${b.keys?.[k] ?? k}`, kind: 'box', x: left + (k + 0.5) * w, y: top + (r + 0.5) * h, w: w - 2, h: h - 2, r: 4,
        tone: c.open ? 'line' : c.tone ?? 'dim', hollow: c.open, width: 1.5, text: c.text, size,
      })))
      x = left + cols * w
    })
    y += tall + 6
  }
  return out
}

/** A number with a real minus sign. */
export const signed = (v: number) => String(v).replace('-', '−')
/** Cells for a matrix. A place without a number is still open. */
export const cellsOf = (m: (number | null)[][], tone: (r: number, c: number) => Tone | undefined = () => undefined): GridCell[][] =>
  m.map((row, r) => row.map((v, c) => (v === null ? { text: '', open: true } : { text: signed(v), tone: tone(r, c) })))
export const blank = (rows: number, cols: number): (number | null)[][] => Array.from({ length: rows }, () => Array(cols).fill(null))

/** Numbers with a / after each row, such as 1 2 / 3 4. */
export function parseMatrix(text: string, most: { rows: number; cols: number }, name = 'the matrix', digits = 2): number[][] | string {
  const rows = text.split('/').map(r => r.trim().split(/[\s,;]+/).filter(Boolean))
  const bad = rows.flat().find(v => !/^\d+$/.test(v) || v.length > digits)
  if (bad !== undefined) return `“${bad.slice(0, 12)}” will not work in ${name}. Use whole numbers from 0 to ${10 ** digits - 1}, with a / after each row.`
  if (!rows[0].length) return `Write ${name} like this: 1 2 / 3 4. The / starts a new row.`
  const odd = rows.findIndex(r => r.length !== rows[0].length)
  if (odd > 0) return `Row ${odd + 1} of ${name} has ${plural(rows[odd].length, 'number')}, but the first row has ${rows[0].length}.`
  if (rows.length > most.rows || rows[0].length > most.cols) return `There is room for ${most.rows} rows and ${most.cols} columns in ${name}.`
  return rows.map(r => r.map(Number))
}
export const writeMatrix = (m: number[][]) => m.map(r => r.join(' ')).join(' / ')
