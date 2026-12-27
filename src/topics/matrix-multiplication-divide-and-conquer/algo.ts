import type { Tone, Topic } from '../../engine/types.ts'
import { blank, type Boards, drawBoards, type Line } from '../../engine/boards.ts'
import { add, board, FOUR, type Matrix, matrixInput, quarter, squareText, times, type Two } from '../../engine/matrices.ts'
import { recorder } from '../../engine/record.ts'

const name = (letter: string, q: [number, number]) => `${letter}${q[0] + 1}${q[1] + 1}`

function run({ a, b }: Two) {
  const n = a.length
  const half = n / 2
  const c = blank(n, n)
  let cut = false
  /** The two products of the quarter of C that is being worked out. */
  let now: { q: [number, number]; done: number } | null = null
  let over = false
  const { step, counts, frames } = recorder(['Multiplications', 'Additions'], (): Boards => {
    const inQuarter = (r: number, k: number, q: [number, number]) => Math.floor(r / half) === q[0] && Math.floor(k / half) === q[1]
    const checks = (r: number, k: number): Tone => ((Math.floor(r / half) + Math.floor(k / half)) % 2 ? 'dim' : 'idle')
    const part = now && now.done < 3 ? Math.max(0, now.done - 1) : -1
    const top: Line = [
      board('a', 'A', a, (r, k) => (now && part >= 0 && inQuarter(r, k, [now.q[0], part]) ? 'focus' : cut ? checks(r, k) : 'idle')), '×',
      board('b', 'B', b, (r, k) => (now && part >= 0 && inQuarter(r, k, [part, now.q[1]]) ? 'move' : cut ? checks(r, k) : 'idle')), '=',
      board('c', 'C', c, (r, k) => (over ? 'done' : now && inQuarter(r, k, now.q) ? 'look' : undefined)),
    ]
    if (!now) return { ways: [[top]] }
    const [i, j] = now.q
    const [one, two] = [0, 1].map(k => ({ x: quarter(a, i, k), y: quarter(b, k, j) }))
    const known = (k: number, m: Matrix) => (now!.done > k ? m : blank(half, half))
    const used = (k: number) => (now!.done === k + 1 ? 'look' as const : undefined)
    const factors: Line = [
      board('x1', name('A', [i, 0]), one.x, () => (part === 0 ? 'focus' : undefined)), '×', board('y1', name('B', [0, j]), one.y, () => (part === 0 ? 'move' : undefined)), '=', board('p1', 'first', known(0, times(one.x, one.y)), () => used(0)),
      board('x2', name('A', [i, 1]), two.x, () => (part === 1 ? 'focus' : undefined)), '×', board('y2', name('B', [1, j]), two.y, () => (part === 1 ? 'move' : undefined)), '=', board('p2', 'second', known(1, times(two.x, two.y)), () => used(1)),
    ]
    return { ways: [[top, factors], [top, factors.slice(0, 5), factors.slice(5)], [top]] }
  })
  step(0, `Multiply two ${n} × ${n} matrices by cutting the problem into smaller ones of the same kind.`)
  cut = true
  step(2, `Cut A, B and C into four quarters. ${half === 1 ? 'Here each quarter is a single number.' : `Each quarter is a ${half} × ${half} matrix.`} A12 means the quarter in row 1 and column 2.`)
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    now = { q: [i, j], done: 0 }
    for (let k = 0; k < 2; k++) {
      now = { q: [i, j], done: k + 1 }
      counts.Multiplications += half ** 3
      counts.Additions += half ** 2 * (half - 1)
      step(3 + i * 2 + j, `${name('C', [i, j])} needs two products. ${k ? 'The second' : 'The first'} is ${name('A', [i, k])} × ${name('B', [k, j])}. ${half === 1 ? `That is ${a[i][k]} × ${b[k][j]} = ${a[i][k] * b[k][j]}.` : 'It is worked out in the same way, by cutting it into single numbers: 8 multiplications.'}`)
    }
    const sum = add(times(quarter(a, i, 0), quarter(b, 0, j)), times(quarter(a, i, 1), quarter(b, 1, j)))
    sum.forEach((row, r) => row.forEach((v, k) => { c[i * half + r][j * half + k] = v }))
    counts.Additions += half ** 2
    now = { q: [i, j], done: 3 }
    step(3 + i * 2 + j, `Add the two products, ${half === 1 ? '' : 'cell by cell, '}and write the sum into ${name('C', [i, j])}.`)
  }
  now = null
  over = true
  step(7, `Finished with ${counts.Multiplications} multiplications. That is exactly as many as the standard method, because eight half-size products are needed. Strassen found a way with only seven.`)
  return frames
}

const topic: Topic<Two, Boards> = {
  slug: 'matrix-multiplication-divide-and-conquer',
  title: 'Divide and conquer',
  input: { ...matrixInput, min: 2 },
  text: squareText,
  start: FOUR,
  legend: [['focus', 'Quarter of A'], ['move', 'Quarter of B'], ['look', 'Being worked out'], ['done', 'Answer']],
  pseudo: [
    'multiply(A, B)',
    '  if they are single numbers, return A * B',
    '  cut A, B and C into quarters',
    '  C11 = A11 * B11 + A12 * B21',
    '  C12 = A11 * B12 + A12 * B22',
    '  C21 = A21 * B11 + A22 * B21',
    '  C22 = A21 * B12 + A22 * B22',
    '  return C',
  ],
  tall: true,
  run,
  draw: drawBoards,
}
export default topic
