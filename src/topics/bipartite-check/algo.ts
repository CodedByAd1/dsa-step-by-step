import type { Topic } from '../../engine/types.ts'
import { drawn, type GraphInput } from '../../engine/graphs.ts'
import { chips, film, names, near, type Net, network } from '../../engine/network.ts'

const COLOURS = ['blue', 'pink']
function run(g: GraphInput) {
  const adj = near(g)
  const side = new Map<string, number>()
  const queue: string[] = []
  const used = new Set<number>()
  let bad = -1
  let u = ''
  let v = ''
  let edge = -1
  const tone = (id: string) => (['focus', 'move'] as const)[side.get(id)!]
  const { step, counts, frames } = film(g, ['Edges checked', 'Nodes coloured'], () => {
    counts['Nodes coloured'] = side.size
    return {
      node: id => ({ tone: side.has(id) ? tone(id) : 'idle', ring: bad >= 0 && g.edges[bad].includes(id) ? 'red' : id === u ? 'ink' : id === v ? 'look' : undefined }),
      edge: (_a, _b, i) => (i === bad ? 'red' : i === edge ? 'look' : used.has(i) ? 'done' : null),
      rows: [{ name: 'Queue', items: chips(queue, tone), room: g.nodes.length }],
    }
  })
  for (const { id: s } of g.nodes) {
    if (side.has(s)) continue
    side.set(s, 0)
    queue.push(s)
    step(2, `${s} has no colour yet. Give it the first colour, ${COLOURS[0]}, and put it into the queue. Now every neighbour of a node must get the other colour.`)
    while (queue.length) {
      u = queue.shift()!
      step(4, `Take ${u} from the queue. It is ${COLOURS[side.get(u)!]}, so all its neighbours have to be ${COLOURS[1 - side.get(u)!]}.`)
      for (const { to, i } of adj.get(u)!) {
        v = to
        edge = i
        counts['Edges checked']++
        if (!side.has(to)) {
          side.set(to, 1 - side.get(u)!)
          queue.push(to)
          used.add(i)
          step(6, `${to} has no colour yet. Make it ${COLOURS[side.get(to)!]} and put it into the queue.`)
        } else if (side.get(to) !== side.get(u)) {
          used.add(i)
          step(5, `${to} is already ${COLOURS[side.get(to)!]}. That is the other colour, so this edge is fine.`)
        } else {
          bad = i
          step(8, `${u} and ${to} are joined, but both are ${COLOURS[side.get(u)!]}. Two colours are not enough, so the graph is not bipartite. It has a cycle with an odd number of edges.`)
          return frames
        }
        v = ''
        edge = -1
      }
      u = ''
    }
  }
  const of = (k: number) => g.nodes.filter(p => side.get(p.id) === k).map(p => p.id)
  step(9, `Every edge joins a blue node with a pink one, so the graph is bipartite. One side is ${names(of(0))}. The other side is ${names(of(1)) || 'empty'}.`)
  return frames
}

const topic: Topic<GraphInput, Net> = {
  ...network,
  slug: 'bipartite-check',
  title: 'Bipartite check',
  graph: { shape: 'halves' },
  start: drawn('A 4 45, B 30 6, C 30 88, D 54 46, E 76 4, F 74 90, G 98 46', 'A B, A C, B D, C D, B E, C F, E G, F G'),
  legend: [['focus', 'First colour, blue'], ['move', 'Second colour, pink'], ['look', 'Edge being checked'], ['done', 'Edge is fine'], ['red', 'Two of the same colour']],
  pseudo: [
    'isBipartite(graph)',
    '  for each node s without a colour',
    '    colour s blue, add s to the queue',
    '    while the queue is not empty',
    '      take u from the queue',
    '      for each neighbour v of u',
    '        if v has no colour, use the other one',
    '        if v has the same colour as u',
    '          return false',
    '  return true',
  ],
  run,
}
export default topic
