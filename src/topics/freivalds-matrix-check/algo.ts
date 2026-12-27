import type { Tone, Topic } from '../../engine/types.ts'
import { blank, type Boards, drawBoards, parseMatrix, writeMatrix } from '../../engine/boards.ts'
import { board, type Matrix, times } from '../../engine/matrices.ts'
import { fromSeed, pickInt, readSeed, SEED } from '../../engine/random.ts'
import { nth, recorder } from '../../engine/record.ts'

export interface Claim { a: Matrix; b: Matrix; c: Matrix; seed: number }
const ROUNDS = 3

function run({ a, b, c, seed }: Claim) {
  const rnd = fromSeed(seed)
  const n = a.length
  const empty = blank(n, 1)
  let [r, br, abr, cr] = [empty, empty, empty, empty]
  let lit: Record<string, Tone> = {}
  let wrong: [number, number] | null = null
  const col = (id: string, title: string, m: (number | null)[][]) => board(id, title, m, i => (lit[`${id}${i}`] ?? lit[id]))
  const { step, counts, frames } = recorder(['Multiplications', 'Rounds'], (): Boards => ({ ways: [[
    [board('a', 'A', a, () => lit.a), '×', board('b', 'B', b, () => lit.b), '=', board('c', 'C ?', c, (i, k) => (wrong?.[0] === i && wrong[1] === k ? 'red' : lit.c))],
    [col('r', 'r', r), col('br', 'B × r', br), col('abr', 'A × (B r)', abr), col('cr', 'C × r', cr)],
  ]] }))
  step(0, `Somebody says that A × B is C. Is that true? Multiplying again takes ${n} × ${n} × ${n} = ${n ** 3} multiplications. For large matrices, Freivalds checks it with much less work.`)
  for (let round = 1; round <= ROUNDS; round++) {
    const pick = Array.from({ length: n }, () => [pickInt(0, 1, rnd)])
    ;[r, br, abr, cr] = [pick, empty, empty, empty]
    lit = { r: 'move' }
    counts.Rounds++
    const list = pick.flat().join(', ')
    step(2, `Round ${round}: toss a coin for each row. The random column r is ${list}.${pick.flat().some(Boolean) ? '' : ' Only zeros: this round will not find anything.'}`)
    br = times(b, pick)
    lit = { b: 'look', r: 'look', br: 'move' }
    counts.Multiplications += n * n
    step(3, `Multiply B by r. That is only a matrix with one column, so it takes ${n} × ${n} = ${n * n} multiplications. The result is ${br.flat().join(', ')}.`)
    abr = times(a, br as Matrix)
    lit = { a: 'look', br: 'look', abr: 'move' }
    counts.Multiplications += n * n
    step(4, `Multiply A by this column. The result is ${abr.flat().join(', ')}. If C is right, C × r must give the same.`)
    cr = times(c, pick)
    lit = { c: 'look', r: 'look', cr: 'move' }
    counts.Multiplications += n * n
    step(5, `Multiply C by r. The result is ${cr.flat().join(', ')}.`)
    const bad = cr.findIndex((v, i) => v[0] !== abr[i][0])
    lit = Object.fromEntries(cr.flatMap((v, i) => ['abr', 'cr'].map(k => [`${k}${i}`, v[0] === abr[i][0] ? 'done' : 'red'])))
    if (bad >= 0) {
      const right = times(a, b)
      const k = right[bad].findIndex((v, j) => v !== c[bad][j])
      wrong = [bad, k]
      step(6, `The ${nth(bad + 1)} numbers differ: ${abr[bad][0]} and ${cr[bad][0]}. So C is wrong, and that is certain. In this row, ${c[bad][k]} should be ${right[bad][k]}.`)
      return frames
    }
    step(6, `Both columns are the same. So round ${round} found no mistake.${round < ROUNDS ? ' A wrong C passes a round at most half of the time, so try again.' : ''}`)
  }
  const right = times(a, b)
  const row = right.findIndex((line, i) => line.some((v, j) => v !== c[i][j]))
  if (row >= 0) {
    const k = right[row].findIndex((v, j) => v !== c[row][j])
    wrong = [row, k]
    lit = {}
    step(7, `All ${ROUNDS} rounds passed, so the answer is “probably right”. But this time the check was fooled: ${c[row][k]} should be ${right[row][k]}. That happens at most once in ${2 ** ROUNDS} times. Try another seed.`)
    return frames
  }
  lit = { ...lit, c: 'done' }
  step(7, `All ${ROUNDS} rounds passed, so C is probably right. A wrong C would pass with a chance of at most 1 in ${2 ** ROUNDS}. With 20 rounds, it is less than 1 in a million.`)
  return frames
}

const digit = (m: Matrix, name: string) => (m.flat().some(v => v > 9) ? `Use numbers from 0 to 9 in ${name}, so that the results stay short.` : null)

const topic: Topic<Claim, Boards> = {
  slug: 'freivalds-matrix-check',
  title: 'Freivalds’ matrix check',
  input: { kind: 'text', min: 2, max: 3, phoneMax: 3 },
  text: {
    fields: ['Matrix A, with a / after each row', 'Matrix B', 'C: is it A × B?', 'Seed'],
    samples: [
      ['1 2 3 / 4 5 6 / 7 8 9', '1 0 2 / 0 1 1 / 2 1 0', '7 5 4 / 16 11 13 / 25 17 22', '3'],
      ['1 2 3 / 4 5 6 / 7 8 9', '1 0 2 / 0 1 1 / 2 1 0', '7 5 4 / 16 11 13 / 25 17 21', '3'],
      ['1 2 / 3 4', '5 6 / 7 8', '19 22 / 43 50', '8'],
      ['1 2 / 3 4', '5 6 / 7 8', '19 23 / 43 50', '2'],
    ],
    read([ta, tb, tc, luck], max) {
      const [a, b, c] = [parseMatrix(ta, { rows: max, cols: max }, 'A'), parseMatrix(tb, { rows: max, cols: max }, 'B'), parseMatrix(tc, { rows: max, cols: max }, 'C', 3)]
      if (typeof a === 'string') return a
      if (typeof b === 'string') return b
      if (typeof c === 'string') return c
      const n = a.length
      if (n < 2 || [a, b, c].some(m => m.length !== n || m[0].length !== n)) return `Use three square matrices of the same size, 2 × 2 or 3 × 3.`
      return digit(a, 'A') ?? digit(b, 'B') ?? (readSeed(luck) ? { a, b, c, seed: readSeed(luck) } : SEED)
    },
    show: ({ a, b, c, seed }) => [writeMatrix(a), writeMatrix(b), writeMatrix(c), String(seed)],
    size: ({ a }) => a.length,
  },
  start: { a: [[1, 2, 3], [4, 5, 6], [7, 8, 9]], b: [[1, 0, 2], [0, 1, 1], [2, 1, 0]], c: [[7, 5, 4], [16, 11, 13], [25, 17, 21]], seed: 3 },
  legend: [['look', 'Being multiplied'], ['move', 'New'], ['done', 'Fits'], ['red', 'Mistake']],
  pseudo: [
    'isProduct(A, B, C, rounds)',
    '  repeat for each round',
    '    r = a column of random 0s and 1s',
    '    x = B * r',
    '    x = A * x',
    '    y = C * r',
    '    if x != y, return "wrong"   // certain',
    '  return "probably right"',
  ],
  tall: true,
  run,
  draw: (s, box) => drawBoards(s, box),
}
export default topic
