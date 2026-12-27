import type { Topic } from '../../engine/types.ts'
import { blank, type Boards, drawBoards } from '../../engine/boards.ts'
import { board, matrixInput, type Two, twoText } from '../../engine/matrices.ts'
import { plural, recorder } from '../../engine/record.ts'

function run({ a, b }: Two) {
  const [m, n, p] = [a.length, b.length, b[0].length]
  const c = blank(m, p)
  let at: [number, number] | null = null
  let over = false
  const { step, counts, frames } = recorder(['Multiplications', 'Additions'], (): Boards => ({
    ways: [[[
      board('a', `A, ${m} × ${n}`, a, r => (at?.[0] === r ? 'focus' : undefined)), '×',
      board('b', `B, ${n} × ${p}`, b, (_, k) => (at?.[1] === k ? 'move' : undefined)), '=',
      board('c', `C, ${m} × ${p}`, c, (r, k) => (over ? 'done' : at?.[0] === r && at[1] === k ? 'look' : undefined)),
    ]]],
  }))
  step(0, `Multiply A by B. A has ${plural(n, 'column')} and B has ${plural(n, 'row')}, so they fit together. The answer has ${plural(m, 'row')} and ${plural(p, 'column')}.`)
  for (let i = 0; i < m; i++) for (let j = 0; j < p; j++) {
    at = [i, j]
    const parts = a[i].map((v, k) => `${v} × ${b[k][j]}`)
    c[i][j] = a[i].reduce((sum, v, k) => sum + v * b[k][j], 0)
    counts.Multiplications += n
    counts.Additions += n - 1
    step(4, `Row ${i + 1} of A with column ${j + 1} of B: ${parts.join(' + ')} = ${c[i][j]}.${i + j ? '' : ' Multiply the pairs and add them up.'}`)
  }
  at = null
  over = true
  step(5, `Finished. Each of the ${plural(m * p, 'cell')} needed ${plural(n, 'multiplication')}: ${m} × ${p} × ${n} = ${counts.Multiplications}.`)
  return frames
}

const topic: Topic<Two, Boards> = {
  slug: 'matrix-multiplication-standard',
  title: 'Standard multiplication',
  input: matrixInput,
  text: { ...twoText, samples: [['1 2 / 3 4', '5 6 / 7 8'], ['2 0 1 / 1 3 2 / 0 1 4', '1 2 0 / 0 1 1 / 3 0 2'], ['1 2 3', '4 / 5 / 6'], ['4 / 5 / 6', '1 2 3'], ['1 2 3 4 / 5 6 7 8 / 9 8 7 6 / 5 4 3 2', '1 0 2 0 / 0 1 0 2 / 3 0 1 0 / 0 3 0 1']] },
  start: { a: [[1, 2, 3], [4, 5, 6]], b: [[7, 1], [2, 0], [3, 5]] },
  legend: [['focus', 'Row of A'], ['move', 'Column of B'], ['look', 'Cell being worked out'], ['done', 'Answer']],
  pseudo: [
    'multiply(A, B)',
    '  for each row i of A',
    '    for each column j of B',
    '      C[i][j] = 0',
    '      for each k, add A[i][k] * B[k][j]',
    '  return C',
  ],
  tall: true,
  run,
  draw: drawBoards,
}
export default topic
