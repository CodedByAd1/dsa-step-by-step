import { readSegs, scatter, type Seg, signed, TOP, touch, turn, writeSegs } from '../../engine/geometry.ts'
import { drawPlane, type P, type Plane, readPoints, spotAt } from '../../engine/plane.ts'
import { plural, recorder } from '../../engine/record.ts'
import { fromLeft, randomSegs } from '../../engine/sweep.ts'
import { letter } from '../../engine/table.ts'
import type { Tone, Topic } from '../../engine/types.ts'

interface MapInput { segs: Seg[]; point: P }
const yAt = ([a, b]: Seg, x: number) => a[1] + ((x - a[0]) / (b[0] - a[0])) * (b[1] - a[1])

/** Lines of a map may share a corner, but not cross or lie on each other. */
function problem(segs: Seg[]) {
  for (let i = 0; i < segs.length; i++) for (let j = 0; j < i; j++) {
    const [s, t] = [segs[i], segs[j]]
    if (!touch(s, t)) continue
    const same = (p: P, q: P) => p[0] === q[0] && p[1] === q[1]
    const d = [turn(...s, t[0]), turn(...s, t[1]), turn(...t, s[0]), turn(...t, s[1])]
    const crossing = !d.includes(0)
    // On one straight line, they may share an end only if they lead away from it in opposite directions.
    const flat = d.every(n => n === 0) && !s.some((p, k) => t.some((q, m) => same(p, q) && (s[1 - k][0] - p[0]) * (t[1 - m][0] - q[0]) + (s[1 - k][1] - p[1]) * (t[1 - m][1] - q[1]) < 0))
    if (crossing || flat) return `Lines ${letter(j)} and ${letter(i)} cross or lie on each other. On a map, they may only meet at an end.`
  }
  return null
}

function run({ segs: given, point }: MapInput) {
  const segs = fromLeft(given)
  const xs = [...new Set(segs.flatMap(s => [s[0][0], s[1][0]]))].sort((a, b) => a - b)
  const tones = new Map<number, Tone>()
  const marks = new Map<number, Tone>()
  let walls = false
  let strip: number | null = null
  let lines: number[] = []
  let region: P[] | null = null
  const { step, counts, frames } = recorder(['Comparisons'], (): Plane => ({
    top: TOP,
    spots: segs.map(([a, b], i) => ({ p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], name: letter(i), tone: tones.get(i) ?? 'idle' })),
    zones: strip === null ? [] : [{ id: 'strip', low: [xs[strip], 0], high: [xs[strip + 1], TOP], tone: 'look', alpha: 0.2 }],
    fields: region ? [{ id: 'region', corners: region, tone: 'done', alpha: 0.45 }] : [],
    cuts: [
      ...(walls ? xs.map((x, k) => ({ id: `w${k}`, from: [x, 0] as P, to: [x, TOP] as P, tone: marks.get(k) ?? 'line' as const, width: marks.get(k) ? 3 : 1.5, dash: !marks.get(k) })) : []),
      ...segs.map(([from, to], i) => ({ id: letter(i), from, to, tone: tones.get(i) ?? 'soft' as const, width: 4 })),
    ],
    marks: [{ id: 'point', at: point, tone: 'move' }],
    rows: [
      { name: 'x of the strip borders', room: xs.length, chars: 2, items: walls ? xs.map((x, k) => ({ id: `w${k}`, text: String(x), tone: marks.get(k) ?? 'idle' })) : [] },
      { name: 'lines in this strip, from bottom to top', room: segs.length, items: lines.map(i => ({ id: `s${i}`, text: letter(i), tone: tones.get(i) ?? 'idle' })) },
    ],
  }))
  const px = point[0]
  step(0, `This map has ${plural(segs.length, 'line')}. In which region is the cross? A map app has to answer this very often, so it is worth preparing the map.`)
  walls = true
  step(1, `Prepare: draw an upright line through every end. That cuts the map into ${plural(xs.length - 1, 'strip')}.`)
  step(2, 'In a strip, no line begins, ends or crosses another one. So the lines always lie in the same order from bottom to top. Sort them once.')
  let [lo, hi] = [0, xs.length - 1]
  if (px < xs[0] || px > xs[hi]) {
    counts.Comparisons += px < xs[0] ? 1 : 2
    marks.set(px < xs[0] ? 0 : hi, 'done')
    step(4, `The cross is at x = ${px}. All lines lie between ${xs[0]} and ${xs[hi]}, so the cross is outside of the map.`)
    return frames
  }
  while (hi - lo > 1) {
    const mid = Math.floor((lo + hi) / 2)
    counts.Comparisons++
    marks.set(mid, 'look')
    const right = px >= xs[mid]
    step(4, `The cross is at x = ${px}. The middle border is at ${xs[mid]}, so go ${right ? 'right' : 'left'}.`)
    marks.set(mid, 'focus')
    if (right) lo = mid
    else hi = mid
    xs.forEach((_, k) => { if (k < lo || k > hi) marks.set(k, 'dim') })
  }
  strip = lo
  marks.clear()
  marks.set(lo, 'done').set(hi, 'done')
  const [left, right] = [xs[lo], xs[hi]]
  lines = segs.map((_, i) => i).filter(i => segs[i][0][0] <= left && segs[i][1][0] >= right).sort((a, b) => yAt(segs[a], (left + right) / 2) - yAt(segs[b], (left + right) / 2))
  step(5, `The cross is in the strip from ${left} to ${right}. ${lines.length ? `Its lines are already sorted: ${lines.map(letter).join(', ')}.` : 'There are no lines in it.'}`)
  let [a, b] = [0, lines.length]
  while (a < b) {
    const mid = Math.floor((a + b) / 2)
    const i = lines[mid]
    counts.Comparisons++
    const n = turn(...segs[i], point)
    tones.set(i, 'look')
    if (!n) {
      tones.set(i, 'done')
      step(6, `Compare with the middle line, ${letter(i)}. The turn is 0: the cross lies exactly on ${letter(i)}.`)
      return frames
    }
    step(6, `Compare with the middle line, ${letter(i)}. The turn is ${signed(n)}, so the cross lies ${n > 0 ? 'above' : 'below'} it.`)
    if (n > 0) a = mid + 1
    else b = mid
    lines.forEach((l, k) => tones.set(l, k < a || k >= b ? 'focus' : 'idle'))
  }
  const [under, over] = [lines[a - 1], lines[a]]
  tones.clear()
  for (const i of [under, over]) if (i !== undefined) tones.set(i, 'done')
  const edge = (i: number | undefined, y: number): P[] => (i === undefined ? [[left, y], [right, y]] : [[left, yAt(segs[i], left)], [right, yAt(segs[i], right)]])
  region = [...edge(under, 0), ...edge(over, TOP).reverse()]
  const where = under !== undefined && over !== undefined ? `between ${letter(under)} below and ${letter(over)} above` : under !== undefined ? `above all lines of the strip, next to ${letter(under)}` : over !== undefined ? `below all lines of the strip, next to ${letter(over)}` : 'in an empty strip, outside of the map'
  step(7, `Found: the cross lies ${where}. ${plural(counts.Comparisons, 'comparison')} ${counts.Comparisons === 1 ? 'was' : 'were'} enough.`)
  return frames
}

const topic: Topic<MapInput, Plane> = {
  slug: 'point-location',
  title: 'Point location',
  input: { kind: 'text', min: 2, max: 12, phoneMax: 9 },
  text: {
    fields: ['Lines of the map: x1 y1 x2 y2 / next', 'Point: x y'],
    samples: [
      ['8 30 34 52 / 34 52 78 54 / 78 54 94 28 / 94 28 62 6 / 62 6 24 8 / 24 8 8 30 / 24 8 46 30 / 46 30 34 52 / 46 30 94 28', '64 40'],
      ['10 10 90 14 / 10 25 90 22 / 10 34 90 40 / 10 52 90 50', '40 30'], ['10 10 90 10 / 90 10 50 55 / 50 55 10 10', '50 25'],
      ['5 5 95 5 / 95 5 95 55 / 95 55 5 55 / 5 55 5 5 / 5 30 50 30 / 50 5 50 30 / 50 30 70 55 / 50 30 95 20', '80 14'], ['10 20 50 40 / 50 40 90 20', '4 30'],
    ],
    read([text, at], max) {
      const segs = readSegs(text, 2, max)
      if (typeof segs === 'string') return segs
      const wrong = problem(segs)
      if (wrong) return wrong
      const point = readPoints(at, 1, 1, () => 'P', TOP)
      return typeof point === 'string' ? `The point needs two numbers: first 0 to 100, then 0 to ${TOP}, such as 40 30.` : { segs, point: point[0] }
    },
    show: ({ segs, point }) => [writeSegs(segs), point.join(' ')],
    make(n) {
      const segs: Seg[] = []
      while (segs.length < n) {
        const next = randomSegs(1)[0]
        if (!segs.some(s => touch(s, next))) segs.push(next)
      }
      return { segs, point: scatter(1)[0] }
    },
    size: ({ segs }) => segs.length,
  },
  start: { segs: [[[8, 30], [34, 52]], [[34, 52], [78, 54]], [[78, 54], [94, 28]], [[94, 28], [62, 6]], [[62, 6], [24, 8]], [[24, 8], [8, 30]], [[24, 8], [46, 30]], [[46, 30], [34, 52]], [[46, 30], [94, 28]]], point: [64, 40] },
  legend: [['move', 'The point'], ['look', 'Being compared'], ['focus', 'Compared'], ['done', 'Next to the point']],
  pseudo: [
    'prepare(lines)',
    '  borders = x of all ends, sorted',
    '  sort the lines in each strip by height',
    'locate(P)',
    '  binary search in borders for P.x',
    '  this gives the strip of P',
    '  binary search in its lines: P above it?',
    '  return the lines below and above P',
  ],
  tall: true,
  run,
  draw: drawPlane,
  tap(input, s, box, x, y) {
    const at = spotAt(s, box, x, y)
    return at && { ...input, point: at }
  },
  tapHint: 'Tap to move the point.',
}
export default topic
