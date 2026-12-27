import type { Area, Box, Shape } from './types.ts'
import { drawGrid, drawRows, type Grid, type Row, rowSize } from './network.ts'
import { clamp } from './record.ts'

/** A table that is filled in cell by cell, with a few named lists next to it. */
export interface Sheet { grid: Grid; rows: Row[] }

/** Splits the stage. The second part stands on the right where the table leaves room for it, and below the table otherwise. */
export function split(box: Box, { rows, cols }: Grid, high: number, wide = 0.3): [Area, Area] {
  const names = Math.max(...rows.map(r => r.length)) * 7.4 + 10
  const w = clamp(box.w * wide, 184, 330)
  if (box.w > box.h * 1.6 && names + cols.length * 30 < box.w - w) return [{ x: 0, y: 0, w: box.w - w, h: box.h }, { x: box.w - w, y: 0, w, h: box.h }]
  return [{ x: 0, y: 0, w: box.w, h: box.h - high }, { x: 0, y: box.h - high, w: box.w, h: high }]
}

export function drawSheet(s: Sheet, box: Box): Shape[] {
  const [main, side] = split(box, s.grid, Math.min(box.h * 0.45, s.rows.reduce((sum, r) => sum + rowSize(r, box.w - 16).high, 0) + 4))
  return [...drawGrid(s.grid, main), ...drawRows(s.rows, side)]
}

/** The names of things in a row: A, B, C. */
export const letter = (i: number) => String.fromCharCode(65 + i)
/** A to C, or only A. */
export const span = (i: number, j: number) => (i === j ? letter(i) : `${letter(i)} to ${letter(j)}`)
