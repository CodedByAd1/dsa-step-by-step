import { blank, type Board, cellsOf, parseMatrix, writeMatrix } from './boards.ts'
import type { Tone, Topic } from './types.ts'

/** One number of a sparse matrix that is not 0. */
export type Triplet = [row: number, col: number, value: number]
export const tripletsOf = (m: number[][]) => m.flatMap((row, r) => row.flatMap((v, c): Triplet[] => (v ? [[r, c, v]] : [])))

/** The triplets lie on their side, so that a long list fits on a phone. */
export function tripletBoard(id: string, title: string, list: (Triplet | null)[], tone: (i: number, part: number) => Tone | undefined): Board {
  return {
    id, title, rows: ['row', 'column', 'value'], cols: list.map((_, i) => String(i)),
    cells: [0, 1, 2].map(part => list.map((t, i) => (t ? { text: String(t[part]), tone: tone(i, part) } : { text: '', open: true }))),
  }
}
/** The matrix that the triplets stand for. Zeros are pale. */
export function fullBoard(id: string, title: string, rows: number, cols: number, list: (Triplet | null)[], tone: (i: number) => Tone | undefined): Board {
  const m = blank(rows, cols).map(r => r.map(() => 0))
  const tones = new Map<string, Tone | undefined>()
  list.forEach((t, i) => {
    if (!t) return
    m[t[0]][t[1]] = t[2]
    tones.set(`${t[0]},${t[1]}`, tone(i) ?? 'idle')
  })
  return { id, title, cells: cellsOf(m, (r, c) => tones.get(`${r},${c}`)) }
}

/** What the pages about sparse matrices ask for. */
export const sparse = {
  input: { kind: 'text' as const, min: 1, max: 7, phoneMax: 5 },
  text: {
    fields: ['Your matrix, with a / after each row'],
    samples: [['0 0 3 0 / 4 0 0 0 / 0 5 0 6'], ['0 9 0 / 0 0 0 / 7 0 2 / 0 0 1'], ['5 0 0 0 / 0 6 0 0 / 0 0 7 0 / 0 0 0 8'], ['0 0 0 0 0 8 0 / 0 4 0 0 0 0 0 / 6 0 0 0 9 0 0 / 0 0 0 0 0 0 0 / 0 2 0 7 0 0 5'], ['0 0 1 0 0 0 / 0 0 2 0 0 0 / 3 4 0 5 0 6'], ['0 12 / 34 0']],
    read([text]: string[], max: number) {
      const m = parseMatrix(text, { rows: Math.min(6, max), cols: max })
      if (typeof m === 'string') return m
      const n = tripletsOf(m).length
      if (!n) return 'Put in at least one number that is not 0.'
      return n > max + 2 ? `A sparse matrix is mostly zeros. Use up to ${max + 2} other numbers here. You have ${n}.` : m
    },
    show: (m: number[][]) => [writeMatrix(m)],
  },
  start: [[0, 0, 3, 0, 4], [0, 0, 5, 7, 0], [0, 0, 0, 0, 0], [0, 2, 6, 0, 0]],
  tall: true,
} satisfies Partial<Topic<number[][]>>
