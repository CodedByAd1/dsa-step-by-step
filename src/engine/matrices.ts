import { type Board, cellsOf, parseMatrix, writeMatrix } from './boards.ts'
import type { Tone, Topic } from './types.ts'

export type Matrix = number[][]
export interface Two { a: Matrix; b: Matrix }

export const add = (x: Matrix, y: Matrix, sign = 1): Matrix => x.map((row, r) => row.map((v, c) => v + sign * y[r][c]))
export const times = (x: Matrix, y: Matrix): Matrix => x.map(row => y[0].map((_, c) => row.reduce((sum, v, k) => sum + v * y[k][c], 0)))
/** One quarter of a square matrix. r and c are 0 or 1. */
export const quarter = (m: Matrix, r: number, c: number): Matrix => {
  const k = m.length / 2
  return m.slice(r * k, r * k + k).map(row => row.slice(c * k, c * k + k))
}
export const board = (id: string, title: string, m: (number | null)[][], tone?: (r: number, c: number) => Tone | undefined): Board => ({ id, title, cells: cellsOf(m, tone) })

const small = (m: Matrix, name: string) => (m.flat().some(v => v > 9) ? `Use numbers from 0 to 9 in ${name}, so that the results stay short.` : null)

export const twoText = {
  fields: ['Matrix A, with a / after each row', 'Matrix B'],
  read(texts: string[], max: number): Two | string {
    const [a, b] = texts.map((t, i) => parseMatrix(t, { rows: max, cols: max }, 'AB'[i]))
    if (typeof a === 'string') return a
    if (typeof b === 'string') return b
    if (a[0].length !== b.length) return `A has ${a[0].length} columns, so B needs ${a[0].length} rows. It has ${b.length}.`
    return small(a, 'A') ?? small(b, 'B') ?? { a, b }
  },
  show: ({ a, b }: Two) => [writeMatrix(a), writeMatrix(b)],
}
/** For methods that cut each matrix into quarters. */
export const squareText = {
  ...twoText,
  strict: true,
  samples: [['1 2 / 3 4', '5 6 / 7 8'], ['1 0 / 0 1', '4 7 / 2 9'], ['1 2 3 4 / 5 6 7 8 / 9 8 7 6 / 5 4 3 2', '1 0 2 0 / 0 1 0 2 / 3 0 1 0 / 0 3 0 1'], ['2 0 1 3 / 1 1 0 2 / 0 4 2 1 / 3 1 1 0', '1 2 0 1 / 0 1 3 0 / 2 0 1 1 / 1 1 0 2']],
  read(texts: string[], max: number): Two | string {
    const two = twoText.read(texts, max)
    if (typeof two === 'string') return two
    return [two.a, two.b].every(m => m.length === m[0].length && [2, 4].includes(m.length)) ? two : 'This method cuts in halves, so use two matrices of 2 × 2 or 4 × 4. Others can be filled up with zeros.'
  },
}
export const FOUR: Two = { a: [[1, 2, 3, 4], [5, 6, 7, 8], [9, 8, 7, 6], [5, 4, 3, 2]], b: [[1, 0, 2, 0], [0, 1, 0, 2], [3, 0, 1, 0], [0, 3, 0, 1]] }
export const matrixInput = { kind: 'text' as const, min: 1, max: 4, phoneMax: 4 }
export type MatrixTopic<S> = Topic<Two, S>
