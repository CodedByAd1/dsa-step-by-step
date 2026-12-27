import { apart, path } from './geometry.ts'
import type { Cut, P } from './plane.ts'
import { letter } from './table.ts'

/** A minimum spanning tree, found with Prim's algorithm from the first point. Each edge leads from the tree to a new point. */
export function spanning(points: P[]) {
  const edges: [from: number, to: number][] = []
  const inside = new Set([0])
  while (inside.size < points.length) {
    let best: [number, number] | null = null
    for (const u of inside) for (let v = 0; v < points.length; v++) if (!inside.has(v) && (!best || apart(points[u], points[v]) < apart(points[best[0]], points[best[1]]))) best = [u, v]
    edges.push(best!)
    inside.add(best![1])
  }
  return edges
}
/** The length of a round trip. */
export const around = (points: P[], order: number[]) => order.reduce((sum, v, i) => sum + apart(points[v], points[order[(i + 1) % order.length]]), 0)

/** The shortest round trip, by Held and Karp. Good for about 12 points. */
export function shortestTour(points: P[]) {
  const n = points.length
  // best[set][v]: the shortest way from point 0 through all points of the set, ending at v.
  const best = Array.from({ length: 1 << n }, () => Array(n).fill(Infinity) as number[])
  const from = Array.from({ length: 1 << n }, () => Array(n).fill(-1) as number[])
  best[1][0] = 0
  for (let set = 1; set < 1 << n; set += 2) for (let u = 0; u < n; u++) if (best[set][u] < Infinity) for (let v = 1; v < n; v++) if (!(set & (1 << v))) {
    const [next, way] = [set | (1 << v), best[set][u] + apart(points[u], points[v])]
    if (way < best[next][v]) [best[next][v], from[next][v]] = [way, u]
  }
  let set = (1 << n) - 1
  let v = 0
  for (let u = 1; u < n; u++) if (!v || best[set][u] + apart(points[u], points[0]) < best[set][v] + apart(points[v], points[0])) v = u
  const order: number[] = []
  while (v >= 0) {
    order.push(v)
    const before = from[set][v]
    set &= ~(1 << v)
    v = before
  }
  return order.reverse()
}

export const link = (points: P[], [a, b]: [number, number], tone: Cut['tone'], more: Partial<Cut> = {}): Cut => ({ id: `${letter(a)}-${letter(b)}`, from: points[a], to: points[b], tone, width: 3, ...more })
/** The lines of a trip in this order. */
export const trip = (points: P[], order: number[], tone: Cut['tone'], closed: boolean, more: Partial<Cut> = {}) =>
  path(order.map(i => points[i]), order.map(letter), tone, closed, more).map((c, i) => ({ ...c, id: `trip${i}` }))
