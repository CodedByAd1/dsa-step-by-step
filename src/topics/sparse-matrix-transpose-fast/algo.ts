import type { Topic } from '../../engine/types.ts'
import { type Boards, drawBoards } from '../../engine/boards.ts'
import { plural, recorder } from '../../engine/record.ts'
import { fullBoard, sparse, tripletBoard, type Triplet, tripletsOf } from '../../engine/sparse.ts'

function run(m: number[][]) {
  const A = tripletsOf(m)
  const [rows, cols] = [m.length, m[0].length]
  const B: (Triplet | null)[] = A.map(() => null)
  const count: number[] = Array(cols).fill(0)
  const next: (number | null)[] = Array(cols).fill(null)
  let [look, fresh, column, over] = [-1, -1, -1, false]
  /** Which of the two lists is being changed. */
  let list = 0
  const used = new Set<number>()
  const { step, counts, frames } = recorder(['Triplets read'], (): Boards => {
    const toneA = (i: number) => (i === look ? 'look' as const : used.has(i) || over ? 'dim' as const : 'idle' as const)
    const toneB = (i: number) => (over ? 'done' as const : i === fresh ? 'move' as const : 'idle' as const)
    const a = tripletBoard('a', 'A', A, toneA)
    const b = tripletBoard('b', 'A turned over', B.slice(), toneB)
    const help = {
      id: 'h', title: 'for each column', rows: ['count', 'next'], cols: count.map((_, c) => String(c)),
      cells: [count, next].map((row, k) => row.map((v, c) => (v === null ? { text: '', open: true } : { text: String(v), tone: c === column && k === list ? 'look' as const : c === column - 1 && list === 1 && look < 0 ? 'focus' as const : 'dim' as const }))),
    }
    const full = fullBoard('fb', 'turned over', cols, rows, B, toneB)
    return { ways: [[[a, help], [b, full]], [[a], [help], [b]], [[a, b], [help]], [[a, help], [b]]] }
  })
  step(0, 'Turn the matrix over, so that rows become columns. If we knew beforehand where each triplet must go, one walk through the list would be enough. So count first.')
  A.forEach(([, c], i) => {
    look = i
    column = c
    count[c]++
    counts['Triplets read']++
    step(1, `Triplet ${i} is in column ${c}. Add 1 to the count of column ${c}. It is now ${count[c]}.`)
  })
  look = -1
  list = 1
  for (column = 0; column < cols; column++) {
    next[column] = column ? next[column - 1]! + count[column - 1] : 0
    step(column ? 4 : 2, column ? `Column ${column} starts after the ${plural(count[column - 1], 'triplet')} of column ${column - 1}: ${next[column - 1]} + ${count[column - 1]} = ${next[column]}.` : 'Column 0 becomes row 0, so its triplets come first. They start in place 0.')
  }
  A.forEach(([r, c, v], i) => {
    look = i
    column = c
    fresh = next[c]!
    B[fresh] = [c, r, v]
    next[c]!++
    used.add(i - 1)
    counts['Triplets read']++
    step(6, `Triplet ${i} is in column ${c}, and the next free place for it is ${fresh}. Write (${c}, ${r}, ${v}) there. The next one of column ${c} would go to place ${next[c]}.`)
  })
  ;[look, fresh, column, over] = [-1, -1, -1, true]
  step(7, `Finished, and already sorted by row. The list was read twice: 2 × ${A.length} = ${2 * A.length} triplets. The simple method reads it once for each column: ${cols} × ${A.length} = ${cols * A.length}.`)
  return frames
}

const topic: Topic<number[][], Boards> = {
  ...sparse,
  slug: 'sparse-matrix-transpose-fast',
  title: 'Sparse transpose: fast',
  legend: [['look', 'Being used'], ['focus', 'Column before'], ['move', 'Just written'], ['done', 'Result']],
  pseudo: [
    'fastTranspose(A)',
    '  for each triplet t, count[t.column] += 1',
    '  next[0] = 0',
    '  for c = 1 to columns - 1',
    '    next[c] = next[c - 1] + count[c - 1]',
    '  for each triplet t in A',
    '    put it at next[t.column], then add 1',
    '  return B',
  ],
  run,
  draw: drawBoards,
}
export default topic
