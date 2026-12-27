import type { Topic } from '../../engine/types.ts'
import { drawn, type GraphInput } from '../../engine/graphs.ts'
import { chips, film, names, near, type Net, network, PARTS } from '../../engine/network.ts'
import { plural } from '../../engine/record.ts'

function run(g: GraphInput) {
  const adj = near(g)
  const back = near(g, true)
  const n = g.nodes.length
  const marked = new Set<string>()
  const path: string[] = []
  /** Nodes in the order in which their first search ended. */
  const done: string[] = []
  const number = new Map<string, number>()
  let count = 0
  let turned = false
  let u = ''
  let edge = -1
  const part = (id: string) => PARTS[(number.get(id)! - 1) % PARTS.length]
  const { step, counts, frames } = film(g, ['Edges checked', 'Components'], () => ({
    node: id => ({ tone: number.has(id) ? part(id) : turned ? 'idle' : id === u ? 'focus' : path.includes(id) ? 'look' : done.includes(id) ? 'soft' : 'idle', tag: number.has(id) ? String(number.get(id)) : '', ring: turned && id === u ? 'ink' : undefined }),
    // The names swap places, so that the arrow turns round on the picture.
    edge: (a, b, i) => ({ ...(turned && { a: b, b: a }), tone: i === edge ? 'look' : number.has(a) && number.get(a) === number.get(b) ? part(a) : null }),
    rows: [{ name: 'Finished, last on the right', items: chips(done, id => (number.has(id) ? part(id) : 'soft')), room: n }],
  }))
  const first = (x: string, from: string) => {
    marked.add(x)
    path.push(x)
    u = x
    step(2, from ? `First search. Follow the arrow from ${from} to ${x} and mark ${x}.` : `First search. ${x} is not marked, so begin there.`)
    for (const { to, i } of adj.get(x)!) {
      counts['Edges checked']++
      if (marked.has(to)) continue
      edge = i
      first(to, x)
      edge = -1
      u = x
    }
    path.pop()
    done.push(x)
    step(3, `No new node can be reached from ${x}, so ${x} is finished. Write it at the end of the list.`)
    u = path.at(-1) ?? ''
  }
  const second = (x: string, from: string) => {
    number.set(x, count)
    u = x
    step(6, from ? `Along the turned arrow from ${from} we reach ${x}. So in the real graph ${x} can reach ${from}, and ${from} can reach ${x}. ${x} also gets the number ${count}.` : `Second search. ${x} finished last among the nodes without a number. Begin component ${count} there.`)
    for (const { to, i } of back.get(x)!) {
      counts['Edges checked']++
      if (number.has(to)) continue
      edge = i
      second(to, x)
      edge = -1
      u = x
    }
  }
  for (const { id } of g.nodes) if (!marked.has(id)) first(id, '')
  u = ''
  turned = true
  step(4, 'Every node is finished once. Now turn all arrows round. Nodes that can reach each other still can, because a cycle is also a cycle backwards.')
  for (const x of done.slice().reverse()) {
    if (number.has(x)) continue
    count++
    counts.Components = count
    second(x, '')
    u = ''
    const mine = g.nodes.filter(p => number.get(p.id) === count).map(p => p.id)
    step(5, `No other new node can be reached. Component ${count} is ${names(mine)}.`)
  }
  turned = false
  step(7, `The arrows point the right way again. The graph has ${plural(count, 'strongly connected component')}. Inside each one, every node can reach every other node.`)
  return frames
}

const topic: Topic<GraphInput, Net> = {
  ...network,
  slug: 'strongly-connected-components-kosaraju',
  title: 'Kosaraju’s algorithm',
  graph: { directed: true },
  start: drawn('A 4 12, B 34 6, C 14 88, D 48 78, E 66 8, F 96 14, G 88 90', 'A B, B C, C A, B D, D E, E F, F D, F G', { directed: true }),
  legend: [['look', 'On the way of the first search'], ['soft', 'Finished once'], ['done', 'Component 1'], ['focus', 'Component 2'], ['move', 'Component 3']],
  pseudo: [
    'kosaraju(graph)',
    '  for each node that is not marked',
    '    search from it, mark what you reach',
    '      note each node when it is finished',
    '  turn all edges round',
    '  for each node, the last finished first',
    '    number everything new it can reach',
    '  return the numbers',
  ],
  run,
}
export default topic
