import type { Box, Shape, Tone, Topic } from '../../engine/types.ts'
import { drawGrid, type Grid } from '../../engine/network.ts'
import { parseNumbers } from '../../engine/parse.ts'
import { pickInt } from '../../engine/random.ts'
import { recorder } from '../../engine/record.ts'

interface State { grid: Grid; n: number; pieces: { size: number; price: number; tone: Tone }[] }

function run(price: number[]) {
  const n = price.length
  const worth = (i: number) => price[i - 1]
  const best: (number | null)[] = Array(n + 1).fill(null)
  const first: number[] = Array(n + 1).fill(0)
  let tones: Record<string, Tone> = {}
  let at: [number, number] | undefined
  let pieces: State['pieces'] = []
  const cuts = (j: number, tone: Tone): State['pieces'] => (j ? [{ size: first[j], price: worth(first[j]), tone }, ...cuts(j - first[j], tone)] : [])
  const { step, counts, frames } = recorder(['Cuts tried'], (): State => ({
    n, pieces,
    grid: {
      name: 'length in metres', rows: ['price', 'best', 'first'], cols: best.map((_, j) => String(j)), at, most: [50, 34],
      cells: [
        best.map((_, j) => ({ text: j ? String(worth(j)) : '', tone: j ? tones[`p${j}`] ?? 'dim' : 'sheet' })),
        best.map((v, j) => (v === null ? { text: '', open: true } : { text: String(v), tone: tones[j] ?? 'dim' })),
        best.map((v, j) => (!j ? { text: '', tone: 'sheet' } : v === null ? { text: '', open: true } : { text: String(first[j]), tone: tones[`f${j}`] ?? 'dim' })),
      ],
    },
  }))
  step(0, `A rod of ${n} m can be sold whole or cut into pieces. Each length has its own price. Which cuts bring the most money? We solve the short rods first.`)
  best[0] = 0
  step(1, 'A rod of 0 m is worth 0.')
  for (let j = 1; j <= n; j++) {
    at = [1, j]
    for (let i = 1; i <= j; i++) {
      const rest = best[j - i]!
      const total = worth(i) + rest
      const old = best[j]
      counts['Cuts tried']++
      const better = old === null || total > old
      if (better) {
        best[j] = total
        first[j] = i
      }
      tones = { [j]: 'look', [j - i]: 'focus', [`p${i}`]: 'move' }
      pieces = [{ size: i, price: worth(i), tone: 'move' }, ...cuts(j - i, 'focus')]
      step(better ? 6 : 5, `Rod of ${j} m. ${i === j ? `Sell it whole for ${worth(i)}.` : `First piece ${i} m for ${worth(i)}. The best for the other ${j - i} m is ${rest}. Together ${total}.`} ${old === null ? 'Write it down.' : better ? `Better than ${old}, so keep it.` : `Not better than ${old}.`}`)
    }
  }
  at = undefined
  tones = { [n]: 'done' }
  for (let j = n; j; j -= first[j]) tones[`f${j}`] = 'done'
  pieces = cuts(n, 'done')
  step(7, pieces.length === 1 ? `Do not cut at all. The whole rod of ${n} m sells for ${best[n]}, and no cut brings more.`
    : `Cut the rod into ${pieces.map(p => `${p.size} m`).join(' + ')}. That brings ${pieces.map(p => p.price).join(' + ')} = ${best[n]}. Uncut it would bring ${worth(n)}.`)
  return frames
}

function draw(s: State, box: Box): Shape[] {
  const high = 74
  const w = Math.min(44, (box.w - 24) / s.n)
  const left = (box.w - w * s.n) / 2
  const y = box.h - high / 2 + 2
  let from = 0
  return [
    ...drawGrid(s.grid, { x: 0, y: 0, w: box.w, h: box.h - high }),
    { id: 'rod', kind: 'box', x: box.w / 2, y, w: w * s.n, h: 32, r: 5, tone: 'line', hollow: true, width: 2 },
    ...s.pieces.flatMap((p, i): Shape[] => {
      const x = left + (from + p.size / 2) * w
      from += p.size
      return [
        { id: `r:${i}`, kind: 'box', x, y, w: p.size * w - 3, h: 28, r: 4, tone: p.tone, text: `${p.size} m`, size: Math.min(14, w * 0.42) },
        { id: `rp:${i}`, kind: 'text', x, y: y + 25, tone: 'ink', text: String(p.price), size: 13 },
      ]
    }),
    { id: 'rt', kind: 'text', x: box.w / 2, y: y - 25, tone: 'soft', text: 'the pieces, with their prices below', size: 12.5 },
  ]
}

const topic: Topic<number[], State> = {
  slug: 'rod-cutting',
  title: 'Rod cutting',
  input: { kind: 'text', min: 1, max: 14, phoneMax: 10 },
  text: {
    fields: ['Price of a piece of 1 m, 2 m, 3 m and so on'],
    samples: [['2 5 7 8'], ['3 5 8 9 10 17 17 20'], ['1 5 8 9 10'], ['5 9 12 14 15 16'], ['1 3 6 10 15 21'], ['1 5 8 9 10 17 17 20 24 30 31 33 38 40']],
    read: ([text], max) => parseNumbers(text, 1, max),
    show: p => [p.join(' ')],
    make(n) {
      let price = 0
      return Array.from({ length: n }, () => (price = Math.min(99, price + pickInt(1, 6))))
    },
    size: p => p.length,
  },
  start: [1, 5, 8, 9, 10, 17, 17, 20],
  legend: [['look', 'Rod being solved'], ['move', 'First piece'], ['focus', 'Best for the rest'], ['done', 'Answer']],
  pseudo: [
    'cutRod(price, n)',
    '  best[0] = 0',
    '  for length j = 1 to n',
    '    for first piece i = 1 to j',
    '      total = price[i] + best[j - i]',
    '      if total is not more, leave it',
    '      else best[j] = total, first[j] = i',
    '  follow the first pieces from n to 0',
  ],
  tall: true,
  run,
  draw,
}
export default topic
