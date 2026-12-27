import { apart, path, pointing, TOP, turn } from '../../engine/geometry.ts'
import { names } from '../../engine/network.ts'
import type { P, Plane } from '../../engine/plane.ts'
import { plural, recorder } from '../../engine/record.ts'
import { letter } from '../../engine/table.ts'
import type { Tone, Topic } from '../../engine/types.ts'

function run(points: P[]) {
  const tones = new Map<number, Tone>()
  const hull: number[] = []
  let best: number | null = null
  let last: number | null = null
  let closed = false
  const { step, counts, frames } = recorder(['Points checked', 'Corners found'], (): Plane => ({
    top: TOP,
    spots: points.map((p, i) => ({ p, name: letter(i), tone: tones.get(i) ?? (hull.includes(i) ? 'done' : 'idle') })),
    fields: closed ? [{ id: 'hull', corners: hull.map(i => points[i]), tone: 'done', alpha: 0.18 }] : [],
    cuts: [
      ...path(hull.map(i => points[i]), hull.map(letter), 'done', closed),
      ...(last !== null ? [{ id: 'last', from: points[hull.at(-1)!], to: points[last], tone: 'soft' as const, dash: true }] : []),
      ...(best !== null ? [{ id: 'best', from: points[hull.at(-1)!], to: points[best], tone: 'look' as const, width: 3 }] : []),
    ],
    rows: [{ name: 'corners of the hull', room: points.length, items: hull.map(i => ({ id: `h${i}`, text: letter(i), tone: 'done' })) }],
  }))
  step(0, 'Imagine a nail at each point, and a string that we wrap around all nails. Where does the string bend?')
  const start = points.reduce((b, p, i) => (p[0] < points[b][0] || (p[0] === points[b][0] && p[1] < points[b][1]) ? i : b), 0)
  hull.push(start)
  counts['Corners found']++
  step(1, `Tie the string to the leftmost point, ${letter(start)}. It must be a corner, because nothing lies to its left.`)
  for (;;) {
    const at = hull.at(-1)!
    const from = points[at]
    best = at ? 0 : 1
    tones.set(best, 'look')
    counts['Points checked']++
    step(3, `The string is at ${letter(at)}. Which point comes next? First, try ${letter(best)}.`)
    let passed: number[] = []
    const said = () => (passed.length ? `${names(passed.map(letter))} ${passed.length > 1 ? 'lie' : 'lies'} on the left, that is fine. ` : '')
    for (let i = best + 1; i < points.length; i++) {
      if (i === at) continue
      counts['Points checked']++
      const t = turn(from, points[best], points[i])
      if (t < 0 || (t === 0 && apart(from, points[i]) > apart(from, points[best]))) {
        last = best
        tones.set(best, 'dim')
        tones.set(i, 'look')
        const old = letter(best)
        best = i
        step(5, `${said()}But ${letter(i)} lies ${t ? `to the right of the string from ${letter(at)} to ${old}` : `behind ${old} on the same line`}. So ${letter(i)} is better.`)
        passed = []
        last = null
      } else passed.push(i)
    }
    tones.clear()
    const found: number = best
    if (found === start) {
      best = null
      closed = true
      step(7, `${said()}The next corner is ${letter(start)}, where we began. The string is closed.`)
      break
    }
    hull.push(found)
    best = null
    counts['Corners found']++
    step(6, `${said()}No other point lies to the right, so ${letter(found)} is the next corner.`)
  }
  step(8, hull.length > 2 ? `The hull has ${plural(hull.length, 'corner')}: ${names(hull.map(letter))}. We went once through all points for each of them.` : `All points lie on one line, from ${letter(hull[0])} to ${letter(hull[1])}.`)
  return frames
}

const topic: Topic<P[], Plane> = {
  slug: 'convex-hull-jarvis-march',
  title: 'Jarvis march',
  ...pointing,
  legend: [['look', 'Best one so far'], ['done', 'Hull'], ['dim', 'Beaten in this round']],
  pseudo: [
    'hull(points)',
    '  p = the leftmost point',
    '  repeat',
    '    q = any other point',
    '    for each point r',
    '      if r is right of p -> q, q = r',
    '    add q to the hull, p = q',
    '  until p is the first point again',
    '  return the hull',
  ],
  run,
}
export default topic
