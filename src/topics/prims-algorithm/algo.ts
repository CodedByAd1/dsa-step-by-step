import type { Topic } from '../../engine/types.ts'
import { drawn, type GraphInput } from '../../engine/graphs.ts'
import { film, names, near, type Net, network, tapStart } from '../../engine/network.ts'
import { plural } from '../../engine/record.ts'

function run(g: GraphInput) {
  const adj = near(g)
  const inside = new Set<string>()
  const tree = new Set<number>()
  const heap: { i: number; to: string; w: number }[] = []
  let taken: typeof heap[number] | null = null
  let fresh: number[] = []
  let u = ''
  let total = 0
  const label = (i: number) => `${g.edges[i][0]}${g.edges[i][1]}`
  const { step, counts, frames } = film(g, ['Edges looked at', 'Total length'], () => {
    counts['Total length'] = total
    return {
      node: id => ({ tone: id === u ? 'focus' : inside.has(id) ? 'done' : taken?.to === id ? 'look' : 'idle' }),
      edge: (_a, _b, i) => ({ tone: i === taken?.i ? 'look' : tree.has(i) ? 'done' : heap.some(e => e.i === i) ? 'move' : null, text: String(g.edges[i][2]) }),
      rows: [{ name: 'Heap, shortest edge first', items: [...(taken ? [taken] : []), ...heap].map(e => ({ id: `p${e.i}`, text: `${label(e.i)} ${e.w}`, tone: e === taken ? 'look' : fresh.includes(e.i) ? 'move' : 'idle' })), room: Math.min(9, g.edges.length), chars: 5 }],
    }
  })
  const add = (id: string) => {
    inside.add(id)
    u = id
    fresh = []
    for (const { to, w, i } of adj.get(id)!) {
      if (inside.has(to)) continue
      heap.push({ i, to, w })
      fresh.push(i)
    }
    counts['Edges looked at'] += fresh.length
    heap.sort((p, q) => p.w - q.w || p.i - q.i)
  }
  add(g.start)
  step(1, `We want to join all nodes with as little length as possible. The tree begins with ${g.start} alone. ${fresh.length ? `Put its ${plural(fresh.length, 'edge')} into the heap.` : 'It has no edges.'}`)
  while (heap.length && inside.size < g.nodes.length) {
    taken = heap.shift()!
    fresh = []
    u = ''
    const { i, to, w } = taken
    if (inside.has(to)) {
      step(4, `The shortest edge is ${label(i)}, with length ${w}. But both ends are already in the tree, so it would close a cycle. Throw it away.`)
      taken = null
      continue
    }
    step(3, `The shortest edge that leads out of the tree is ${label(i)}, with length ${w}. It is the cheapest way to reach a new node.`)
    tree.add(i)
    total += w
    taken = null
    add(to)
    step(5, `Add the edge and ${to} to the tree. Its total length is now ${total}. ${fresh.length ? `${names(fresh.map(label))} ${fresh.length > 1 ? 'lead' : 'leads'} on to new nodes, so put ${fresh.length > 1 ? 'them' : 'it'} into the heap.` : `${to} has no edge to a new node.`}`)
  }
  u = ''
  fresh = []
  heap.length = 0
  const lost = g.nodes.map(p => p.id).filter(id => !inside.has(id))
  step(6, lost.length ? `No edge leads out of the tree any more, but ${names(lost)} ${lost.length > 1 ? 'are' : 'is'} missing. The graph is not connected, so one tree cannot join all nodes. This part has the total length ${total}.` : `All ${g.nodes.length} nodes are in the tree. The green edges are a minimum spanning tree, with the total length ${total}.`)
  return frames
}

const topic: Topic<GraphInput, Net> = {
  ...network,
  ...tapStart,
  slug: 'prims-algorithm',
  title: 'Prim’s algorithm',
  graph: { number: 'length', ends: ['Start from'] },
  start: drawn('A 4 45, B 30 6, C 32 90, D 50 48, E 72 4, F 74 92, G 97 46', 'A B 7, A C 3, B D 2, C D 4, B E 6, C F 8, D E 9, D F 5, E G 1, F G 10'),
  legend: [['focus', 'Just added'], ['look', 'Shortest edge now'], ['move', 'Edge to choose from'], ['done', 'In the tree']],
  pseudo: [
    'prim(graph, start)',
    '  tree = start, add its edges to the heap',
    '  while a node is missing, heap not empty',
    '    take out the shortest edge',
    '    if both ends are in the tree, skip it',
    '    add edge and node, add the new edges',
    '  return the tree',
  ],
  run,
}
export default topic
