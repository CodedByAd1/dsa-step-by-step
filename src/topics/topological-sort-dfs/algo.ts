import type { Topic } from '../../engine/types.ts'
import { drawn, type GraphInput } from '../../engine/graphs.ts'
import { chips, film, near, type Net, network } from '../../engine/network.ts'

function run(g: GraphInput) {
  const adj = near(g)
  const marked = new Set<string>()
  const stack: string[] = []
  const order: string[] = []
  const tree = new Set<number>()
  let bad = -1
  let v = ''
  let edge = -1
  const n = g.nodes.length
  const { step, counts, frames } = film(g, ['Edges checked', 'Nodes placed'], () => {
    counts['Nodes placed'] = order.length
    return {
      node: id => ({ tone: bad >= 0 && stack.slice(stack.indexOf(v)).includes(id) ? 'red' : id === v ? 'look' : id === stack.at(-1) ? 'focus' : stack.includes(id) ? 'move' : order.includes(id) ? 'done' : 'idle', tag: order.length === n ? String(order.indexOf(id) + 1) : '' }),
      edge: (_a, _b, i) => (i === bad ? 'red' : i === edge ? 'look' : tree.has(i) ? 'done' : null),
      rows: [
        { name: 'Path of the search', items: chips(stack, id => (id === stack.at(-1) ? 'focus' : 'move')), room: n },
        { name: 'Order, filled from the back', items: chips(order, () => 'done'), room: n },
      ],
    }
  })
  const visit = (u: string, from: string): boolean => {
    marked.add(u)
    stack.push(u)
    step(1, from ? `Go to ${u}. Everything that must come after ${u} has to be placed before ${u} itself is placed.` : `${u} is not marked, so begin a search there.`)
    for (const { to, i } of adj.get(u)!) {
      v = to
      edge = i
      counts['Edges checked']++
      if (stack.includes(to)) {
        bad = i
        step(3, `${u} must come before ${to}, but ${to} is on our path, so it must also come before ${u}. That is a cycle, and a graph with a cycle has no topological order.`)
        return false
      }
      step(4, marked.has(to) ? `${u} points at ${to}, which is already placed. Good, ${u} will stand before it.` : `${u} points at ${to}, which is not placed yet. Go there first.`)
      v = ''
      edge = -1
      if (marked.has(to)) continue
      tree.add(i)
      if (!visit(to, u)) return false
    }
    stack.pop()
    order.unshift(u)
    step(6, `All arrows out of ${u} are done, so everything after ${u} is already placed. Put ${u} at the front of the order.`)
    return true
  }
  for (const { id } of g.nodes) if (!marked.has(id) && !visit(id, '')) return frames
  step(8, `Every node is placed. The order is ${order.join(', ')}. Every arrow goes from an earlier node to a later one.`)
  return frames
}

const topic: Topic<GraphInput, Net> = {
  ...network,
  slug: 'topological-sort-dfs',
  title: 'Topological sort with depth-first search',
  graph: { directed: true, shape: 'ordered' },
  start: drawn('A 4 14, B 6 88, C 34 46, D 60 8, E 62 88, F 80 48, G 98 90', 'A C, B C, C D, C E, A D, D F, E F, E G', { directed: true }),
  legend: [['focus', 'Here now'], ['look', 'Being checked'], ['move', 'On the path, not placed yet'], ['done', 'Placed']],
  pseudo: [
    'visit(u)',
    '  mark u, put u on the path',
    '  for each edge from u to v',
    '    if v is on the path, there is no order',
    '    if v is not marked, visit(v)',
    '  take u off the path',
    '  put u at the front of the order',
    'topologicalSort(graph)',
    '  visit every node that is not marked',
  ],
  run,
}
export default topic
