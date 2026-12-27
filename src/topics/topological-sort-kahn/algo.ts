import type { Topic } from '../../engine/types.ts'
import { drawn, type GraphInput } from '../../engine/graphs.ts'
import { chips, film, names, near, type Net, network } from '../../engine/network.ts'
import { plural } from '../../engine/record.ts'

function run(g: GraphInput) {
  const adj = near(g)
  const ids = g.nodes.map(p => p.id)
  const incoming = new Map(ids.map(id => [id, g.edges.filter(e => e[1] === id).length]))
  let queue: string[] = []
  const order: string[] = []
  const gone = new Set<number>()
  let stuck: string[] = []
  let u = ''
  let v = ''
  let edge = -1
  const n = ids.length
  const { step, counts, frames } = film(g, ['Edges checked', 'Nodes placed'], () => {
    counts['Nodes placed'] = order.length
    return {
      node: id => ({ tone: stuck.includes(id) ? 'red' : id === u ? 'focus' : id === v ? 'look' : order.includes(id) ? 'done' : queue.includes(id) ? 'move' : 'idle', tag: order.includes(id) ? '' : String(incoming.get(id)) }),
      edge: (_a, _b, i) => ({ tone: i === edge ? 'look' : null, dash: gone.has(i) }),
      rows: [
        { name: 'Queue of ready nodes', items: chips(queue, () => 'move'), room: n },
        { name: 'Order so far', items: chips(order, id => (id === u ? 'focus' : 'done')), room: n },
      ],
    }
  })
  step(1, 'Count the arrows that point at each node. The number next to a node says how many others still have to come before it.')
  queue = ids.filter(id => !incoming.get(id))
  step(2, queue.length ? `${names(queue)} ${queue.length > 1 ? 'have' : 'has'} the number 0. Nothing has to come before ${queue.length > 1 ? 'them' : 'it'}, so put ${queue.length > 1 ? 'them' : 'it'} into the queue.` : 'No node has the number 0. Every node waits for another one, so there is no place to begin.')
  while (queue.length) {
    u = queue.shift()!
    order.push(u)
    step(4, `Take ${u} from the queue. It becomes number ${order.length} in the order.${adj.get(u)!.length ? ' Now remove its arrows.' : ' It has no arrows to remove.'}`)
    for (const { to, i } of adj.get(u)!) {
      v = to
      edge = i
      counts['Edges checked']++
      const left = incoming.get(to)! - 1
      incoming.set(to, left)
      if (!left) queue.push(to)
      step(left ? 6 : 7, `Remove the arrow from ${u} to ${to}. ${left ? `${to} still waits for ${plural(left, 'node')}.` : `Now nothing has to come before ${to}, so it goes into the queue.`}`)
      gone.add(i)
      v = ''
      edge = -1
    }
  }
  u = ''
  if (order.length < n) {
    stuck = ids.filter(id => !order.includes(id))
    step(8, `The queue is empty, but ${names(stuck)} ${stuck.length > 1 ? 'are' : 'is'} not placed. They wait for each other, which means there is a cycle. So this graph has no topological order.`)
  } else step(8, `All ${n} nodes are placed. The order is ${order.join(', ')}. Every arrow goes from an earlier node to a later one.`)
  return frames
}

const topic: Topic<GraphInput, Net> = {
  ...network,
  slug: 'topological-sort-kahn',
  title: 'Topological sort with Kahn’s algorithm',
  graph: { directed: true, shape: 'ordered' },
  start: drawn('A 4 14, B 6 88, C 34 46, D 60 8, E 62 88, F 80 48, G 98 90', 'A C, B C, C D, C E, A D, D F, E F, E G', { directed: true }),
  legend: [['focus', 'Being placed'], ['look', 'Arrow being removed'], ['move', 'Ready'], ['done', 'Placed'], ['red', 'Part of or behind a cycle']],
  pseudo: [
    'topologicalSort(graph)',
    '  count the incoming edges of each node',
    '  add every node with count 0 to the queue',
    '  while the queue is not empty',
    '    take u from the queue, u is next',
    '    for each edge from u to v',
    '      count(v) = count(v) - 1',
    '      if count(v) = 0, add v to the queue',
    '  if a node is left over, there is a cycle',
  ],
  run,
}
export default topic
