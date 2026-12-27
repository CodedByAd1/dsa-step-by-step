import type { Topic } from '../../engine/types.ts'
import { apart, pointed, short } from '../../engine/geometry.ts'
import { names } from '../../engine/network.ts'
import type { P, Plane } from '../../engine/plane.ts'
import { recorder } from '../../engine/record.ts'
import { letter } from '../../engine/table.ts'
import { around, link, shortestTour, spanning, trip } from '../../engine/tour.ts'

/** Joins all these towns in pairs with the least length, by trying all ways. */
function pairing(points: P[], odd: number[]): { pairs: [number, number][]; long: number } {
  if (!odd.length) return { pairs: [], long: 0 }
  const [a, ...rest] = odd
  let best = { pairs: [] as [number, number][], long: Infinity }
  for (const b of rest) {
    const tail = pairing(points, rest.filter(v => v !== b))
    const long = tail.long + apart(points[a], points[b])
    if (long < best.long) best = { pairs: [[a, b], ...tail.pairs], long }
  }
  return best
}
/** A walk that uses every road exactly once and comes back. */
function circuit(edges: [number, number][]) {
  const left = edges.slice()
  const stack = [0]
  const out: number[] = []
  while (stack.length) {
    const u = stack.at(-1)!
    const i = left.findIndex(e => e.includes(u))
    if (i < 0) out.push(stack.pop()!)
    else {
      const [[a, b]] = left.splice(i, 1)
      stack.push(a === u ? b : a)
    }
  }
  return out.reverse()
}

function run(points: P[]) {
  const n = points.length
  const all = spanning(points)
  let tree: [number, number][] = []
  let odd: number[] = []
  const pairs: [number, number][] = []
  let walk: number[] = []
  let gone: number[] = []
  let order: number[] = []
  let best: number[] = []
  const { step, counts, frames } = recorder(['Tree length', 'Pairs length', 'Tour length'], (): Plane => ({
    top: 60,
    cuts: [
      ...tree.map(e => link(points, e, order.length ? 'line' : 'focus', { width: order.length ? 2 : 4 })),
      ...pairs.map(e => link(points, e, order.length ? 'line' : 'move', { id: `m${e}`, dash: true, width: order.length ? 2 : 4 })),
      ...(best.length ? trip(points, best, 'red', true, { dash: true, width: 2 }).map(c => ({ ...c, id: `best${c.id}` })) : []),
      ...(order.length ? trip(points, order, 'done', true, { width: 4 }) : []),
    ],
    spots: points.map((p, i) => ({ p, name: letter(i), tone: order.length ? 'done' : odd.includes(i) ? (pairs.some(e => e.includes(i)) ? 'move' : 'look') : tree.length ? 'focus' : 'idle' })),
    rows: [{ name: order.length ? 'tour' : 'walk over all roads', room: n + 5, items: (order.length ? [...order, order[0]] : walk).map((v, i) => ({ id: `o${i}`, text: letter(v), tone: order.length ? 'done' as const : gone.includes(i) ? 'red' as const : 'idle' as const })) }],
  }))
  const show = (name: string, v: number) => { counts[name] = Number(short(v)) }
  step(0, `Visit all ${n} towns and come back, on a short way. The method of Christofides also starts with a tree, but it wastes less than walking around it.`)
  tree = all
  const long = all.reduce((sum, [a, b]) => sum + apart(points[a], points[b]), 0)
  show('Tree length', long)
  step(1, `First join all towns with as little road as possible. This minimum spanning tree has length ${short(long)}, and it is shorter than any tour.`)
  odd = points.map((_, v) => v).filter(v => tree.filter(e => e.includes(v)).length % 2)
  step(2, `A walk that uses each road once needs an even number of roads at each town. These towns have an odd number: ${names(odd.map(letter))}. Their number is always even.`)
  const match = pairing(points, odd)
  let sum = 0
  for (const e of match.pairs) {
    pairs.push(e)
    sum += apart(points[e[0]], points[e[1]])
    show('Pairs length', sum)
    const last = pairs.length === match.pairs.length
    step(3, `${pairs.length === 1 ? 'Join the odd towns in pairs, with the least total length. ' : ''}${letter(e[0])} and ${letter(e[1])} belong together, ${short(apart(points[e[0]], points[e[1]]))} apart.${last ? ` All pairs together have length ${short(sum)}. That is at most half of the shortest tour.` : ''}`)
  }
  walk = circuit([...tree, ...pairs])
  step(4, `Now every town has an even number of roads. So there is a walk that uses each road exactly once and comes back: ${walk.map(letter).join('')}. Its length is ${short(long + sum)}.`)
  gone = walk.map((_, i) => i).filter(i => i < walk.length - 1 && walk.indexOf(walk[i]) < i)
  if (gone.length) step(5, `Some towns come more than once. Leave out ${names(gone.map(i => letter(walk[i])))} at the red places, and go straight to the next town. That is never longer.`)
  else step(5, 'No town comes twice, so the walk is a tour already. Nothing has to be left out.')
  order = walk.filter((v, i) => walk.indexOf(v) === i)
  const tour = around(points, order)
  show('Tour length', tour)
  step(6, `The tour has length ${short(tour)}. The tree is shorter than the shortest tour, and the pairs are at most half of it. So our tour is less than 1.5 times as long as the shortest.`)
  const right = shortestTour(points)
  const least = around(points, right)
  if (tour - least < 0.05) step(6, `How good is it? We compared it with the shortest tour, found by a slow method. It is also ${short(least)} long, so ours is as short as possible.`)
  else {
    best = right
    step(6, `How good is it? The red tour is the shortest one, found by a slow method: ${short(least)}. Ours is ${Math.max(1, Math.round((tour / least - 1) * 100))} % longer. The limit is 50 %.`)
  }
  return frames
}

const topic: Topic<P[], Plane> = {
  ...pointed(10, 10),
  slug: 'travelling-salesman-christofides',
  title: 'Salesman by Christofides',
  legend: [['focus', 'Tree'], ['look', 'Odd'], ['move', 'Pairs'], ['done', 'Our tour'], ['red', 'Shortest tour']],
  pseudo: [
    'christofides(towns)',
    '  T = minimum spanning tree of the towns',
    '  odd = towns with an odd number of roads',
    '  M = shortest way to pair up all of odd',
    '  W = walk over each road of T and M once',
    '  leave out towns that W visited before',
    '  return W   // at most 1.5 x shortest',
  ],
  run,
}
export default topic
