// Runs every animation of the category Geometric on many inputs and checks it against a simple method.
import test from 'node:test'
import assert from 'node:assert/strict'
import { areaOf, holds, isOutline, meeting, type Seg, touch, turn } from '../src/engine/geometry.ts'
import type { P, Window } from '../src/engine/plane.ts'
import { pickInt, points as freePoints, type Rnd } from '../src/engine/random.ts'
import { randomSegs, special } from '../src/engine/sweep.ts'
import type { Frame } from '../src/engine/types.ts'
import { runs } from './check.ts'

const many = <T>(n: number, make: (i: number) => T) => Array.from({ length: n }, (_, i) => make(i))
const far = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1])
/** Different points. On a coarse grid, many of them lie on one line. */
const cloud = (max: number, rnd: Rnd, least = 3): P[] => {
  const n = pickInt(least, max, rnd)
  const step = rnd() < 0.4 ? 20 : 1
  const out = new Map<string, P>()
  while (out.size < n) {
    const p: P = [pickInt(0, 100 / step, rnd) * step, pickInt(0, 60 / step, rnd) * step]
    out.set(p.join(), p)
  }
  return [...out.values()]
}
const seg = (rnd: Rnd): Seg => {
  for (;;) {
    const [a, b] = cloud(2, rnd, 2)
    if (a[0] !== b[0] || a[1] !== b[1]) return [a, b]
  }
}
/** Two lines meet: found by a different way than in the animations, with fractions of the way along each line. */
const meet = ([a, b]: Seg, [c, d]: Seg) => {
  const [u, v, w]: P[] = [[b[0] - a[0], b[1] - a[1]], [d[0] - c[0], d[1] - c[1]], [c[0] - a[0], c[1] - a[1]]]
  const x = (p: P, q: P) => p[0] * q[1] - p[1] * q[0]
  let [n, s, t] = [x(u, v), x(w, v), x(w, u)]
  if (n < 0) [n, s, t] = [-n, -s, -t]
  if (n) return s >= 0 && s <= n && t >= 0 && t <= n
  if (x(w, u)) return false
  const k = u[0] ? 0 : 1
  return Math.max(Math.min(a[k], b[k]), Math.min(c[k], d[k])) <= Math.min(Math.max(a[k], b[k]), Math.max(c[k], d[k]))
}
const pairs = (n: number) => many(n, i => many(i, j => [j, i])).flat()
const names = (list: string) => list.match(/\b[A-Z]\b/g)?.sort().join('') ?? ''
const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

test('two lines meet exactly when they share a point', () => {
  const rnd = (seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647)(7)
  for (let i = 0; i < 20000; i++) {
    const [s, t] = many(2, () => many(2, () => [pickInt(0, 5, rnd), pickInt(0, 5, rnd)] as P)) as Seg[]
    if (far(...s) && far(...t)) assert.equal(touch(s, t), meet(s, t), JSON.stringify([s, t]))
  }
})
test('an outline does not cross or touch itself', () => {
  assert.ok(isOutline([[0, 0], [10, 0], [5, 5]]))
  assert.ok(isOutline([[0, 0], [5, 0], [10, 0], [5, 5]]))
  assert.ok(!isOutline([[0, 0], [10, 10], [10, 0], [0, 10]]))
  assert.ok(!isOutline([[0, 0], [10, 0], [5, 0], [5, 5]]))
  assert.ok(!isOutline([[0, 0], [10, 0], [10, 10], [5, 0], [0, 10]]))
  assert.ok(!isOutline([[0, 0], [10, 0], [5, 0]]))
  assert.ok(!isOutline([[0, 0], [10, 0], [10, 10], [0, 0], [5, 8]]))
})

test('turning direction', () => runs('orientation-and-turning-direction', 300, (_, rnd) => cloud(3, rnd), ([a, b, c], end) => {
  const angle = Math.atan2(c[1] - a[1], c[0] - a[0]) - Math.atan2(b[1] - a[1], b[0] - a[0])
  const side = Math.sin(angle)
  assert.match(end.note, Math.abs(side) < 1e-9 ? /do not turn/ : /twice the area/)
  if (Math.abs(side) > 1e-9) assert.equal(end.state.fields[0].tone, side > 0 ? 'done' : 'red')
}))

test('two segments', () => runs('do-two-segments-intersect', 500, (_, rnd) => [seg(rnd), seg(rnd)], (segs, end) => {
  assert.equal(/cross\.|touch\./.test(end.note), meet(segs[0], segs[1]), end.note)
  assert.equal(end.state.marks.length, meet(segs[0], segs[1]) ? 1 : 0)
}))

test('the first sweep finds out whether any two lines meet', () => runs('any-intersection-shamos-hoey-sweep', 500, (max, rnd) => {
  const n = pickInt(2, max, rnd)
  // Short lines leave a fair chance that none of them meet. On a coarse grid, some stand upright or share ends.
  if (rnd() < 0.3) return many(n, () => seg(rnd))
  return many(n, () => { const [x, y] = [pickInt(0, 80, rnd), pickInt(0, 50, rnd)]; return [[x, y], [x + pickInt(0, 20, rnd), y + pickInt(1, 10, rnd)]] as Seg })
}, (segs, end) => {
  assert.equal(end.note.includes('they meet!'), pairs(segs.length).some(([i, j]) => meet(segs[i], segs[j])), end.note)
}))

test('the second sweep finds all crossings', () => runs('all-intersections-bentley-ottmann-sweep', 400, (max, rnd) => {
  for (;;) {
    const segs = randomSegs(pickInt(2, max, rnd), rnd)
    if (!special(segs)) return segs
  }
}, (segs, end) => {
  const want = pairs(segs.length).filter(([i, j]) => meet(segs[i], segs[j]))
  assert.deepEqual(end.state.marks.map((m: any) => m.id).sort(), want.map(([i, j]) => `${letters[i]}×${letters[j]}`).sort())
  for (const m of end.state.marks) {
    const [i, j] = m.id.split('×').map((c: string) => letters.indexOf(c))
    assert.ok(far(m.at, meeting(segs[i], segs[j])) < 1e-6)
  }
}))
test('the second sweep refuses lines that do not lie freely', () => {
  assert.match(special([[[10, 10], [10, 50]], [[0, 0], [5, 9]]])!, /upright/)
  assert.match(special([[[0, 0], [20, 20]], [[10, 10], [30, 0]]])!, /touch/)
  assert.match(special([[[0, 0], [20, 20]], [[0, 20], [20, 0]], [[0, 10], [20, 10]]])!, /same point/)
})

test('map overlay', async () => {
  const { default: topic } = await import('../src/topics/map-overlay/algo.ts')
  await runs('map-overlay', 300, (max, rnd) => {
    for (;;) {
      const [field, flood] = many(2, () => cloud(Math.min(max, 6), rnd))
      const text = topic.text!.show({ field, flood })
      if (typeof topic.text!.read(text, max) !== 'string') return { field, flood }
    }
  }, ({ field, flood }, end) => {
    // Sizes by adding up thin strips, with one test point for each small square.
    const got = { focus: 0, move: 0, done: 0 } as Record<string, number>
    for (const { text, tone } of end.state.rows[0].items) got[tone] += Number(text.split(': ')[1])
    const want = { focus: 0, move: 0, done: 0 }
    for (let x = 0.25; x < 100; x += 0.5) for (let y = 0.25; y < 60; y += 0.5) {
      const [a, b] = [holds(field, [x + 0.013, y + 0.017]), holds(flood, [x + 0.013, y + 0.017])]
      if (a || b) want[a && b ? 'done' : a ? 'focus' : 'move'] += 0.25
    }
    for (const k of ['focus', 'move', 'done'] as const) assert.ok(Math.abs(got[k] - want[k]) < 25, `${k}: ${got[k]} but about ${want[k]} for ${JSON.stringify({ field, flood })}`)
    assert.ok(Math.abs(got.focus + got.done - Math.abs(areaOf(field))) < 6)
    assert.ok(Math.abs(got.move + got.done - Math.abs(areaOf(flood))) < 6)
  })
})

test('Voronoi diagram', () => {
  const rnd = (seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647)(11)
  return runs('voronoi-diagram', 120, cloud, (points, end) => {
    const cells = end.state.fields.filter((f: any) => !f.line)
    assert.equal(cells.length, points.length)
    assert.ok(Math.abs(cells.reduce((sum: number, c: any) => sum + areaOf(c.corners), 0) - 6000) < 1e-6)
    for (let i = 0; i < 60; i++) {
      const at: P = [rnd() * 100, rnd() * 60]
      const near = points.map((p, k) => [far(p, at), k]).sort((a, b) => a[0] - b[0])
      if (near[1][0] - near[0][0] > 1e-6) assert.ok(holds(cells[near[0][1]].corners, at))
    }
  })
})

/** The corners of the hull: points that lie outside of all triangles and lines of the others. */
const corners = (points: P[]) => points.filter(p => {
  const angles = points.filter(q => q !== p).map(q => Math.atan2(q[1] - p[1], q[0] - p[0])).sort((a, b) => a - b)
  const gap = Math.max(...angles.map((a, i) => (i + 1 < angles.length ? angles[i + 1] : angles[0] + 2 * Math.PI) - a))
  return gap > Math.PI + 1e-9
})
const said = (points: P[]) => corners(points).map(p => letters[points.indexOf(p)]).sort().join('')
for (const slug of ['convex-hull-graham-scan', 'convex-hull-jarvis-march', 'convex-hull-quickhull']) test(slug, () => runs(slug, 400, cloud, (points, end) => {
  const hull = end.state.fields[0].corners as P[]
  assert.deepEqual(hull.map(p => letters[points.indexOf(p)]).sort().join(''), said(points), JSON.stringify(points))
  if (hull.length > 2) {
    const turns = hull.map((p, i) => Math.sign(turn(p, hull[(i + 1) % hull.length], hull[(i + 2) % hull.length])))
    assert.equal(new Set(turns).size, 1)
  }
  assert.equal(names(end.note.split(/: | are |from /).at(-1)!), said(points), end.note)
}, true))

test('Delaunay triangulation', async () => {
  const { default: topic } = await import('../src/topics/delaunay-triangulation/algo.ts')
  await runs('delaunay-triangulation', 300, (max, rnd) => {
    for (;;) {
      const points = cloud(max, rnd)
      if (typeof topic.text!.read(topic.text!.show(points), max) !== 'string') return points
    }
  }, (points, end) => {
    const sides = new Set<string>(end.state.cuts.map((c: any) => c.id))
    const has = (i: number, j: number) => sides.has(i < j ? `${i},${j}` : `${j},${i}`)
    const hull = corners(points)
    const middle: P = [hull.reduce((s, p) => s + p[0], 0) / hull.length, hull.reduce((s, p) => s + p[1], 0) / hull.length]
    const area = areaOf([...hull].sort((a, b) => Math.atan2(a[1] - middle[1], a[0] - middle[0]) - Math.atan2(b[1] - middle[1], b[0] - middle[0])))
    // No two sides cross, and every triangle without a point inside has an empty circle.
    const lines = [...sides].map(s => s.split(',').map(i => points[Number(i)]) as Seg)
    for (const [i, j] of pairs(lines.length)) if (touch(lines[i], lines[j])) assert.ok(lines[i].some(p => lines[j].includes(p)))
    let [count, sum] = [0, 0]
    for (let a = 0; a < points.length; a++) for (let b = a + 1; b < points.length; b++) for (let c = b + 1; c < points.length; c++) {
      if (!has(a, b) || !has(b, c) || !has(a, c)) continue
      const three = [points[a], points[b], points[c]]
      if (!turn(points[a], points[b], points[c]) || points.some(p => !three.includes(p) && holds(three, p))) continue
      count++
      sum += Math.abs(areaOf(three))
      const [[ax, ay], [bx, by], [cx, cy]] = three
      const d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by))
      const at: P = [((ax * ax + ay * ay) * (by - cy) + (bx * bx + by * by) * (cy - ay) + (cx * cx + cy * cy) * (ay - by)) / d, ((ax * ax + ay * ay) * (cx - bx) + (bx * bx + by * by) * (ax - cx) + (cx * cx + cy * cy) * (bx - ax)) / d]
      for (const p of points) assert.ok(far(at, p) > far(at, points[a]) - 1e-6, 'a point lies in the circle')
    }
    assert.ok(Math.abs(sum - area) < 1e-6, `${sum} but the hull has ${area} for ${JSON.stringify(points)}`)
    assert.equal(end.counts.Triangles, count)
  })
})

test('range searching with a K-D tree', () => runs('orthogonal-range-searching', 300, (max, rnd): Window => {
  const some = freePoints(pickInt(3, max, rnd), 2, rnd) as P[]
  const [a, b, c, d] = [pickInt(0, 90, rnd), pickInt(0, 90, rnd), pickInt(1, 70, rnd), pickInt(1, 70, rnd)]
  return { points: some, low: [a, b], high: [Math.min(100, a + c), Math.min(100, b + d)] }
}, ({ points, low, high }, end) => {
  const want = points.map((p, i) => (p[0] >= low[0] && p[0] <= high[0] && p[1] >= low[1] && p[1] <= high[1] ? letters[i] : '')).join('')
  assert.equal(names(end.note.split(want.length > 1 ? ' are in' : ' is in')[0].replace('No point', '')), want, end.note)
}, true))

test('point location', async () => {
  const { default: topic } = await import('../src/topics/point-location/algo.ts')
  await runs('point-location', 400, (max, rnd) => {
    const segs: Seg[] = []
    const ends = cloud(8, rnd, 5)
    for (let tries = 0; tries < 60 && segs.length < max; tries++) {
      // Half of the lines join points that are used several times.
      const next = tries % 2 ? randomSegs(1, rnd)[0] : [ends[pickInt(0, ends.length - 1, rnd)], ends[pickInt(0, ends.length - 1, rnd)]] as Seg
      const point: P = [pickInt(0, 100, rnd), pickInt(0, 60, rnd)]
      if (far(...next) && (!segs.length || typeof topic.text!.read(topic.text!.show({ segs: [...segs, next], point }), 99) !== 'string')) segs.push(next)
    }
    return { segs, point: [pickInt(0, 100, rnd), pickInt(0, 60, rnd)] as P }
  }, ({ segs, point: [x, y] }, end) => {
    const xs = segs.flatMap(s => [s[0][0], s[1][0]])
    if (x < Math.min(...xs) || x > Math.max(...xs)) return assert.match(end.note, /outside of the map/)
    // Lines over and under the point. If the point is on a border of strips, the strip on its right counts.
    const at = x === Math.max(...xs) ? x - 1e-4 : x + 1e-4
    const here = segs.map(([a, b], i) => ({ i, high: a[1] + ((x - a[0]) / (b[0] - a[0])) * (b[1] - a[1]), near: a[1] + ((at - a[0]) / (b[0] - a[0])) * (b[1] - a[1]), in: Math.min(a[0], b[0]) < at && at < Math.max(a[0], b[0]) })).filter(s => s.in).sort((s, t) => s.near - t.near)
    const on = here.filter(s => Math.abs(s.high - y) < 1e-9)
    if (on.length) return assert.ok(on.some(s => end.note.includes(`exactly on ${letters[s.i]}.`)), end.note)
    const [under, over] = [here.filter(s => s.high < y).at(-1), here.find(s => s.high > y)]
    if (under && over) assert.ok(end.note.includes(`between ${letters[under.i]} below and ${letters[over.i]} above`), end.note)
    else if (under) assert.ok(end.note.includes(`above all lines of the strip, next to ${letters[under.i]}`), end.note)
    else if (over) assert.ok(end.note.includes(`below all lines of the strip, next to ${letters[over.i]}`), end.note)
    else assert.match(end.note, /empty strip/)
  })
})

test('point in polygon', () => runs('point-in-polygon', 500, (max, rnd) => {
  for (;;) {
    const corners = cloud(Math.min(max, 7), rnd)
    if (isOutline(corners)) return { corners, point: [pickInt(0, 10, rnd) * 10, pickInt(0, 6, rnd) * 10] as P }
  }
}, ({ corners, point }, end: Frame<any>) => {
  // Add up the angles under which the sides are seen: a full circle from inside, and nothing from outside.
  const border = corners.some((a, i) => { const b = corners[(i + 1) % corners.length]; return Math.abs(far(a, point) + far(b, point) - far(a, b)) < 1e-9 })
  const whole = corners.reduce((sum, a, i) => {
    const b = corners[(i + 1) % corners.length]
    const d = Math.atan2(b[1] - point[1], b[0] - point[0]) - Math.atan2(a[1] - point[1], a[0] - point[0])
    return sum + (d > Math.PI ? d - 2 * Math.PI : d <= -Math.PI ? d + 2 * Math.PI : d)
  }, 0)
  assert.equal(end.state.fields[0].tone, border || Math.abs(whole) > 3 ? 'done' : 'red', JSON.stringify({ corners, point }))
}))

test('closest pair', () => runs('closest-pair-of-points', 400, cloud, (points, end) => {
  const least = Math.min(...pairs(points.length).map(([i, j]) => far(points[i], points[j])))
  const [i, j] = /pair is (\w) and (\w)/.exec(end.note)!.slice(1).map(c => letters.indexOf(c))
  assert.ok(Math.abs(far(points[i], points[j]) - least) < 1e-9, end.note)
}))
