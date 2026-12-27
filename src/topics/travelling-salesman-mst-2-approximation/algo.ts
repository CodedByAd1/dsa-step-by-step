import type { Topic } from '../../engine/types.ts'
import { apart, pointed, short } from '../../engine/geometry.ts'
import type { P, Plane } from '../../engine/plane.ts'
import { recorder } from '../../engine/record.ts'
import { letter } from '../../engine/table.ts'
import { around, link, shortestTour, spanning, trip } from '../../engine/tour.ts'

function run(points: P[]) {
  const n = points.length
  const edges = spanning(points)
  const tree = () => edges.slice(0, grown)
  let grown = 0
  const order: number[] = []
  let closed = false
  let best: number[] = []
  let skipped: [number, number][] = []
  const { step, counts, frames } = recorder(['Tree length', 'Tour length'], (): Plane => ({
    top: 60,
    cuts: [
      ...tree().map((e, i) => link(points, e, order.length ? 'line' : i === grown - 1 && grown < n - 1 ? 'look' : 'focus', { width: order.length ? 2 : 4 })),
      ...skipped.map((e, i) => link(points, e, 'move', { id: `way${i}`, dash: true, width: 2 })),
      ...(best.length ? trip(points, best, 'red', true, { dash: true, width: 2 }).map(c => ({ ...c, id: `best${c.id}` })) : []),
      ...(order.length ? trip(points, order, 'done', closed, { width: 4 }) : []),
    ],
    spots: points.map((p, i) => ({ p, name: letter(i), tone: i === order.at(-1) && !closed ? 'look' : order.includes(i) ? 'done' : !order.length && (i === 0 || tree().some(e => e.includes(i))) ? 'focus' : 'idle' })),
    rows: [{ name: 'order of the visits', room: n + 1, items: [...order, ...(closed ? [order[0]] : [])].map((v, i) => ({ id: `o${i}`, text: letter(v), tone: i === order.length - 1 && !closed ? 'look' as const : 'done' as const })) }],
  }))
  step(0, `Visit all ${n} towns and come back, on a short way. The shortest tour is hard to find. We want a good one quickly, with the help of a tree.`)
  edges.forEach(([a, b], i) => {
    grown++
    counts['Tree length'] = Math.round((counts['Tree length'] + apart(points[a], points[b])) * 1000) / 1000
    step(1, `${i ? '' : 'First join all towns with as little road as possible. '}The nearest new town is ${letter(b)}, next to ${letter(a)}. ${i === n - 2 ? `The tree is ready. Its length is ${short(counts['Tree length'])}.` : `Add this road of length ${short(apart(points[a], points[b]))}.`}`)
  })
  const size = counts['Tree length']
  counts['Tree length'] = Number(short(size))
  step(2, `Walking around the whole tree uses each road twice, and is ${short(2 * size)} long. The shortest tour is longer than the tree: without one road, it would join all towns, too.`)
  const kids = points.map((_, v) => edges.filter(e => e[0] === v).map(e => e[1]))
  const up = points.map((_, v) => edges.find(e => e[1] === v)?.[0] ?? -1)
  let long = 0
  const visit = (v: number) => {
    const before = order.at(-1)
    order.push(v)
    if (before === undefined) step(3, `Now walk around the tree, starting at ${letter(v)}. But visit each town only once, and go straight to the next new one.`)
    else {
      long += apart(points[before], points[v])
      counts['Tour length'] = Number(short(long))
      // The way in the tree that this straight road replaces.
      const back: number[] = []
      for (let u = before; u !== up[v]; u = up[u]) back.push(u)
      skipped = back.map(u => [up[u], u])
      step(3, back.length
        ? `${letter(before)} has no new town below it. The tree would lead back over ${[...back.slice(1), up[v]].map(letter).join(', ')}. Go straight to ${letter(v)}: that is never longer.`
        : `${letter(v)} hangs directly on ${letter(before)}, so follow the road of the tree.`)
      skipped = []
    }
    kids[v].forEach(visit)
  }
  visit(0)
  long += apart(points[order[n - 1]], points[0])
  counts['Tour length'] = Number(short(long))
  closed = true
  step(4, `All towns are visited, so go back from ${letter(order[n - 1])} to ${letter(0)}. The tour is ${short(long)} long. That is at most twice the tree, so it is less than twice the shortest tour.`)
  const right = shortestTour(points)
  const least = around(points, right)
  if (long - least < 0.05) step(4, `How good is it? We compared it with the shortest tour, found by a slow method. It is also ${short(least)} long, so ours is as short as possible.`)
  else {
    best = right
    step(4, `How good is it? The red tour is the shortest one, found by a slow method: ${short(least)}. Ours is ${Math.max(1, Math.round((long / least - 1) * 100))} % longer. The limit is 100 %.`)
  }
  return frames
}

const topic: Topic<P[], Plane> = {
  ...pointed(10, 10),
  slug: 'travelling-salesman-mst-2-approximation',
  title: 'Salesman with a spanning tree',
  legend: [['focus', 'Tree'], ['move', 'Way we skip'], ['done', 'Our tour'], ['red', 'Shortest tour']],
  pseudo: [
    'shortTour(towns)',
    '  T = minimum spanning tree of the towns',
    '  // around T: twice its length',
    '  visit the towns of T in preorder',
    '  return this order, and back to the start',
  ],
  run,
}
export default topic
