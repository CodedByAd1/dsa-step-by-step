import type { Tone, Topic } from '../../engine/types.ts'
import { parseNumbers } from '../../engine/parse.ts'
import { pickInt } from '../../engine/random.ts'
import { recorder } from '../../engine/record.ts'
import { drawSheet, letter, type Sheet, span } from '../../engine/table.ts'

function run(p: number[]) {
  const n = p.length - 1
  const T: number[][] = Array.from({ length: n }, () => Array(n).fill(Infinity))
  const cut: number[][] = Array.from({ length: n }, () => Array(n).fill(-1))
  let tones: Record<string, Tone> = {}
  let at: [number, number] | undefined
  let trying = ''
  let order = ''
  const run = (i: number, j: number) => Array.from({ length: j - i + 1 }, (_, k) => letter(i + k)).join('')
  const written = (i: number, j: number): string => (i === j ? letter(i) : `(${written(i, cut[i][j])}${written(cut[i][j] + 1, j)})`)
  const { step, counts, frames } = recorder(['Splits tried'], (): Sheet => ({
    grid: {
      name: 'fewest multiplications from row to column', at, most: [84, 36],
      rows: Array.from({ length: n }, (_, i) => `${letter(i)} ${p[i]}×${p[i + 1]}`), cols: Array.from({ length: n }, (_, i) => letter(i)),
      cells: T.map((row, i) => row.map((v, j) => (j < i ? { text: '', tone: 'sheet' } : v === Infinity ? { text: '', open: true } : { text: String(v), tone: tones[`${i},${j}`] ?? 'dim', mark: cut[i][j] < 0 ? undefined : letter(cut[i][j]) }))),
    },
    rows: [
      { name: 'Split being tried', items: trying ? [{ id: 'try', text: trying, tone: 'focus' }] : [], room: 1, chars: n + 5 },
      { name: 'Cheapest order', items: order ? [{ id: 'order', text: order, tone: 'done' }] : [], room: 1, chars: 3 * n - 2 },
    ],
  }))
  step(0, `Multiply ${n} matrices, ${span(0, n - 1)}. The brackets may go anywhere, and the answer stays the same. But the amount of work can be very different.`)
  for (let i = 0; i < n; i++) T[i][i] = 0
  step(1, 'A single matrix needs no multiplication, so the diagonal is 0. In the other cells, a small letter shows after which matrix to split, if there is room for it.')
  for (let length = 2; length <= n; length++) {
    for (let i = 0; i + length <= n; i++) {
      const j = i + length - 1
      at = [i, j]
      for (let k = i; k < j; k++) {
        const last = p[i] * p[k + 1] * p[j + 1]
        const cost = T[i][k] + T[k + 1][j] + last
        counts['Splits tried']++
        const old = T[i][j]
        if (cost < old) {
          T[i][j] = cost
          cut[i][j] = k
        }
        trying = `(${run(i, k)})(${run(k + 1, j)})`
        tones = { [`${i},${j}`]: cost < old ? 'move' : 'look', [`${i},${k}`]: 'focus', [`${k + 1},${j}`]: 'focus' }
        step(cost < old ? 6 : 5, `Last, multiply ${span(i, k)} (${p[i]}×${p[k + 1]}) by ${span(k + 1, j)} (${p[k + 1]}×${p[j + 1]}). Work: ${T[i][k]} + ${T[k + 1][j]} + ${p[i]} × ${p[k + 1]} × ${p[j + 1]} = ${cost}. ${old === Infinity ? 'Write it down.' : cost < old ? `Better than ${old}, so keep it.` : `Not better than ${old}.`}`)
      }
    }
  }
  tones = { [`0,${n - 1}`]: 'done' }
  at = undefined
  trying = ''
  order = written(0, n - 1)
  let plain = 0
  for (let k = 1; k < n; k++) plain += p[0] * p[k] * p[k + 1]
  step(7, `The best order is ${order}, with ${T[0][n - 1]} multiplications. ${n < 3 ? 'With two matrices there is only one order.' : plain > T[0][n - 1] ? `Going simply from left to right needs ${plain}.` : 'Here, going simply from left to right is just as good.'}`)
  return frames
}

const topic: Topic<number[], Sheet> = {
  slug: 'matrix-chain-multiplication',
  title: 'Matrix chain multiplication',
  input: { kind: 'text', min: 3, max: 8, phoneMax: 6 },
  text: {
    fields: ['Sizes: 10 30 5 means A is 10×30 and B is 30×5'],
    samples: [['10 30 5 60'], ['5 10 3 12 5 50'], ['40 20 30 10 30'], ['2 3 4 5 6'], ['30 35 15 5 10 20 25'], ['3 7 2 9 4 8 5 6']],
    read: ([text], max) => parseNumbers(text, 3, max),
    show: p => [p.join(' ')],
    make: n => Array.from({ length: n }, () => pickInt(1, 12) * 5),
    size: p => p.length,
  },
  start: [40, 20, 30, 10, 30],
  legend: [['look', 'Being worked out'], ['focus', 'Its two halves'], ['move', 'New best'], ['done', 'Answer']],
  pseudo: [
    'matrixChain(size)',
    '  T[i][i] = 0',
    '  for length = 2 to n',
    '    for each run i to j of this length',
    '      for each split after k',
    '        cost = left + right + last step',
    '        if cost < T[i][j], keep it and k',
    '  read the kept splits back from T[1][n]',
  ],
  tall: true,
  run,
  draw: drawSheet,
}
export default topic
