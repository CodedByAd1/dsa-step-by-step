import { scatter, signed, turn, TOP } from '../../engine/geometry.ts'
import { type Cut, drawPlane, type P, type Plane, readPoints, spotAt, write } from '../../engine/plane.ts'
import type { Row } from '../../engine/network.ts'
import { recorder } from '../../engine/record.ts'
import type { Tone, Topic } from '../../engine/types.ts'

const way = ([x, y]: P) => [x && `${Math.abs(x)} to the ${x > 0 ? 'right' : 'left'}`, y && `${Math.abs(y)} ${y > 0 ? 'up' : 'down'}`].filter(Boolean).join(' and ')

function run([a, b, c]: P[]) {
  const [u, v]: P[] = [[b[0] - a[0], b[1] - a[1]], [c[0] - a[0], c[1] - a[1]]]
  const n = turn(a, b, c)
  const tones: Tone[] = ['idle', 'idle', 'idle']
  let cuts: Cut[] = []
  let tone: Tone | null = null
  const sums: string[] = []
  const { step, frames } = recorder([], (): Plane => ({
    top: TOP,
    spots: [a, b, c].map((p, i) => ({ p, name: 'ABC'[i], tone: tones[i] })),
    fields: tone ? [{ id: 'triangle', corners: [a, b, c], tone }] : [],
    cuts: [...cuts],
    rows: [{ name: 'the calculation', room: 4, chars: 23, items: sums.map((text, i) => ({ id: String(i), text, tone: i === sums.length - 1 ? 'look' as const : 'dim' as const })) }],
  }))
  const line = (id: string, from: P, to: P, t: Tone): Cut => ({ id, from, to, tone: t, width: 4, arrow: true })
  cuts = [line('ab', a, b, 'focus'), line('bc', b, c, 'focus')]
  step(0, 'You walk from A to B, and then on to C. Do you turn left or right at B? A program cannot see it, but it can calculate it.')
  cuts = [line('ab', a, b, 'look'), { id: 'bc', from: b, to: c, tone: 'line', dash: true }]
  tones[1] = 'look'
  sums.push(`A to B: ${signed(u[0])}, ${signed(u[1])}`)
  step(1, `From A ${write(a)} to B ${write(b)}, you go ${way(u)}.`)
  cuts = [line('ab', a, b, 'focus'), { id: 'bc', from: b, to: c, tone: 'line', dash: true }, line('ac', a, c, 'look')]
  tones[1] = 'idle'
  tones[2] = 'look'
  sums.push(`A to C: ${signed(v[0])}, ${signed(v[1])}`)
  step(2, `Straight from A ${write(a)} to C ${write(c)}, it is ${way(v)}.`)
  const part = (x: number, y: number) => `${signed(x)} × ${y < 0 ? `(${signed(y)})` : y}`
  sums.push(`${part(u[0], v[1])} − ${part(u[1], v[0])}`)
  step(3, `Multiply crosswise and subtract: ${part(u[0], v[1])} = ${signed(u[0] * v[1])}, and ${part(u[1], v[0])} = ${signed(u[1] * v[0])}.`)
  sums.push(`= ${signed(n)}`)
  tone = n > 0 ? 'done' : n < 0 ? 'red' : null
  tones[2] = tone ?? 'soft'
  cuts = [line('ab', a, b, 'focus'), line('bc', b, c, tone ?? 'soft')]
  if (n) {
    step(n > 0 ? 4 : 5, `The result is ${signed(n)}, which is ${n > 0 ? 'more' : 'less'} than 0. So C lies to the ${n > 0 ? 'left' : 'right'} of the way from A to B, and you turn ${n > 0 ? 'left' : 'right'}.`)
    step(n > 0 ? 4 : 5, `Without its sign, ${Math.abs(n)} is twice the area of the triangle. No angle and no division was needed, so the result is exact.`)
  } else step(6, 'The result is 0. So A, B and C lie on one straight line, and you do not turn at all.')
  return frames
}

const topic: Topic<P[], Plane> = {
  slug: 'orientation-and-turning-direction',
  title: 'Turning direction',
  input: { kind: 'text', min: 3, max: 3, phoneMax: 3 },
  text: {
    fields: ['A: x y', 'B: x y', 'C: x y'],
    samples: [['16 14', '56 24', '80 52'], ['16 44', '50 48', '84 12'], ['10 10', '40 25', '80 45'], ['80 50', '30 40', '20 8'], ['50 10', '50 50', '20 30']],
    read(texts) {
      const wrong = texts.findIndex(t => typeof readPoints(t, 1, 1, () => 'A', TOP) === 'string')
      if (wrong >= 0) return `${'ABC'[wrong]} needs two numbers: first 0 to 100, then 0 to ${TOP}, such as 20 45.`
      const points = readPoints(texts.join('/'), 3, 3, i => 'ABC'[i], TOP)
      return points
    },
    show: points => points.map(p => p.join(' ')),
    make: () => scatter(3),
    size: points => points.length,
  },
  start: [[16, 14], [56, 24], [80, 52]],
  legend: [['look', 'Being measured'], ['done', 'Left turn'], ['red', 'Right turn'], ['soft', 'Straight on']],
  pseudo: [
    'direction(A, B, C)',
    '  u = B - A   // the way from A to B',
    '  v = C - A   // the way from A to C',
    '  n = u.x * v.y - u.y * v.x',
    '  if n > 0, return left',
    '  if n < 0, return right',
    '  return straight on',
  ],
  tall: true,
  run,
  draw: drawPlane,
  tap(points, s, box, x, y) {
    const at = spotAt(s, box, x, y)
    return at && !points.slice(0, 2).some(p => p[0] === at[0] && p[1] === at[1]) ? [points[0], points[1], at] : null
  },
  tapHint: 'Tap to move C.',
}
export default topic
