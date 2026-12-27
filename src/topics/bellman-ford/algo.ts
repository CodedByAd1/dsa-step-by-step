import type { Topic } from '../../engine/types.ts'
import { drawn, type GraphInput } from '../../engine/graphs.ts'
import { far, film, names, type Net, network, tapStart } from '../../engine/network.ts'
import { plural } from '../../engine/record.ts'

function run(g: GraphInput) {
  const n = g.nodes.length
  const dist = new Map([[g.start, 0]])
  const via = new Map<string, { from: string; i: number }>()
  // An edge without a direction works both ways.
  const edges = g.edges.flatMap(([a, b, w], i) => (g.directed ? [{ a, b, w, i }] : [{ a, b, w, i }, { a: b, b: a, w, i }]))
  let now: typeof edges[number] | null = null
  let improved = false
  let round = 0
  let loop: string[] = []
  const onLoop = (i: number) => loop.some(id => via.get(id)!.i === i)
  const { step, counts, frames } = film(g, ['Edges checked', 'Distances improved'], () => ({
    node: id => ({ tone: loop.includes(id) ? 'red' : id === now?.a ? 'focus' : id === now?.b ? (improved ? 'move' : 'look') : dist.has(id) ? 'done' : 'idle', tag: far(dist.get(id)) }),
    edge: (_a, _b, i) => ({ tone: loop.length && onLoop(i) ? 'red' : i === now?.i ? 'look' : [...via.values()].some(e => e.i === i) ? 'done' : null, text: far(g.edges[i][2]) }),
    rows: [{ name: `Edges to check${round ? `, round ${round}` : ''}`, items: edges.map((e, k) => ({ id: `b${k}`, text: `${e.a}${e.b}`, tone: e === now ? (improved ? 'move' : 'look') : now && k < edges.indexOf(now) ? 'soft' : 'idle' })), room: edges.length, chars: 2 }],
  }))
  step(1, `Start at ${g.start}. Its distance is 0. Every other distance is unknown, shown as ∞.`)
  /** Returns the last node that got a shorter distance. */
  const pass = (last: boolean) => {
    let changed = ''
    for (const e of edges) {
      now = e
      counts['Edges checked']++
      const d = dist.get(e.a)
      const old = dist.get(e.b)
      if (d === undefined) {
        step(4, `Edge ${e.a} to ${e.b}. ${e.a} has no distance yet, so this edge cannot help now.`)
        continue
      }
      const next = d + e.w
      const sum = `Edge ${e.a} to ${e.b}: ${far(d)} ${e.w < 0 ? '−' : '+'} ${Math.abs(e.w)} = ${far(next)}.`
      if (old !== undefined && next >= old) {
        step(last ? 7 : 4, `${sum} That is not shorter than ${far(old)}, so nothing changes.`)
        continue
      }
      dist.set(e.b, next)
      via.set(e.b, { from: e.a, i: e.i })
      improved = true
      changed = e.b
      if (last) return changed
      counts['Distances improved']++
      step(5, `${sum} That is ${old === undefined ? `the first distance for ${e.b}` : `shorter than ${far(old)}`}. Write it next to ${e.b}.`)
      improved = false
    }
    now = null
    return changed
  }
  for (round = 1; round < n; round++) {
    step(2, round === 1 ? `Round 1. Check every edge once. A shortest path has at most ${plural(n - 1, 'edge')}, so ${n - 1} rounds are always enough.` : `Round ${round}. Some distances changed in the last round, so check every edge again.`)
    if (!pass(false)) {
      const lost = g.nodes.filter(p => !dist.has(p.id)).map(p => p.id)
      step(6, `Round ${round} changed nothing, so all distances are final. The green edges are the shortest paths from ${g.start}.${lost.length ? ` There is no path to ${names(lost)}.` : ''}`)
      return frames
    }
  }
  step(7, `${plural(n - 1, 'round')} ${n === 2 ? 'is' : 'are'} done. One more round shows if there is a negative cycle. If any distance still gets shorter, there is one.`)
  const last = pass(true)
  if (last) {
    // After n steps back we are surely on the cycle itself.
    let x = last
    for (let k = 0; k < n; k++) x = via.get(x)!.from
    for (let y = x; !loop.length || y !== x; y = via.get(y)!.from) loop.unshift(y)
    now = null
    improved = false
    step(8, `${last} still got shorter. So the red cycle through ${names(loop)} has a negative total. Each trip round it makes the way shorter, and there is no shortest path.`)
  } else step(9, `Nothing changed, so there is no negative cycle. The green edges are the shortest paths from ${g.start}.`)
  return frames
}

const topic: Topic<GraphInput, Net> = {
  ...network,
  ...tapStart,
  slug: 'bellman-ford',
  title: 'Bellman-Ford',
  input: { ...network.input, max: 8, phoneMax: 7 },
  graph: { directed: true, number: 'length', low: -99, ends: ['Start from'] },
  start: drawn('A 4 48, B 34 6, C 32 92, D 68 8, E 70 90, F 98 46', 'D F 2, B D 5, C B -3, A B 6, A C 7, C E 4, E D -2, E F 5', { directed: true }),
  legend: [['focus', 'Edge starts here'], ['look', 'Edge being checked'], ['move', 'Distance just improved'], ['done', 'Has a distance'], ['red', 'Negative cycle']],
  pseudo: [
    'bellmanFord(edges, start)',
    '  dist = infinity for all, dist(start) = 0',
    '  repeat n - 1 times',
    '    for each edge from u to v of length w',
    '      if dist(u) + w < dist(v)',
    '        dist(v) = dist(u) + w',
    '    if nothing changed, return dist',
    '  if any edge can still make dist shorter',
    '    there is a negative cycle',
    '  return dist',
  ],
  run,
}
export default topic
