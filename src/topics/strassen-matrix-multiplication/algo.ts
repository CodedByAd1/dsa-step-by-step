import type { Topic } from '../../engine/types.ts'
import { blank, type Boards, drawBoards, type Line } from '../../engine/boards.ts'
import { add, board, FOUR, type Matrix, matrixInput, quarter, squareText, times, type Two } from '../../engine/matrices.ts'
import { recorder } from '../../engine/record.ts'

/** A quarter, by row and column, and whether it is added or taken away. */
type Term = [row: number, col: number, sign: 1 | -1]
const PRODUCTS: { a: Term[]; b: Term[] }[] = [
  { a: [[0, 0, 1], [1, 1, 1]], b: [[0, 0, 1], [1, 1, 1]] },
  { a: [[1, 0, 1], [1, 1, 1]], b: [[0, 0, 1]] },
  { a: [[0, 0, 1]], b: [[0, 1, 1], [1, 1, -1]] },
  { a: [[1, 1, 1]], b: [[1, 0, 1], [0, 0, -1]] },
  { a: [[0, 0, 1], [0, 1, 1]], b: [[1, 1, 1]] },
  { a: [[1, 0, 1], [0, 0, -1]], b: [[0, 0, 1], [0, 1, 1]] },
  { a: [[0, 1, 1], [1, 1, -1]], b: [[1, 0, 1], [1, 1, 1]] },
]
/** Which products make each quarter of C, and with which sign. */
const SUMS: [number, 1 | -1][][] = [[[0, 1], [3, 1], [4, -1], [6, 1]], [[2, 1], [4, 1]], [[1, 1], [3, 1]], [[0, 1], [1, -1], [2, 1], [5, 1]]]

const join = (parts: { text: string; sign: number }[]) => parts.map((p, i) => (i ? (p.sign > 0 ? ' + ' : ' − ') : '') + p.text).join('')
const written = (letter: string, terms: Term[]) => join(terms.map(([r, c, sign]) => ({ text: `${letter}${r + 1}${c + 1}`, sign })))
const total = (list: { m: Matrix; sign: number }[]) => list.slice(1).reduce((sum, t) => add(sum, t.m, t.sign), list[0].m)

function run({ a, b }: Two) {
  const n = a.length
  const half = n / 2
  const c = blank(n, n)
  const made: Matrix[] = []
  let now: { k: number; left: Matrix; right: Matrix } | null = null
  let goal = -1
  let over = false
  const { step, counts, frames } = recorder(['Multiplications', 'Additions'], (): Boards => {
    const used = (terms: Term[] | undefined) => (r: number, k: number) => {
      const t = terms?.find(t => t[0] === Math.floor(r / half) && t[1] === Math.floor(k / half))
      return t ? (t[2] > 0 ? 'focus' as const : 'move' as const) : undefined
    }
    const top: Line = [
      board('a', 'A', a, used(now ? PRODUCTS[now.k].a : undefined)), '×', board('b', 'B', b, used(now ? PRODUCTS[now.k].b : undefined)), '=',
      board('c', 'C', c, (r, k) => (over ? 'done' : goal === Math.floor(r / half) * 2 + Math.floor(k / half) ? 'look' : undefined)),
    ]
    const work: Line[] = now ? [[board('l', written('A', PRODUCTS[now.k].a), now.left), '×', board('r', written('B', PRODUCTS[now.k].b), now.right), '=', board('p', `M${now.k + 1}`, made[now.k] ?? blank(half, half), () => 'look')]] : []
    const parts = PRODUCTS.map((_, k) => board(`m${k}`, `M${k + 1}`, made[k] ?? blank(half, half), () => {
      const sign = SUMS[goal]?.find(s => s[0] === k)?.[1]
      return sign ? (sign > 0 ? 'focus' : 'move') : now?.k === k ? 'look' : undefined
    }))
    return { ways: [[top, ...work, parts], [top, ...work, parts.slice(0, 4), parts.slice(4)], [top, ...(now ? work : [parts])], [now ? work[0] : top]] }
  })
  const smaller = half === 1 ? 1 : 7
  step(0, `Multiply two ${n} × ${n} matrices with fewer multiplications. Cutting them into quarters normally needs eight products. Strassen needs only seven.`)
  step(2, `Cut A, B and C into quarters. ${half === 1 ? 'Here each quarter is a single number.' : `Each quarter is a ${half} × ${half} matrix.`} The seven products are called M1 to M7.`)
  PRODUCTS.forEach(({ a: ta, b: tb }, k) => {
    const side = (m: Matrix, terms: Term[]) => total(terms.map(([r, q, sign]) => ({ m: quarter(m, r, q), sign })))
    now = { k, left: side(a, ta), right: side(b, tb) }
    counts.Additions += (ta.length + tb.length - 2) * half ** 2
    const [left, right] = [written('A', ta), written('B', tb)]
    step(3 + k, `For M${k + 1}, first get ${ta.length > 1 ? left : `${left} as it is`} and ${tb.length > 1 ? right : `${right} as it is`}. Adding and subtracting is cheap.`)
    made.push(times(now.left, now.right))
    counts.Multiplications += smaller
    counts.Additions += half === 1 ? 0 : 18
    step(3 + k, `Now multiply them. This is M${k + 1}. ${half === 1 ? 'It took one multiplication.' : 'The same trick is used again inside, so it took 7 multiplications and not 8.'}`)
  })
  now = null
  SUMS.forEach((terms, q) => {
    goal = q
    const sum = total(terms.map(([k, sign]) => ({ m: made[k], sign })))
    const [r0, c0] = [Math.floor(q / 2) * half, (q % 2) * half]
    sum.forEach((row, r) => row.forEach((v, k) => { c[r0 + r][c0 + k] = v }))
    counts.Additions += (terms.length - 1) * half ** 2
    step(10 + Math.floor(q / 2), `C${Math.floor(q / 2) + 1}${(q % 2) + 1} = ${join(terms.map(([k, sign]) => ({ text: `M${k + 1}`, sign })))}. No new multiplication is needed.`)
  })
  goal = -1
  over = true
  step(12, `Finished with ${counts.Multiplications} multiplications. The standard method needs ${n ** 3}. Strassen needs more additions, ${counts.Additions} against ${n * n * (n - 1)}, so it only pays for large matrices.`)
  return frames
}

const topic: Topic<Two, Boards> = {
  slug: 'strassen-matrix-multiplication',
  title: 'Strassen',
  input: { ...matrixInput, min: 2 },
  text: squareText,
  start: FOUR,
  legend: [['focus', 'Added'], ['move', 'Taken away'], ['look', 'Being worked out'], ['done', 'Answer']],
  pseudo: [
    'strassen(A, B)',
    '  if they are single numbers, return A * B',
    '  cut A, B and C into quarters',
    '  M1 = (A11 + A22) * (B11 + B22)',
    '  M2 = (A21 + A22) * B11',
    '  M3 = A11 * (B12 - B22)',
    '  M4 = A22 * (B21 - B11)',
    '  M5 = (A11 + A12) * B22',
    '  M6 = (A21 - A11) * (B11 + B12)',
    '  M7 = (A12 - A22) * (B21 + B22)',
    '  C11 = M1 + M4 - M5 + M7, C12 = M3 + M5',
    '  C21 = M2 + M4, C22 = M1 - M2 + M3 + M6',
    '  return C',
  ],
  tall: true,
  run,
  draw: drawBoards,
}
export default topic
