import type { Topic } from '../../engine/types.ts'
import { drawn, type GraphInput, reach } from '../../engine/graphs.ts'
import { film, names, near, type Net, type NetEdge, network, tapStart } from '../../engine/network.ts'
import { plural } from '../../engine/record.ts'

/** Any loop of the graph, as the edges on it. */
function anyCycle(g: GraphInput): number[] {
  const adj = near(g)
  const seen = new Set<string>()
  const way: { at: string; i: number }[] = []
  const walk = (u: string, by: number): number[] => {
    seen.add(u)
    way.push({ at: u, i: by })
    for (const { to, i } of adj.get(u)!) {
      if (i === by) continue
      const from = way.findIndex(w => w.at === to)
      if (from >= 0) return [...way.slice(from + 1).map(w => w.i), i]
      const found = seen.has(to) ? [] : walk(to, i)
      if (found.length) return found
    }
    way.pop()
    return []
  }
  for (const n of g.nodes) if (!seen.has(n.id)) { const found = walk(n.id, -1); if (found.length) return found }
  return []
}

function run(g: GraphInput) {
  const adj = near(g)
  const s = g.start
  const mine = adj.get(s)!
  const degree = (id: string) => adj.get(id)!.length
  let nodes = new Set<string>()
  let edges = new Set<number>()
  let tags = (_: string) => ''
  let directed = false
  let numbers = false
  let more: NetEdge[] = []
  const { step, frames } = film(g, [], () => ({
    directed, more,
    node: id => ({ tone: id === s && nodes.has(s) ? 'focus' : nodes.has(id) ? 'look' : 'idle', tag: tags(id) }),
    edge: (_a, _b, i) => ({ tone: edges.has(i) ? 'look' : null, text: numbers ? String(g.edges[i][2]) : undefined }),
  }))
  const show = (ids: Iterable<string>, lines: Iterable<number> = []) => { nodes = new Set(ids); edges = new Set(lines) }

  show(g.nodes.map(n => n.id))
  step(0, `A graph is made of points and lines. Each point is a node, also called a vertex. This graph has ${plural(g.nodes.length, 'node')}.`)
  show([], g.edges.map((_, i) => i))
  step(1, `Each line between two nodes is an edge. This graph has ${plural(g.edges.length, 'edge')}. An edge can be a road, a cable or a friendship.`)
  show([s, ...mine.map(e => e.to)], mine.map(e => e.i))
  step(2, mine.length ? `${names(mine.map(e => e.to))} ${mine.length === 1 ? 'is the only neighbour' : 'are the neighbours'} of ${s}, because an edge joins them to ${s}.` : `${s} has no neighbours. No edge touches it, so it is an isolated node.`)
  tags = id => String(degree(id))
  step(3, `The degree of a node is the number of its edges. ${s} has degree ${degree(s)}. The numbers next to the nodes show every degree. Together they make ${2 * g.edges.length}, which is twice the ${plural(g.edges.length, 'edge')}, because each edge has two ends.`)
  tags = () => ''

  // The way to the node that is most steps away.
  const steps = reach(g, s)
  const [goal, length] = [...steps].reduce((best, e) => (e[1] > best[1] ? e : best))
  const path = [goal]
  const used: number[] = []
  while (path[0] !== s) {
    const back = adj.get(path[0])!.find(e => steps.get(e.to) === steps.get(path[0])! - 1)!
    path.unshift(back.to)
    used.push(back.i)
  }
  show(path, used)
  step(4, length ? `A path is a walk along edges that visits no node twice. ${path.join(', ')} is a path. It has ${plural(length, 'edge')}, so its length is ${length}.` : `A path is a walk along edges. From ${s} there is nowhere to go, so its only path is ${s} itself.`)
  const loop = anyCycle(g)
  show(loop.flatMap(i => g.edges[i].slice(0, 2) as string[]), loop)
  step(5, loop.length ? `A cycle is a walk that ends where it began and uses no edge twice. The yellow edges make a cycle of length ${loop.length}.` : 'A cycle is a walk that ends where it began and uses no edge twice. This graph has none. A connected graph without a cycle is a tree.')
  show(steps.keys())
  const missing = g.nodes.filter(n => !steps.has(n.id)).map(n => n.id)
  step(6, missing.length ? `From ${s} there is no path to ${names(missing)}. So this graph is not connected. It falls into separate parts, called components.` : `Every node can be reached from ${s}. So this graph is connected: there is a path between any two nodes.`)

  numbers = true
  show([], g.edges.map((_, i) => i))
  step(7, `In a weighted graph each edge has a number, such as a distance, a price or a time. ${g.edges[0][0]} to ${g.edges[0][1]} has the weight ${g.edges[0][2]}.`)
  numbers = false
  directed = true
  const out = g.edges.flatMap((e, i) => (e[0] === s ? [i] : []))
  const into = g.edges.flatMap((e, i) => (e[1] === s ? [i] : []))
  step(8, `In a directed graph each edge is an arrow and works in one direction only. Here you can go from ${g.edges[0][0]} to ${g.edges[0][1]}, but not back along the same edge. One-way streets and web links are like this.`)
  show([s], [...out, ...into])
  step(9, `Now each node has two degrees. ${plural(out.length, 'arrow')} ${out.length === 1 ? 'leaves' : 'leave'} ${s}, so its out-degree is ${out.length}. ${plural(into.length, 'arrow')} ${into.length === 1 ? 'points' : 'point'} at it, so its in-degree is ${into.length}.`)
  directed = false
  const [a, b] = g.edges[0]
  more = [{ a, b, tone: 'move' }]
  show([a, b], [0])
  step(10, `If two nodes may be joined by more than one edge, the graph is a multigraph. ${a} and ${b} now have two edges, like two bus lines between the same two stops. A graph with neither double edges nor loops is called simple.`)
  more = [{ a: s, b: s, tone: 'move' }]
  show([s])
  step(11, `An edge from a node to itself is a loop, such as this one at ${s}. It adds 2 to the degree of ${s}, because both of its ends are there.`)
  return frames
}

const topic: Topic<GraphInput, Net> = {
  ...network,
  ...tapStart,
  tapHint: 'Tap a node to look at it.',
  slug: 'graph-terms-directed-multigraph-weighted',
  title: 'Graph terms',
  graph: { number: 'weight', ends: ['Look at'], shape: 'parts' },
  start: drawn('A 4 40, B 30 6, C 28 92, D 54 48, E 78 6, F 78 90, G 98 46', 'A B 4, A C 7, B D 2, C D 5, B E 6, D F 3, E G 8', { start: 'D' }),
  legend: [['focus', 'The chosen node'], ['look', 'What the step is about'], ['move', 'An extra edge']],
  pseudo: [
    'node: a point',
    'edge: a line between two nodes',
    'neighbours: nodes joined by an edge',
    'degree: how many edges a node has',
    'path: a walk without repeats',
    'cycle: a walk back to its beginning',
    'connected: a path between any two nodes',
    'weighted: a number on each edge',
    'directed: every edge is an arrow',
    'in-degree and out-degree: arrows in, out',
    'multigraph: two edges between two nodes',
    'loop: an edge from a node to itself',
  ],
  run,
}
export default topic
