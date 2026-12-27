import type { Topic } from '../../engine/types.ts'
import { drawn, type GraphInput } from '../../engine/graphs.ts'
import { chips, film, names, near, type Net, network, tapStart } from '../../engine/network.ts'
import { plural } from '../../engine/record.ts'

function run(g: GraphInput) {
  const adj = near(g)
  const steps = new Map([[g.start, 0]])
  const tree = new Set<number>()
  const queue: string[] = []
  const order: string[] = []
  let u = ''
  let v = ''
  let edge = -1
  const n = g.nodes.length
  const { step, counts, frames } = film(g, ['Edges checked', 'Nodes visited'], () => ({
    node: id => ({ tone: id === u ? 'focus' : id === v ? 'look' : queue.includes(id) ? 'move' : order.includes(id) ? 'done' : 'idle', tag: steps.has(id) ? String(steps.get(id)) : '' }),
    edge: (_a, _b, i) => (i === edge ? 'look' : tree.has(i) ? 'done' : null),
    rows: [
      { name: 'Queue, front on the left', items: chips(queue, () => 'move'), room: n },
      { name: 'Order of visits', items: chips(order, id => (id === u ? 'focus' : 'done')), room: n },
    ],
  }))
  step(1, `Start at ${g.start}. Mark it, and write 0 next to it, because it is 0 steps from itself.`)
  queue.push(g.start)
  step(2, `Put ${g.start} into the queue. The queue remembers which nodes still have to be visited, and the one that came first leaves first.`)
  while (queue.length) {
    u = queue.shift()!
    order.push(u)
    counts['Nodes visited']++
    step(4, `Take ${u} from the front of the queue and visit it. Now look at each of its neighbours.`)
    for (const { to, i } of adj.get(u)!) {
      v = to
      edge = i
      counts['Edges checked']++
      if (steps.has(to)) step(6, `${to} is already marked, so leave it alone. That keeps us from walking in circles.`)
      else {
        steps.set(to, steps.get(u)! + 1)
        tree.add(i)
        step(7, `${to} is new. Mark it. It is one step further than ${u}, so it is ${plural(steps.get(to)!, 'step')} from ${g.start}.`)
        queue.push(to)
        step(8, `Put ${to} at the back of the queue. It waits until everything before it is done.`)
      }
      v = ''
      edge = -1
    }
  }
  u = ''
  const lost = g.nodes.filter(p => !steps.has(p.id)).map(p => p.id)
  step(3, `The queue is empty, so we are done. The nodes were visited level by level, and each number is the fewest steps from ${g.start}.${lost.length ? ` There is no path to ${names(lost)}.` : ''}`)
  return frames
}

const topic: Topic<GraphInput, Net> = {
  ...network,
  ...tapStart,
  slug: 'breadth-first-search',
  title: 'Breadth-first search',
  graph: { ends: ['Start from'] },
  start: drawn('A 4 45, B 30 6, C 30 88, D 54 46, E 76 4, F 74 90, G 98 46', 'A B, A C, B D, C D, B E, C F, D F, E G, F G'),
  legend: [['focus', 'Being visited'], ['look', 'Neighbour being checked'], ['move', 'Waiting in the queue'], ['done', 'Visited']],
  pseudo: [
    'bfs(graph, start)',
    '  mark start, steps(start) = 0',
    '  add start to the queue',
    '  while the queue is not empty',
    '    take u from the front of the queue',
    '    for each neighbour v of u',
    '      if v is not marked',
    '        mark v, steps(v) = steps(u) + 1',
    '        add v to the back of the queue',
  ],
  run,
}
export default topic
