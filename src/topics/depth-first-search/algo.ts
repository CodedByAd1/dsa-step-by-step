import type { Topic } from '../../engine/types.ts'
import { drawn, type GraphInput } from '../../engine/graphs.ts'
import { chips, film, names, near, type Net, network, tapStart } from '../../engine/network.ts'

function run(g: GraphInput) {
  const adj = near(g)
  const order: string[] = []
  const stack: string[] = []
  const tree = new Set<number>()
  let v = ''
  let edge = -1
  const n = g.nodes.length
  const { step, counts, frames } = film(g, ['Edges checked', 'Nodes visited'], () => ({
    node: id => ({ tone: id === v ? 'look' : id === stack.at(-1) ? 'focus' : stack.includes(id) ? 'move' : order.includes(id) ? 'done' : 'idle', tag: order.includes(id) ? String(order.indexOf(id) + 1) : '' }),
    edge: (_a, _b, i) => (i === edge ? 'look' : tree.has(i) ? 'done' : null),
    rows: [
      { name: 'Way back (the call stack)', items: chips(stack, id => (id === stack.at(-1) ? 'focus' : 'move')), room: n },
      { name: 'Order of visits', items: order.map(id => ({ id: `o${id}`, text: id, tone: 'done' })), room: n },
    ],
  }))
  const dfs = (u: string, from: string) => {
    order.push(u)
    stack.push(u)
    counts['Nodes visited']++
    step(1, `${from ? `Go from ${from} to ${u}` : `Start at ${u}`}. Mark it as number ${order.length}, and look at its neighbours one after another.`)
    for (const { to, i } of adj.get(u)!) {
      v = to
      edge = i
      counts['Edges checked']++
      const known = order.includes(to)
      step(3, known ? (to === from ? `${to} is where we came from, so it is already marked. Skip it.` : `${to} is already marked, so skip it.`) : `${to} is new, so go there at once. The other neighbours of ${u} have to wait.`)
      v = ''
      edge = -1
      if (known) continue
      tree.add(i)
      dfs(to, u)
    }
    stack.pop()
    step(5, from ? `${u} has no new neighbours left. Go back to ${from}.` : `${u} has no new neighbours left, and it is where we started. So we are done.${n > order.length ? ` There is no path to ${names(g.nodes.filter(p => !order.includes(p.id)).map(p => p.id))}.` : ` All ${n} nodes were visited.`}`)
  }
  dfs(g.start, '')
  return frames
}

const topic: Topic<GraphInput, Net> = {
  ...network,
  ...tapStart,
  slug: 'depth-first-search',
  title: 'Depth-first search',
  graph: { ends: ['Start from'] },
  start: drawn('A 4 45, B 30 6, C 30 88, D 54 46, E 76 4, F 74 90, G 98 46', 'A B, A C, B D, C D, B E, C F, D F, E G, F G'),
  legend: [['focus', 'Here now'], ['look', 'Neighbour being checked'], ['move', 'On the way back'], ['done', 'Finished']],
  pseudo: [
    'dfs(u)',
    '  mark u',
    '  for each neighbour v of u',
    '    if v is not marked',
    '      dfs(v)',
    '  go back to the node before u',
  ],
  run,
}
export default topic
