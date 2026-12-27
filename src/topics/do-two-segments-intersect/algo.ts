import { onSeg, readSegs, scatter, type Seg, shared, signed, TOP, touch, turn } from '../../engine/geometry.ts'
import { type Cut, drawPlane, type P, type Plane, spotAt } from '../../engine/plane.ts'
import { recorder } from '../../engine/record.ts'
import type { Tone, Topic } from '../../engine/types.ts'

function run(segs: Seg[]) {
  const points = segs.flat()
  const tones: Tone[] = ['idle', 'idle', 'idle', 'idle']
  const lines: Tone[] = ['focus', 'move']
  let endless: number | null = null
  let cross: P | null = null
  const found: string[] = []
  const { step, counts, frames } = recorder(['Turns calculated'], (): Plane => {
    const cuts: Cut[] = segs.map(([from, to], i) => ({ id: String(i), from, to, tone: lines[i], width: 4 }))
    if (endless !== null) {
      const [a, b] = segs[endless]
      const far = 150 / Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))
      const on = (k: number): P => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]
      cuts.unshift({ id: 'endless', from: on(-far), to: on(far), tone: lines[endless], dash: true })
    }
    return {
      top: TOP, cuts, spots: points.map((p, i) => ({ p, name: 'ABCD'[i], tone: tones[i] })),
      marks: cross ? [{ id: 'cross', at: cross, tone: 'done' }] : [],
      rows: [{ name: 'which side?', room: 4, chars: 21, items: found.map((text, i) => ({ id: String(i), text, tone: i === found.length - 1 ? 'look' as const : 'dim' as const })) }],
    }
  })
  step(0, 'Do the lines A–B and C–D cross? We only ask on which side of one line the ends of the other one lie.')
  const side = (n: number) => (n > 0 ? 'left' : n < 0 ? 'right' : 'on the line')
  const pair = (k: number) => {
    const [s, t] = [segs[k], segs[1 - k]]
    const [from, to] = k ? ['C', 'D'] : ['A', 'B']
    endless = k
    return t.map((p, i) => {
      const n = turn(s[0], s[1], p)
      const who = 'ABCD'[(1 - k) * 2 + i]
      counts['Turns calculated']++
      tones.fill('idle')
      tones[(1 - k) * 2 + i] = 'look'
      found.push(`${from}–${to}, ${who}: ${side(n)}`)
      step(k ? 3 + i : 1 + i, `Look from ${from} to ${to}. ${n ? `${who} lies on the ${side(n)} side` : `${who} lies exactly on this line`}, because the turn at ${to} gives ${signed(n)}.`)
      return n
    })
  }
  const [c, d] = pair(0)
  const [a, b] = pair(1)
  tones.fill('idle')
  endless = null
  const [s, t] = segs
  const apartAt = (p: number, q: number) => p * q < 0
  if (apartAt(a, b) && apartAt(c, d)) {
    cross = shared(s, t)
    step(5, 'A–B parts C from D, and C–D parts A from B. So each line reaches over the other one: they cross.')
  } else if (touch(s, t)) {
    const i = [onSeg(t, s[0]), onSeg(t, s[1]), onSeg(s, t[0]), onSeg(s, t[1])].indexOf(true)
    cross = points[i]
    tones[i] = 'done'
    step(6, `One number is 0: ${'ABCD'[i]} lies on the other line, and between its ends. So the two lines touch.`)
  } else {
    lines.fill('soft')
    const [who, line] = c * d > 0 ? ['C and D', 'A–B'] : a * b > 0 ? ['A and B', 'C–D'] : ['', '']
    step(7, who ? `${who} are both on the same side of ${line}. So the other line never gets across, and the two do not meet.` : 'A number is 0, but that point is not between the two ends of the line. So the two do not meet.')
  }
  return frames
}

const topic: Topic<Seg[], Plane> = {
  slug: 'do-two-segments-intersect',
  title: 'Do two segments intersect?',
  input: { kind: 'text', min: 2, max: 2, phoneMax: 2 },
  text: {
    fields: ['From A to B: x1 y1 x2 y2', 'From C to D: x1 y1 x2 y2'],
    samples: [['14 12 84 48', '24 50 70 10'], ['10 30 60 40', '66 8 90 54'], ['12 20 82 20', '46 20 60 52'], ['10 10 40 25', '60 35 90 50'], ['20 10 20 50', '40 14 90 46']],
    read(texts) {
      const bad = texts.map(t => readSegs(t, 1, 1)).find(s => typeof s === 'string')
      return bad !== undefined ? 'Write each line as x1 y1 x2 y2, such as 10 20 50 40. Every x is 0 to 100, every y is 0 to 60, and the two ends must differ.' : readSegs(texts.join('/'), 2, 2)
    },
    show: segs => segs.map(s => s.flat().join(' ')),
    make() {
      const p = scatter(4)
      return [[p[0], p[1]], [p[2], p[3]]]
    },
    size: segs => segs.length,
  },
  start: [[[14, 12], [84, 48]], [[24, 50], [70, 10]]],
  legend: [['focus', 'From A to B'], ['move', 'From C to D'], ['look', 'Being checked'], ['done', 'They meet here'], ['soft', 'They do not']],
  pseudo: [
    'cross(A, B, C, D)',
    '  c = turn(A, B, C)   // left or right?',
    '  d = turn(A, B, D)',
    '  a = turn(C, D, A)',
    '  b = turn(C, D, B)',
    '  if c, d differ and a, b differ, yes',
    '  if one is 0 and its point is between, yes',
    '  otherwise no',
  ],
  tall: true,
  run,
  draw: drawPlane,
  tap(segs, s, box, x, y) {
    const at = spotAt(s, box, x, y)
    return at && (at[0] !== segs[1][0][0] || at[1] !== segs[1][0][1]) ? [segs[0], [segs[1][0], at]] : null
  },
  tapHint: 'Tap to move D.',
}
export default topic
