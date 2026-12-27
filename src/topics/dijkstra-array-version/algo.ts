import type { Topic } from '../../engine/types.ts'
import { drawn, type GraphInput } from '../../engine/graphs.ts'
import { far, film, names, near, type Net, network, tapStart } from '../../engine/network.ts'

function run(g: GraphInput) {
  const adj = near(g)
  const ids = g.nodes.map(p => p.id)
  const dist = new Map([[g.start, 0]])
  const via = new Map<string, number>()
  const finished = new Set<string>()
  let u = ''
  let v = ''
  let edge = -1
  let improved = false
  let scan = false
  const tone = (id: string) => (id === u ? 'focus' : id === v ? (improved ? 'move' : 'look') : finished.has(id) ? 'done' : scan && dist.has(id) ? 'look' : 'idle')
  const { step, counts, frames } = film(g, ['Edges checked', 'Array places read'], () => ({
    node: id => ({ tone: tone(id), tag: far(dist.get(id)) }),
    edge: (_a, _b, i) => ({ tone: i === edge ? 'look' : [...via.values()].includes(i) ? 'done' : null, text: String(g.edges[i][2]) }),
    rows: [{ name: 'Array of distances', items: ids.map(id => ({ id, text: `${id} ${far(dist.get(id))}`, tone: tone(id) })), room: ids.length, chars: 4 }],
  }))
  step(2, `Start at ${g.start}. Its distance is 0. Every other distance is unknown, shown as ∞.`)
  for (;;) {
    const open = ids.filter(id => !finished.has(id) && dist.has(id)).sort((p, q) => dist.get(p)! - dist.get(q)! || (p < q ? -1 : 1))
    counts['Array places read'] += ids.length
    if (!open.length) break
    scan = true
    u = open[0]
    const d = dist.get(u)!
    step(4, `Read all ${ids.length} places of the array. ${open.length > 1 ? `Among the unfinished nodes, ${names(open.slice().sort())}, the smallest distance is ${d}, at ${u}.` : `Only ${u} has a distance and is not finished. Its distance is ${d}.`}`)
    scan = false
    finished.add(u)
    step(6, `Mark ${u} as finished. All other nodes are at least as far away, so no shorter path to ${u} is possible.`)
    for (const { to, w, i } of adj.get(u)!) {
      v = to
      edge = i
      counts['Edges checked']++
      const old = dist.get(to)
      const next = d + w
      const cost = `Going to ${to} through ${u} costs ${d} + ${w} = ${next}.`
      if (old === undefined || next < old) {
        dist.set(to, next)
        via.set(to, i)
        improved = true
        step(9, `${cost} That is ${old === undefined ? 'the first path we have found' : `shorter than ${old}`}, so write it into the array.`)
        improved = false
      } else step(8, `${cost} That is not shorter than ${old}, so nothing changes.`)
    }
    u = v = ''
    edge = -1
  }
  const lost = ids.filter(id => !finished.has(id))
  step(5, `No unfinished node has a distance, so we are done. The green lines are the shortest paths from ${g.start}.${lost.length ? ` There is no path to ${names(lost)}.` : ''}`)
  return frames
}

const topic: Topic<GraphInput, Net> = {
  ...network,
  ...tapStart,
  slug: 'dijkstra-array-version',
  title: 'Dijkstra with an array',
  graph: { number: 'length', ends: ['Start from'] },
  start: drawn('A 4 45, B 30 6, C 32 90, D 50 48, E 72 4, F 74 92, G 97 46', 'A B 7, A C 3, B D 2, C D 2, B E 6, C F 8, D E 8, D F 4, E G 1, F G 5'),
  legend: [['focus', 'The closest unfinished node'], ['look', 'Being checked'], ['move', 'Distance just improved'], ['done', 'Finished']],
  pseudo: [
    'dijkstra(graph, start)',
    '  distance of every node = infinity',
    '  distance of start = 0',
    '  repeat',
    '    u = unfinished node, smallest distance',
    '    if there is none, stop',
    '    mark u as finished',
    '    for each edge from u to v of length w',
    '      if distance of u + w < distance of v',
    '        distance of v = distance of u + w',
  ],
  run,
}
export default topic
