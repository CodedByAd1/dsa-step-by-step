import { areaOf, isOutline, onSeg, scatter, TOP, turn } from '../../engine/geometry.ts'
import { names } from '../../engine/network.ts'
import { type Cut, drawPlane, type P, type Plane, readPoints, spotAt, write, writePoints } from '../../engine/plane.ts'
import { recorder } from '../../engine/record.ts'
import { letter } from '../../engine/table.ts'
import type { Tone, Topic } from '../../engine/types.ts'

interface Question { corners: P[]; point: P }

function run({ corners, point }: Question) {
  const n = corners.length
  const side = (i: number): [P, P] => [corners[i], corners[(i + 1) % n]]
  const name = (i: number) => `${letter(i)}–${letter((i + 1) % n)}`
  const tones = new Map<number, Tone>()
  const hits: { at: P; name: string }[] = []
  let ray = false
  let answer: Tone | null = null
  const { step, counts, frames } = recorder(['Sides crossed'], (): Plane => ({
    top: TOP,
    spots: corners.map((p, i) => ({ p, name: letter(i), tone: 'idle' })),
    fields: [{ id: 'shape', corners, tone: answer ?? 'soft', alpha: answer ? 0.3 : 0.15 }],
    cuts: [
      ...corners.map((_, i): Cut => ({ id: `s${i}`, from: side(i)[0], to: side(i)[1], tone: tones.get(i) ?? 'soft', width: tones.get(i) ? 4 : 3 })),
      ...(ray ? [{ id: 'ray', from: point, to: [100, point[1]] as P, tone: 'move' as const, dash: true, width: 3 }] : []),
    ],
    marks: [{ id: 'point', at: point, tone: 'move' }, ...hits.map((h, i) => ({ id: `hit${i}`, at: h.at, tone: 'done' as const }))],
    rows: [{ name: 'sides that are crossed', room: 8, chars: 3, items: hits.map(h => ({ id: h.name, text: h.name, tone: 'done' as const })) }],
  }))
  step(0, `Is the cross at ${write(point)} inside the shape? For us it is easy to see. A program has only the numbers.`)
  const border = corners.findIndex((_, i) => onSeg(side(i), point))
  if (border >= 0) {
    tones.set(border, 'done')
    answer = 'done'
    step(3, `The cross lies exactly on the side ${name(border)}. So it is on the border, and we count that as inside.`)
    return frames
  }
  ray = true
  step(1, 'Walk straight to the right until you are far away. Count how often you go through a side of the shape.')
  const reach = corners.map((_, i) => i).filter(i => (side(i)[0][1] > point[1]) !== (side(i)[1][1] > point[1]))
  corners.forEach((_, i) => { if (!reach.includes(i)) tones.set(i, 'dim') })
  step(4, reach.length ? `Only sides with one end above our way and one end below can be crossed: ${names(reach.map(name))}. All others are out.` : 'No side has one end above our way and one end below. So none can be crossed.')
  for (const i of reach) {
    const [a, b] = side(i)
    const at = a[0] + ((point[1] - a[1]) / (b[1] - a[1])) * (b[0] - a[0])
    const hit = (turn(a, b, point) > 0) === (b[1] > a[1])
    tones.set(i, 'look')
    if (hit) {
      hits.push({ at: [at, point[1]], name: name(i) })
      counts['Sides crossed']++
    }
    step(hit ? 5 : 4, `${name(i)} meets our height at x = ${Math.round(at * 10) / 10}. That is to the ${hit ? `right of the cross, so we go through it. That makes ${hits.length}.` : 'left of the cross, behind us. It does not count.'}`)
    tones.set(i, hit ? 'done' : 'dim')
  }
  const inside = hits.length % 2 === 1
  answer = inside ? 'done' : 'red'
  step(6, `We went through ${hits.length} side${hits.length === 1 ? '' : 's'}, an ${inside ? 'odd' : 'even'} number. ${inside ? 'Each side leads in or out, and we ended outside. So we began inside.' : hits.length ? 'So we went out as often as we came in, and we began outside.' : 'So we were outside all the time.'}`)
  return frames
}

const topic: Topic<Question, Plane> = {
  slug: 'point-in-polygon',
  title: 'Point in polygon',
  input: { kind: 'text', min: 3, max: 16, phoneMax: 12 },
  text: {
    fields: ['Corners in order: x y / next', 'Point: x y'],
    samples: [
      ['10 8 / 40 20 / 56 6 / 92 24 / 74 32 / 86 54 / 58 40 / 40 55 / 30 36 / 8 46', '34 28'],
      ['20 10 / 80 10 / 80 50 / 20 50', '50 30'], ['50 5 / 90 30 / 50 55 / 10 30', '18 12'],
      ['10 5 / 90 5 / 90 55 / 70 55 / 70 25 / 55 25 / 55 55 / 40 55 / 40 25 / 25 25 / 25 55 / 10 55', '30 40'], ['15 10 / 85 10 / 50 50', '50 10'],
    ],
    read([text, at], max) {
      const corners = readPoints(text, 3, max, letter, TOP)
      if (typeof corners === 'string') return corners
      if (!isOutline(corners)) return 'The sides cross or touch each other. Write the corners in the order in which you walk around the shape.'
      const point = readPoints(at, 1, 1, () => 'P', TOP)
      return typeof point === 'string' ? `The point needs two numbers: first 0 to 100, then 0 to ${TOP}, such as 40 30.` : { corners, point: point[0] }
    },
    show: ({ corners, point }) => [writePoints(corners), point.join(' ')],
    make(n) {
      // Corners in the order of their angle around the middle never make crossing sides.
      for (;;) {
        const [point, ...rest] = scatter(n + 1)
        const turnOf = (p: P) => Math.atan2(p[1] - TOP / 2, p[0] - 50)
        const corners = rest.sort((a, b) => turnOf(a) - turnOf(b))
        if (isOutline(corners) && areaOf(corners) > 300) return { corners, point }
      }
    },
    size: ({ corners }) => corners.length,
  },
  start: { corners: [[10, 8], [40, 20], [56, 6], [92, 24], [74, 32], [86, 54], [58, 40], [40, 55], [30, 36], [8, 46]], point: [34, 28] },
  legend: [['move', 'Point and way'], ['look', 'Being checked'], ['done', 'Crossed, or inside'], ['dim', 'Not crossed'], ['red', 'Outside']],
  pseudo: [
    'inside(P, corners)',
    '  crossed = 0',
    '  for each side A-B',
    '    if P lies on A-B, return yes',
    '    if only one of A, B is above P',
    '      if A-B is right of P, crossed += 1',
    '  return crossed is odd',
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
