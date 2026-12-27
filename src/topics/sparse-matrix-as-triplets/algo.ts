import type { Topic } from '../../engine/types.ts'
import { type Boards, cellsOf, drawBoards } from '../../engine/boards.ts'
import { plural, recorder } from '../../engine/record.ts'
import { sparse, tripletBoard, type Triplet, tripletsOf } from '../../engine/sparse.ts'

function run(m: number[][]) {
  const [rows, cols, total] = [m.length, m[0].length, tripletsOf(m).length]
  const list: Triplet[] = []
  let at: [number, number] | null = null
  let over = false
  const { step, counts, frames } = recorder(['Cells read', 'Numbers stored'], (): Boards => {
    const full = { id: 'm', title: 'the whole matrix', rows: m.map((_, r) => String(r)), cols: m[0].map((_, c) => String(c)), cells: cellsOf(m, (r, c) => (at?.[0] === r && at[1] === c ? 'look' : m[r][c] && list.some(t => t[0] === r && t[1] === c) ? 'done' : m[r][c] ? 'idle' : 'dim')) }
    const short = tripletBoard('t', 'triplets', Array.from({ length: total }, (_, i) => list[i] ?? null), i => (over ? 'done' : at && i === list.length - 1 && list[i][0] === at[0] && list[i][1] === at[1] ? 'look' : 'idle'))
    return { ways: [[[full, short]], [[full], [short]]] }
  })
  step(0, `This matrix has ${rows * cols} cells, but only ${total} of them ${total === 1 ? 'is' : 'are'} not 0. Storing all the zeros wastes space.`)
  counts['Numbers stored'] = 3
  step(1, `First note the size: ${plural(rows, 'row')}, ${plural(cols, 'column')} and ${plural(total, 'value')}. Without this, nobody could tell how large the matrix was.`)
  m.forEach((row, r) => row.forEach((v, c) => {
    at = [r, c]
    counts['Cells read']++
    if (!v) return step(4, `Row ${r}, column ${c} holds 0. Skip it.`)
    list.push([r, c, v])
    counts['Numbers stored'] += 3
    step(5, `Row ${r}, column ${c} holds ${v}. Store three numbers: its row ${r}, its column ${c} and its value ${v}.`)
  }))
  at = null
  over = true
  const [small, large] = [3 * total + 3, rows * cols]
  step(6, `Done. The triplets need ${small} numbers, the whole matrix ${large}. ${small < large ? `That saves ${large - small}.` : 'That is no gain here.'} But 5000 values in 1000 × 1000 cells need 15,003 instead of 1,000,000.`)
  return frames
}

const topic: Topic<number[][], Boards> = {
  ...sparse,
  slug: 'sparse-matrix-as-triplets',
  title: 'Sparse matrix as triplets',
  legend: [['look', 'Being read'], ['done', 'Stored'], ['idle', 'Not 0'], ['dim', 'Zero']],
  pseudo: [
    'toTriplets(matrix)',
    '  note rows, columns and count',
    '  for each row r',
    '    for each column c',
    '      if matrix[r][c] = 0, skip it',
    '      else store (r, c, matrix[r][c])',
    '  return the triplets',
  ],
  run,
  draw: drawBoards,
}
export default topic
