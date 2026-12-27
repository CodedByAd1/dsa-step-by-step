import type { Topic } from '../../engine/types.ts'
import { drawn, type GraphInput } from '../../engine/graphs.ts'
import { film, type Net, network } from '../../engine/network.ts'
import { plural } from '../../engine/record.ts'

function run(g: GraphInput) {
  /** The first name of the group that each node is in. */
  const group = new Map(g.nodes.map(p => [p.id, p.id]))
  const sorted = g.edges.map((e, i) => ({ i, a: e[0], b: e[1], w: e[2] }))
  const tree = new Set<number>()
  const dropped = new Set<number>()
  let now = -1
  let total = 0
  const { step, counts, frames } = film(g, ['Edges looked at', 'Total length'], () => {
    counts['Total length'] = total
    return {
      node: id => ({ tone: now >= 0 && g.edges[now].includes(id) ? 'look' : g.edges.some((e, i) => tree.has(i) && e.includes(id)) ? 'done' : 'idle', tag: group.get(id) }),
      edge: (_a, _b, i) => ({ tone: i === now ? 'look' : tree.has(i) ? 'done' : null, dash: dropped.has(i), text: String(g.edges[i][2]) }),
      rows: [{ name: 'Edges', items: sorted.map(e => ({ id: `k${e.i}`, text: `${e.a}${e.b} ${e.w}`, tone: e.i === now ? 'look' : tree.has(e.i) ? 'done' : dropped.has(e.i) ? 'dim' : 'idle' })), room: g.edges.length, chars: 5 }],
    }
  })
  step(1, 'We want to join all nodes with as little length as possible. At first every node is a group of its own. The letter next to a node names its group.')
  sorted.sort((p, q) => p.w - q.w || p.i - q.i)
  step(2, `Sort the ${plural(sorted.length, 'edge')}, shortest first. We will look at each one once, in this order.`)
  for (const { i, a, b, w } of sorted) {
    if (tree.size === g.nodes.length - 1) break
    now = i
    counts['Edges looked at']++
    const [p, q] = [group.get(a)!, group.get(b)!].sort()
    if (p === q) {
      step(4, `${a} to ${b}, length ${w}. Both are already in group ${p}, so there is a path between them. This edge would close a cycle. Leave it out.`)
      dropped.add(i)
      continue
    }
    step(4, `${a} to ${b}, length ${w}. ${a} is in group ${group.get(a)} and ${b} is in group ${group.get(b)}. The edge joins two groups, so we want it.`)
    tree.add(i)
    total += w
    for (const [id, of] of group) if (of === q) group.set(id, p)
    step(5, `Take the edge. Groups ${p} and ${q} are now one group, called ${p}. The total length is ${total}.`)
  }
  now = -1
  const parts = new Set(group.values()).size
  step(6, parts > 1 ? `Every edge has been looked at, but there are still ${parts} groups. The graph is not connected, so each part gets its own tree. The total length is ${total}.` : `All nodes are in one group, so we can stop. The green edges are a minimum spanning tree: ${plural(tree.size, 'edge')} with the total length ${total}.`)
  return frames
}

const topic: Topic<GraphInput, Net> = {
  ...network,
  slug: 'kruskals-algorithm',
  title: 'Kruskal’s algorithm',
  graph: { number: 'length' },
  start: drawn('A 4 45, B 30 6, C 32 90, D 50 48, E 72 4, F 74 92, G 97 46', 'A B 7, A C 3, B D 2, C D 4, B E 6, C F 8, D E 9, D F 5, E G 1, F G 10'),
  legend: [['look', 'Edge being checked'], ['done', 'In the tree'], ['dim', 'Left out']],
  pseudo: [
    'kruskal(graph)',
    '  every node is a group of its own',
    '  sort the edges, shortest first',
    '  for each edge from u to v',
    '    if u and v are in different groups',
    '      add the edge, join the two groups',
    '  return the added edges',
  ],
  run,
}
export default topic
