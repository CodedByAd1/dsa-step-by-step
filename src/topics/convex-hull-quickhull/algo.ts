import { apart, pointing, short, TOP, turn } from '../../engine/geometry.ts'
import { names } from '../../engine/network.ts'
import type { Cut, P, Plane } from '../../engine/plane.ts'
import { plural, recorder } from '../../engine/record.ts'
import { letter } from '../../engine/table.ts'
import type { Tone, Topic } from '../../engine/types.ts'

function run(points: P[]) {
  const tones = new Map<number, Tone>()
  const sides: Cut[] = []
  const corners: number[] = []
  let now: [number, number] | null = null
  let triangle: number[] | null = null
  let closed = false
  const { step, counts, frames } = recorder(['Points measured', 'Points thrown out'], (): Plane => ({
    top: TOP,
    spots: points.map((p, i) => ({ p, name: letter(i), tone: tones.get(i) ?? (corners.includes(i) ? 'done' : 'idle') })),
    fields: closed ? [{ id: 'hull', corners: corners.map(i => points[i]), tone: 'done', alpha: 0.18 }] : triangle ? [{ id: `t${triangle.join()}`, corners: triangle.map(i => points[i]), tone: 'look' }] : [],
    cuts: [...sides, ...(now ? [{ id: 'now', from: points[now[0]], to: points[now[1]], tone: 'look' as const, width: 3, dash: true }] : [])],
    rows: [{ name: 'corners of the hull', room: points.length, items: corners.map(i => ({ id: `h${i}`, text: letter(i), tone: 'done' })) }],
  }))
  step(0, 'Which points are the corners of the smallest fence around all of them? Points far inside should be thrown out early.')
  const by = (a: number, b: number) => points[a][0] - points[b][0] || points[a][1] - points[b][1]
  const sorted = points.map((_, i) => i).sort(by)
  const [l, r] = [sorted[0], sorted.at(-1)!]
  corners.push(l, r)
  now = [l, r]
  step(1, `The leftmost point ${letter(l)} and the rightmost point ${letter(r)} are corners for sure. The line between them cuts the others into an upper and a lower part.`)
  /** The points on the left of a -> b. New corners go between a and b, so that the list stays in order. */
  const find = (a: number, b: number, among: number[]) => {
    now = [a, b]
    triangle = null
    tones.clear()
    if (!among.length) {
      sides.push({ id: `${letter(a)}${letter(b)}`, from: points[a], to: points[b], tone: 'done', width: 3 })
      now = null
      step(5, `No point lies outside of ${letter(a)}–${letter(b)}. So this is a side of the fence.`)
      return
    }
    const height = (i: number) => turn(points[a], points[b], points[i])
    counts['Points measured'] += among.length
    // Of several points at the same distance, an outer one is a corner for sure.
    const far = among.reduce((x, i) => (height(i) > height(x) || (height(i) === height(x) && by(i, x) < 0) ? i : x))
    const outside = [among.filter(i => turn(points[a], points[far], points[i]) > 0), among.filter(i => turn(points[far], points[b], points[i]) > 0)]
    const inner = among.filter(i => i !== far && !outside.flat().includes(i))
    among.forEach(i => tones.set(i, 'focus'))
    tones.set(far, 'look')
    step(6, `${among.length > 1 ? `Outside of ${letter(a)}–${letter(b)} lie ${names(among.map(letter))}. ${letter(far)} is farthest from the line` : `Only ${letter(far)} lies outside of ${letter(a)}–${letter(b)}`}, ${short(height(far) / apart(points[a], points[b]))} away. So ${letter(far)} is a corner.`)
    corners.splice(corners.indexOf(a) + 1, 0, far)
    triangle = [a, b, far]
    now = null
    inner.forEach(i => tones.set(i, 'dim'))
    outside.flat().forEach(i => tones.delete(i))
    tones.delete(far)
    counts['Points thrown out'] += inner.length
    step(7, `${inner.length ? `${names(inner.map(letter))} ${inner.length > 1 ? 'lie' : 'lies'} in the triangle ${letter(a)}, ${letter(far)}, ${letter(b)}, so ${inner.length > 1 ? 'they' : 'it'} cannot be ${inner.length > 1 ? 'corners' : 'a corner'}. Throw ${inner.length > 1 ? 'them' : 'it'} out.` : `No point lies in the triangle ${letter(a)}, ${letter(far)}, ${letter(b)}, so none is thrown out.`} Go on with ${letter(a)}–${letter(far)} and ${letter(far)}–${letter(b)}.`)
    find(a, far, outside[0])
    find(far, b, outside[1])
  }
  find(l, r, points.map((_, i) => i).filter(i => turn(points[l], points[r], points[i]) > 0))
  find(r, l, points.map((_, i) => i).filter(i => turn(points[r], points[l], points[i]) > 0))
  tones.clear()
  now = triangle = null
  closed = true
  step(8, corners.length > 2 ? `The fence is closed. It has ${plural(corners.length, 'corner')}: ${names([...corners].sort((a, b) => a - b).map(letter))}.` : `All points lie on one line, from ${letter(l)} to ${letter(r)}.`)
  return frames
}

const topic: Topic<P[], Plane> = {
  slug: 'convex-hull-quickhull',
  title: 'Quickhull',
  ...pointing,
  legend: [['look', 'Farthest point'], ['focus', 'Outside'], ['done', 'Hull'], ['dim', 'Thrown out']],
  pseudo: [
    'hull(points)',
    '  L = leftmost, R = rightmost point',
    '  find(L, R, points above)',
    '  find(R, L, points below)',
    'find(A, B, points outside)',
    '  if there are none: A-B is a side, return',
    '  F = the point farthest from A-B',
    '  throw out all points in triangle A, F, B',
    '  find(A, F, rest), find(F, B, rest)',
  ],
  run,
}
export default topic
