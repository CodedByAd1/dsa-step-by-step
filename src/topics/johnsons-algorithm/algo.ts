import type { Topic } from '../../engine/types.ts'
import { drawn, type GraphInput } from '../../engine/graphs.ts'
import { far, film, names, near, type Net, network } from '../../engine/network.ts'

function run(g: GraphInput) {
  const adj = near(g)
  const ids = g.nodes.map(p => p.id)
  const n = ids.length
  const height = new Map(ids.map(id => [id, 0]))
  const length = g.edges.map(e => e[2])
  const table = ids.map(() => ids.map(() => Infinity))
  let changed: string[] = []
  let edge = -1
  let source = -1
  let u = ''
  let phase = 0
  let bad = false
  const over = new Set<string>()
  let dist = new Map<string, number>()
  const { step, counts, frames } = film(g, ['Edges checked', 'Rows filled'], () => ({
    node: id => ({
      tone: bad && changed.includes(id) ? 'red' : id === u ? 'focus' : changed.includes(id) ? 'move' : over.has(id) ? 'done' : 'idle',
      tag: phase === 3 ? '' : phase === 2 ? far(dist.get(id)) : far(height.get(id)),
    }),
    edge: (_a, _b, i) => ({ tone: i === edge ? 'move' : null, text: far(length[i]) }),
    grid: { name: 'distances', rows: ids, cols: ids, cells: table.map((row, r) => row.map((v, c) => ({ text: r < source || phase === 3 || (r === source && over.has(ids[c])) ? far(v) : '', tone: r === source ? (over.has(ids[c]) ? 'focus' : 'look') : v < Infinity ? 'done' : 'dim' }))) },
  }))
  step(1, 'Dijkstra is fast, but it cannot handle negative lengths. So first we change the lengths to get rid of them. Give every node the height 0, shown next to it.')
  for (let round = 1; ; round++) {
    changed = []
    g.edges.forEach(([a, b, w]) => {
      counts['Edges checked']++
      if (height.get(a)! + w >= height.get(b)!) return
      height.set(b, height.get(a)! + w)
      if (!changed.includes(b)) changed.push(b)
    })
    if (!changed.length) break
    if (round > n) {
      bad = true
      step(3, `After ${n} rounds the heights still sink. So there is a negative cycle, and there are no shortest paths. Stop.`)
      return frames
    }
    step(2, `Round ${round} of Bellman-Ford. If an edge from u to v makes height(u) + length smaller than height(v), lower v to that. This lowered ${names(changed.map(id => `${id} to ${far(height.get(id))}`))}.`)
  }
  step(2, 'Now no edge can lower a height any more, so the heights are ready.')
  g.edges.forEach(([a, b, w], i) => {
    edge = i
    length[i] = w + height.get(a)! - height.get(b)!
    const less = height.get(b)!
    step(5, `Edge ${a} to ${b}: new length = ${far(w)} + height of ${a} − height of ${b} = ${w < 0 ? `(${far(w)})` : w} + ${height.get(a)! < 0 ? `(${far(height.get(a))})` : height.get(a)} − ${less < 0 ? `(${far(less)})` : less} = ${length[i]}.`)
  })
  edge = -1
  phase = 2
  step(6, 'No length is negative now. Every path from u to v changed by the same amount, so the shortest path is still the same one. Now run Dijkstra from every node.')
  for (source = 0; source < n; source++) {
    const s = ids[source]
    dist = new Map([[s, 0]])
    over.clear()
    changed = []
    for (;;) {
      const open = ids.filter(id => dist.has(id) && !over.has(id)).sort((p, q) => dist.get(p)! - dist.get(q)!)
      if (!open.length) break
      u = open[0]
      over.add(u)
      const d = dist.get(u)!
      const real = d - height.get(s)! + height.get(u)!
      table[source][ids.indexOf(u)] = real
      changed = []
      for (const { to, i } of adj.get(u)!) {
        counts['Edges checked']++
        if (d + length[i] >= (dist.get(to) ?? Infinity)) continue
        dist.set(to, d + length[i])
        changed.push(to)
      }
      step(8, u === s
        ? `Dijkstra from ${s}. ${s} to itself is 0.${changed.length ? ` Its edges give ${names(changed)} a first distance.` : ' No edge leaves it.'}`
        : `${u} is the closest open node, at ${d} with the new lengths. Undo the change: ${d} − height of ${s} + height of ${u} = ${far(real)}. Write it in row ${s}, column ${u}.`)
    }
    u = ''
    changed = []
    counts['Rows filled']++
  }
  over.clear()
  phase = 3
  g.edges.forEach((e, i) => { length[i] = e[2] })
  step(9, 'All rows are filled. The table shows the shortest distance between any two nodes, for the real lengths. ∞ means there is no path.')
  return frames
}

const topic: Topic<GraphInput, Net> = {
  ...network,
  slug: 'johnsons-algorithm',
  title: 'Johnson’s algorithm',
  input: { kind: 'graph', min: 2, max: 7, phoneMax: 6 },
  graph: { directed: true, number: 'length', low: -99 },
  start: drawn('A 6 14, B 88 12, C 10 92, D 92 90', 'A B 3, B D 1, A C 8, C D 2, D A 2, C B -4', { directed: true }),
  legend: [['focus', 'Being finished'], ['move', 'Just changed'], ['look', 'Row being filled'], ['done', 'Final']],
  pseudo: [
    'johnson(graph)',
    '  height(v) = 0 for every node v',
    '  lower the heights with Bellman-Ford',
    '  if they never settle: negative cycle',
    '  for each edge from u to v of length w',
    '    w = w + height(u) - height(v)',
    '  for each node s',
    '    d = dijkstra(graph, s), new lengths',
    '    dist[s][v] = d(v) - height(s) + height(v)',
    '  return dist',
  ],
  run,
}
export default topic
