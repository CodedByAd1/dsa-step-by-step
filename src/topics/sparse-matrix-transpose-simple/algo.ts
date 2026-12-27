import type { Topic } from '../../engine/types.ts'
import { type Boards, drawBoards } from '../../engine/boards.ts'
import { plural, recorder } from '../../engine/record.ts'
import { fullBoard, sparse, tripletBoard, type Triplet, tripletsOf } from '../../engine/sparse.ts'

function run(m: number[][]) {
  const A = tripletsOf(m)
  const [rows, cols] = [m.length, m[0].length]
  const B: Triplet[] = []
  let look = -1
  let fresh = -1
  let column = -1
  let over = false
  const { step, counts, frames } = recorder(['Triplets read'], (): Boards => {
    const toneA = (i: number, part = 1) => (i === look && (part === 1 || fresh >= 0) ? 'look' as const : A[i][1] < column || over ? 'dim' as const : 'idle' as const)
    const a = tripletBoard('a', 'A', A, toneA)
    const b = tripletBoard('b', 'A turned over', A.map((_, i) => B[i] ?? null), i => (over ? 'done' : i === fresh ? 'move' : 'idle'))
    const fullA = fullBoard('fa', 'A as a matrix', rows, cols, A, i => toneA(i))
    const fullB = fullBoard('fb', 'turned over', cols, rows, B, i => (over ? 'done' : i === fresh ? 'move' : 'idle'))
    return { ways: [[[a, fullA], [b, fullB]], [[a], [b]], [[a, b]]] }
  })
  step(0, 'Turn the matrix over, so that rows become columns. Only swapping row and column in each triplet is not enough, because the new list must be sorted by row again.')
  for (column = 0; column < cols; column++) {
    look = fresh = -1
    for (let i = 0; i < A.length; i++) {
      const [r, c, v] = A[i]
      look = i
      fresh = -1
      counts['Triplets read']++
      if (c !== column) {
        step(3, `${i ? '' : `Look for column ${column}, which becomes row ${column}. `}Triplet ${i} is in column ${c}, not in ${column}. Go on.`)
        continue
      }
      fresh = B.length
      B.push([c, r, v])
      step(4, `${i ? '' : `Look for column ${column}, which becomes row ${column}. `}Triplet ${i} is in column ${column}. Swap its row and column, and write (${c}, ${r}, ${v}) into place ${fresh}.`)
    }
  }
  look = fresh = -1
  over = true
  step(5, `Finished. For each of the ${plural(cols, 'column')}, all ${plural(A.length, 'triplet')} were read: ${cols} × ${A.length} = ${counts['Triplets read']}. The fast method reads them only twice.`)
  return frames
}

const topic: Topic<number[][], Boards> = {
  ...sparse,
  slug: 'sparse-matrix-transpose-simple',
  title: 'Sparse transpose: simple',
  legend: [['look', 'Being read'], ['move', 'Just written'], ['dim', 'Already used'], ['done', 'Result']],
  pseudo: [
    'transpose(A)',
    '  for each column c of the matrix',
    '    for each triplet t in A',
    '      if t.column is not c, go on',
    '      else add (c, t.row, t.value) to B',
    '  return B',
  ],
  run,
  draw: drawBoards,
}
export default topic
