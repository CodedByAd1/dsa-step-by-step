import { apart, pointed, TOP, turn } from '../../engine/geometry.ts'
import { names } from '../../engine/network.ts'
import type { P, Plane } from '../../engine/plane.ts'
import { plural, recorder } from '../../engine/record.ts'
import { letter } from '../../engine/table.ts'
import type { Tone, Topic } from '../../engine/types.ts'

/** Stands for a point that is endlessly far away. A triangle with it is a side of the outer border. */
const FAR = -1
type Tri = [number, number, number]

/** Above 0 if d lies in the circle through a, b and c, which go round to the left. */
function inCircle(a: P, b: P, c: P, d: P) {
  const [m, n, o] = [a, b, c].map(([x, y]) => [x - d[0], y - d[1], (x - d[0]) ** 2 + (y - d[1]) ** 2])
  return m[0] * (n[1] * o[2] - n[2] * o[1]) - m[1] * (n[0] * o[2] - n[2] * o[0]) + m[2] * (n[0] * o[1] - n[1] * o[0])
}
function circle([ax, ay]: P, [bx, by]: P, [cx, cy]: P) {
  const d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by))
  const [a, b, c] = [ax * ax + ay * ay, bx * bx + by * by, cx * cx + cy * cy]
  const at: P = [(a * (by - cy) + b * (cy - ay) + c * (ay - by)) / d, (a * (cx - bx) + b * (ax - cx) + c * (bx - ax)) / d]
  return { at, r: apart(at, [ax, ay]) }
}
const inLine = (points: P[]) => points.every(p => turn(points[0], points[1], p) === 0)

function run(points: P[]) {
  const third = points.findIndex(p => turn(points[0], points[1], p) !== 0)
  const [a, b] = turn(points[0], points[1], points[third]) > 0 ? [0, 1] : [1, 0]
  let tris: Tri[] = []
  let broken: Tri[] = []
  const tones = new Map<number, Tone>()
  const inside = new Set<number>()
  const fresh = new Set<string>()
  let circles = false
  const key = (i: number, j: number) => (i < j ? `${i},${j}` : `${j},${i}`)
  const real = (t: Tri) => !t.includes(FAR)
  const { step, counts, frames } = recorder(['Points added', 'Triangles'], (): Plane => {
    counts.Triangles = tris.filter(real).length
    const edges = new Map<string, [number, number]>()
    for (const [i, j, k] of tris.filter(real)) for (const e of [[i, j], [j, k], [k, i]] as [number, number][]) edges.set(key(...e), e)
    return {
      top: TOP,
      spots: points.map((p, i) => ({ p, name: letter(i), tone: tones.get(i) ?? (inside.has(i) ? 'idle' : 'dim') })),
      fields: broken.filter(real).map(t => ({ id: t.join(), corners: t.map(i => points[i]), tone: 'look', alpha: 0.35 })),
      circles: circles ? broken.filter(real).map(t => ({ id: t.join(), ...circle(points[t[0]], points[t[1]], points[t[2]]), tone: 'move', dash: true })) : [],
      cuts: [...edges].map(([id, [i, j]]) => ({ id, from: points[i], to: points[j], tone: fresh.has(id) ? 'done' : 'soft', width: fresh.has(id) ? 4 : 2.5 })),
    }
  })
  const sides = ([i, j, k]: Tri): [number, number][] => [[i, j], [j, k], [k, i]]
  step(0, 'Connect the points to triangles, so that no triangle is thinner than it has to be. The rule: no point may lie inside the circle around a triangle.')
  tris = [[a, b, third], [b, a, FAR], [third, b, FAR], [a, third, FAR]]
  for (const i of [a, b, third]) inside.add(i)
  counts['Points added'] = 3
  for (const [i, j] of sides(tris[0])) fresh.add(key(i, j))
  step(1, `Begin with ${names([0, 1, third].map(letter))}. They make the first triangle.`)
  const hit = (t: Tri, p: P) => {
    if (real(t)) return inCircle(points[t[0]], points[t[1]], points[t[2]], p) > 0
    const [i, j] = t
    const n = turn(points[i], points[j], p)
    // On the border side itself, it breaks too.
    return n > 0 || (n === 0 && (p[0] - points[i][0]) * (p[0] - points[j][0]) + (p[1] - points[i][1]) * (p[1] - points[j][1]) < 0)
  }
  points.forEach((p, i) => {
    if (inside.has(i)) return
    fresh.clear()
    tones.clear()
    tones.set(i, 'move')
    broken = tris.filter(t => hit(t, p))
    circles = true
    const full = broken.filter(real)
    const open = broken.filter(t => !real(t))
    const lists = (list: Tri[]) => names(list.map(t => [...t].sort((x, y) => x - y).map(letter).join('')))
    step(3, [
      full.length ? `${letter(i)} lies in the circle around ${lists(full)}. ${full.length > 1 ? 'These triangles break' : 'This triangle breaks'} the rule.` : `${letter(i)} lies in no circle.`,
      open.length ? `${full.length ? 'It also lies' : 'But it lies'} outside of the border at ${names(open.map(([x, y]) => `${letter(y)}–${letter(x)}`))}.` : '',
    ].filter(Boolean).join(' '))
    const edges = broken.flatMap(sides)
    const rim = edges.filter(([x, y]) => !edges.some(([u, v]) => u === y && v === x))
    tris = tris.filter(t => !broken.includes(t))
    for (const [x, y] of rim) {
      // The far point always stands last.
      tris.push(x === FAR ? [y, i, FAR] : y === FAR ? [i, x, FAR] : [x, y, i])
      for (const z of [x, y]) if (z !== FAR) fresh.add(key(z, i))
    }
    inside.add(i)
    counts['Points added']++
    broken = []
    circles = false
    const ends = [...new Set(rim.flat())].filter(z => z !== FAR).sort((x, y) => x - y)
    const made = rim.filter(e => !e.includes(FAR)).length
    step(6, `${full.length ? `Remove ${full.length > 1 ? 'them' : 'it'}. ` : ''}Connect ${letter(i)} with ${names(ends.map(letter))}. That makes ${plural(made, 'new triangle')}.`)
  })
  fresh.clear()
  tones.clear()
  for (const t of tris.filter(real)) for (const e of sides(t)) fresh.add(key(...e))
  step(7, `Done: ${plural(tris.filter(real).length, 'triangle')}, and no circle around one of them has a point inside.`)
  return frames
}

const base = pointed(12, 9)
const topic: Topic<P[], Plane> = {
  slug: 'delaunay-triangulation',
  title: 'Delaunay triangulation',
  ...base,
  text: {
    ...base.text!,
    read(texts, max) {
      const points = base.text!.read(texts, max)
      return typeof points !== 'string' && inLine(points) ? 'All points lie on one line, so there is no triangle. Move one of them away from the line.' : points
    },
    make(n) {
      for (;;) {
        const points = base.text!.make!(n)
        if (!inLine(points)) return points
      }
    },
  },
  legend: [['move', 'New point, circles'], ['look', 'Breaks the rule'], ['done', 'New sides'], ['dim', 'Still to come']],
  pseudo: [
    'delaunay(points)',
    '  begin with a triangle of three points',
    '  for each other point p',
    '    find all triangles with p in the circle',
    '    // outside: the border sides p can see',
    '    remove them, this leaves a hole',
    '    connect p with all corners of the hole',
    '  return the triangles',
  ],
  run,
  tap(points, s, box, x, y) {
    const next = base.tap!(points, s, box, x, y)
    return next && !inLine(next) ? next : null
  },
}
export default topic
