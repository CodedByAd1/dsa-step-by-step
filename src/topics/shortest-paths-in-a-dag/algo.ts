import type { Topic } from '../../engine/types.ts'
import { drawn, type GraphInput } from '../../engine/graphs.ts'
import { chips, far, film, names, near, type Net, network, tapStart } from '../../engine/network.ts'

function run(g: GraphInput) {
  const adj = near(g)
  const n = g.nodes.length
  const waiting = new Map(g.nodes.map(p => [p.id, g.edges.filter(e => e[1] === p.id).length]))
  const order = g.nodes.map(p => p.id).filter(id => !waiting.get(id))
  for (const u of order) for (const { to } of adj.get(u)!) { waiting.set(to, waiting.get(to)! - 1); if (!waiting.get(to)) order.push(to) }
  const dist = new Map<string, number>()
  const via = new Map<string, number>()
  const over = new Set<string>()
  let u = ''
  let v = ''
  let edge = -1
  let fresh = false
  const { step, counts, frames } = film(g, ['Edges checked', 'Distances improved'], () => ({
    node: id => ({ tone: id === u ? 'focus' : id === v ? (fresh ? 'move' : 'look') : over.has(id) ? 'done' : 'idle', tag: far(dist.get(id)) }),
    edge: (_a, b, i) => ({ tone: i === edge ? 'look' : via.get(b) === i ? 'done' : null, text: far(g.edges[i][2]) }),
    rows: [{ name: 'Topological order', items: chips(order.length < n ? [] : order, id => (id === u ? 'focus' : over.has(id) ? 'done' : 'idle')), room: n }],
  }))
  if (order.length < n) {
    step(1, 'These arrows form a cycle, so there is no topological order. This method works only without cycles. Turn one arrow round, or use Bellman-Ford.')
    return frames
  }
  step(1, `Put the nodes in topological order: ${order.join(', ')}. Every arrow goes from left to right in this list.`)
  dist.set(g.start, 0)
  step(2, `The distance of the start, ${g.start}, is 0. Every other distance is unknown, shown as ∞.`)
  for (const x of order) {
    u = x
    const d = dist.get(x)
    if (d === undefined) {
      step(4, `${x} is next in the order, but it cannot be reached from ${g.start}. Skip it.`)
      over.add(x)
      continue
    }
    step(3, `${x} is next in the order. All arrows into ${x} have been used already, so its distance ${far(d)} is final.`)
    over.add(x)
    for (const { to, w, i } of adj.get(x)!) {
      v = to
      edge = i
      counts['Edges checked']++
      const old = dist.get(to)
      const next = d + w
      const sum = `${far(d)} ${w < 0 ? '−' : '+'} ${Math.abs(w)} = ${far(next)}`
      if (old === undefined || next < old) {
        dist.set(to, next)
        via.set(to, i)
        fresh = true
        counts['Distances improved']++
        step(7, `Going to ${to} through ${x} costs ${sum}. That is ${old === undefined ? 'the first path we have found' : `shorter than ${far(old)}`}, so write it down.`)
      } else step(6, `Going to ${to} through ${x} costs ${sum}. That is not shorter than ${far(old)}, so nothing changes.`)
      fresh = false
      v = ''
      edge = -1
    }
  }
  u = ''
  const lost = order.filter(id => !dist.has(id))
  step(8, `Every node had its turn once, so we are done. The green arrows are the shortest paths from ${g.start}.${lost.length ? ` There is no path to ${names(lost)}.` : ''}`)
  return frames
}

const topic: Topic<GraphInput, Net> = {
  ...network,
  ...tapStart,
  slug: 'shortest-paths-in-a-dag',
  title: 'Shortest paths in a DAG',
  graph: { directed: true, shape: 'ordered', number: 'length', low: -99, ends: ['Start from'] },
  start: drawn('A 4 46, B 28 8, C 30 90, D 54 44, E 76 6, F 76 92, G 98 46', 'A B 4, A C 2, B D 5, C D 3, B E 7, C F 9, D E −2, D F 1, E G 3, F G 6'.replace('−', '-'), { directed: true }),
  legend: [['focus', 'Its turn now'], ['look', 'Edge being checked'], ['move', 'Distance just improved'], ['done', 'Final']],
  pseudo: [
    'dagShortestPaths(graph, start)',
    '  put the nodes in topological order',
    '  dist = infinity for all, dist(start) = 0',
    '  for each node u in this order',
    '    if u cannot be reached, skip it',
    '    for each edge from u to v of length w',
    '      if dist(u) + w < dist(v)',
    '        dist(v) = dist(u) + w',
    '  return dist',
  ],
  run,
}
export default topic
