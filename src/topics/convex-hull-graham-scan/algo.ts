import { apart, path, pointing, TOP, turn } from '../../engine/geometry.ts'
import { names } from '../../engine/network.ts'
import type { P, Plane } from '../../engine/plane.ts'
import { plural, recorder } from '../../engine/record.ts'
import { letter } from '../../engine/table.ts'
import type { Tone, Topic } from '../../engine/types.ts'

function run(points: P[]) {
  const tones = new Map<number, Tone>()
  let order: number[] = []
  let hull: number[] = []
  let next: number | null = null
  let closed = false
  let rays = false
  const { step, counts, frames } = recorder(['Turns checked'], (): Plane => ({
    top: TOP,
    spots: points.map((p, i) => ({ p, name: letter(i), tone: tones.get(i) ?? (hull.includes(i) ? 'done' : 'idle') })),
    fields: closed ? [{ id: 'hull', corners: hull.map(i => points[i]), tone: 'done', alpha: 0.18 }] : [],
    cuts: [
      ...(rays ? order.slice(1).map(i => ({ id: `ray${i}`, from: points[order[0]], to: points[i], tone: 'line' as const, dash: true })) : []),
      ...path(hull.map(i => points[i]), hull.map(letter), 'done', closed),
      ...(next !== null ? [{ id: 'next', from: points[hull.at(-1)!], to: points[next], tone: 'look' as const, width: 3 }] : []),
    ],
    rows: [
      { name: 'sorted by angle', room: points.length, items: order.map(i => ({ id: `o${i}`, text: letter(i), tone: tones.get(i) ?? (hull.includes(i) ? 'done' : 'idle') })) },
      { name: 'the hull so far, a stack', room: points.length, items: hull.map(i => ({ id: `h${i}`, text: letter(i), tone: tones.get(i) ?? 'done' })) },
    ],
  }))
  step(0, 'Imagine a nail at each point, and a rubber band around all nails. We want to know at which nails the band bends.')
  const start = points.reduce((best, p, i) => (p[1] < points[best][1] || (p[1] === points[best][1] && p[0] < points[best][0]) ? i : best), 0)
  tones.set(start, 'look')
  step(1, `Begin with the lowest point, ${letter(start)}. It must be a corner, because nothing lies below it.`)
  tones.clear()
  const s = points[start]
  order = [start, ...points.map((_, i) => i).filter(i => i !== start).sort((a, b) => -turn(s, points[a], points[b]) || apart(s, points[a]) - apart(s, points[b]))]
  rays = true
  step(2, `Look from ${letter(start)} to all other points, and sort them by angle, from right to left: ${order.slice(1).map(letter).join(', ')}.`)
  rays = false
  hull = [start]
  for (const i of order.slice(1)) {
    next = i
    if (hull.length < 2) {
      tones.set(i, 'look')
      hull.push(i)
      next = null
      step(3, `Go from ${letter(start)} to the first one, ${letter(i)}.`)
      tones.clear()
      continue
    }
    while (hull.length > 1) {
      const [a, b] = hull.slice(-2)
      counts['Turns checked']++
      const t = turn(points[a], points[b], points[i])
      tones.set(i, 'look')
      if (t > 0) break
      tones.set(b, 'red')
      step(5, `From ${letter(a)} over ${letter(b)} to ${letter(i)}, the way ${t ? 'turns right. So the rubber band would not touch' : 'goes straight on. So the rubber band does not bend at'} ${letter(b)}. Take ${letter(b)} out.`)
      hull.pop()
      tones.set(b, 'dim')
    }
    const [a, b] = [hull.at(-2), hull.at(-1)!]
    hull.push(i)
    next = null
    step(6, a === undefined ? `Only ${letter(b)} is left, so go from there to ${letter(i)}.` : `From ${letter(a)} over ${letter(b)} to ${letter(i)}, the way turns left. Good, add ${letter(i)}.`)
    tones.delete(i)
  }
  closed = true
  step(7, hull.length > 2 ? `Go back to ${letter(start)}, and the band is closed. Its ${plural(hull.length, 'corner')} are ${names(hull.map(letter))}.` : `All points lie on one line, so the band goes only from ${letter(hull[0])} to ${letter(hull[1])} and back.`)
  return frames
}

const topic: Topic<P[], Plane> = {
  slug: 'convex-hull-graham-scan',
  title: 'Graham scan',
  ...pointing,
  legend: [['look', 'Next point'], ['done', 'Hull so far'], ['red', 'Being taken out'], ['dim', 'Not a corner']],
  pseudo: [
    'hull(points)',
    '  s = the lowest point',
    '  sort the others by their angle around s',
    '  stack = [s, first point]',
    '  for each next point p',
    '    while no left turn at the top: pop it',
    '    push p',
    '  return stack',
  ],
  run,
}
export default topic
