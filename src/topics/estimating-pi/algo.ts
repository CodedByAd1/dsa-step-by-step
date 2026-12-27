import type { Box, Shape, Topic } from '../../engine/types.ts'
import { drawRows, type Row, rowSize } from '../../engine/network.ts'
import { fromSeed, pickInt, readSeed, SEED } from '../../engine/random.ts'
import { nth, plural, recorder } from '../../engine/record.ts'

export interface Throws { darts: number; seed: number }
/** A place in a square with sides of length 1. */
type Dart = [x: number, y: number]
interface State { darts: Dart[]; fresh: number; rows: Row[]; circle: boolean }
const hits = ([x, y]: Dart) => x * x + y * y <= 1

function run({ darts: n, seed }: Throws) {
  const rnd = fromSeed(seed)
  const all = Array.from({ length: n }, (): Dart => [rnd(), rnd()])
  const stops = [...[1, 2, 3, 4].filter(k => k < n), ...[10, 20, 50, 100, 200].filter(k => k < n), n]
  const guesses: { k: number; pi: number }[] = []
  let count = 0
  let fresh = 0
  let circle = false
  const best = () => guesses.reduce((p, q) => (Math.abs(q.pi - Math.PI) < Math.abs(p.pi - Math.PI) ? q : p))
  let over = false
  const { step, counts, frames } = recorder(['Darts', 'Inside'], (): State => ({
    darts: all.slice(0, count), fresh, circle,
    rows: [{ name: 'darts: guess for pi', room: stops.filter(k => k > 4).length, chars: 9, items: guesses.map(({ k, pi }) => ({ id: String(k), text: `${k}: ${pi.toFixed(2)}`, tone: over && k === best().k ? 'done' : k === count ? 'look' : 'idle' })) }],
  }))
  step(0, 'How large is pi? Let us find out by throwing darts with closed eyes. They land anywhere in this square, and every place is equally likely.')
  circle = true
  step(1, 'Draw a quarter of a circle into the square. If the side has length 1, the square has area 1 and the quarter has area pi / 4, about 0.785.')
  for (const k of stops) {
    fresh = k - count
    for (; count < k; count++) if (hits(all[count])) counts.Inside++
    counts.Darts = k
    const inside = counts.Inside
    if (k <= 4) {
      const [x, y] = all[k - 1]
      const far = (x * x + y * y).toFixed(2)
      const hit = hits(all[k - 1])
      step(hit ? 4 : 3, `The ${nth(k)} dart lands at x = ${x.toFixed(2)}, y = ${y.toFixed(2)}. x² + y² = ${far} is ${hit ? 'not more than 1, so it is inside the circle' : 'more than 1, so it is outside'}.`)
      continue
    }
    const pi = (4 * inside) / k
    guesses.push({ k, pi })
    step(5, `Throw ${plural(fresh, 'more dart')}. Now ${inside} of ${k} are inside. That share is about pi / 4, so pi is about 4 × ${inside} / ${k} = ${pi.toFixed(3)}.`)
  }
  fresh = 0
  over = true
  const { pi } = guesses.at(-1)!
  const off = Math.abs(pi - Math.PI)
  step(5, `The guess is ${pi.toFixed(3)}, and pi is 3.142. It is ${off < 0.0005 ? 'exact in all shown digits' : `off by ${off.toFixed(3)}`}. More darts help only slowly: for one more correct digit, throw 100 times as many.`)
  return frames
}

function draw(s: State, box: Box): Shape[] {
  const wide = box.w > box.h * 1.3
  const low = wide ? 0 : Math.min(box.h * 0.32, rowSize(s.rows[0], box.w - 16).high + 4)
  const size = Math.min(box.h - low - 12, wide ? box.w * 0.5 : box.w - 12)
  const x0 = wide ? Math.max(6, box.w * 0.28 - size / 2) : (box.w - size) / 2
  const y0 = (box.h - low - size) / 2
  const clip = { x: x0, y: y0, w: size, h: size }
  const arc = Array.from({ length: 25 }, (_, i): [number, number] => [x0 + size * Math.cos((i * Math.PI) / 48), y0 + size - size * Math.sin((i * Math.PI) / 48)])
  const r = Math.max(2, Math.min(5, size / 55))
  // A dart at the edge is drawn a little further in, so that it is not cut off.
  const at = (v: number) => r + v * (size - 2 * r)
  const side = wide ? { x: x0 + size + 24, y: 0, w: box.w - x0 - size - 28, h: box.h } : { x: 0, y: box.h - low, w: box.w, h: low }
  const high = rowSize(s.rows[0], side.w - 16).high + 4
  return [
    { id: 'square', kind: 'box', x: x0 + size / 2, y: y0 + size / 2, w: size, h: size, r: 0, tone: 'soft', hollow: true },
    ...(s.circle ? [
      { id: 'quarter', kind: 'area' as const, x: 0, y: 0, corners: [[x0, y0 + size], ...arc] as [number, number][], tone: 'done' as const, alpha: 0.14 },
      { id: 'arc', kind: 'dot' as const, x: x0, y: y0 + size, r: size, tone: 'done' as const, hollow: true, width: 2.5, clip },
    ] : []),
    ...s.darts.map((d, i): Shape => ({ id: `d:${i}`, kind: 'dot', x: x0 + at(d[0]), y: y0 + size - at(d[1]), r: s.darts.length < 5 && i === s.darts.length - 1 ? r + 3 : r, tone: hits(d) ? 'done' : 'red' })),
    ...drawRows(s.rows, wide ? { ...side, y: (box.h - high) / 2, h: high } : side),
  ]
}

const topic: Topic<Throws, State> = {
  slug: 'estimating-pi',
  title: 'Estimating pi',
  input: { kind: 'text', min: 10, max: 500, phoneMax: 300 },
  text: {
    fields: ['Darts', 'Seed'],
    samples: [['200', '3'], ['300', '12'], ['50', '7'], ['500', '1'], ['10', '5']],
    read([many, luck], max) {
      const darts = /^\s*\d{1,4}\s*$/.test(many) ? Number(many) : 0
      if (darts < 10 || darts > max) return `Throw 10 to ${max} darts.`
      return readSeed(luck) ? { darts, seed: readSeed(luck) } : SEED
    },
    show: ({ darts, seed }) => [String(darts), String(seed)],
    make: darts => ({ darts, seed: pickInt(1, 999) }),
    size: ({ darts }) => darts,
  },
  start: { darts: 200, seed: 3 },
  legend: [['done', 'Inside the circle'], ['red', 'Outside'], ['look', 'Newest guess']],
  pseudo: [
    'estimatePi(n)',
    '  inside = 0',
    '  repeat n times',
    '    x, y = random numbers from 0 to 1',
    '    if x * x + y * y <= 1, inside += 1',
    '  return 4 * inside / n',
  ],
  tall: true,
  run,
  draw,
}
export default topic
