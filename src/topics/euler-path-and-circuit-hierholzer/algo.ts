import type { Topic } from '../../engine/types.ts'
import { drawn, type GraphInput, reach } from '../../engine/graphs.ts'
import { film, names, near, type Net, network } from '../../engine/network.ts'
import { plural } from '../../engine/record.ts'

function run(g: GraphInput) {
  const adj = near(g)
  const degree = (id: string) => adj.get(id)!.length
  const odd = g.nodes.map(p => p.id).filter(id => degree(id) % 2)
  const used = new Set<number>()
  const stack: { id: string; at: string }[] = []
  const walk: { id: string; at: string }[] = []
  let edge = -1
  let order: Map<number, number> | null = null
  let showOdd = true
  let made = 0
  const m = g.edges.length
  const { step, counts, frames } = film(g, ['Edges used'], () => {
    counts['Edges used'] = used.size
    return {
      node: id => ({ tone: showOdd && odd.includes(id) ? 'red' : stack.at(-1)?.at === id ? 'focus' : stack.some(s => s.at === id) ? 'move' : walk.some(s => s.at === id) ? 'done' : 'idle', tag: showOdd ? String(degree(id)) : '' }),
      edge: (_a, _b, i) => ({ tone: order ? 'done' : i === edge ? 'look' : null, dash: !order && used.has(i) && i !== edge, text: order ? String(order.get(i)) : undefined }),
      rows: [
        { name: 'Unfinished walk', items: stack.map((s, i) => ({ id: s.id, text: s.at, tone: i === stack.length - 1 ? 'focus' : 'move' })), room: m + 1 },
        { name: 'Final walk, from the back', items: walk.map(s => ({ id: s.id, text: s.at, tone: 'done' })), room: m + 1 },
      ],
    }
  })
  step(1, `We want to walk along every edge exactly once. First count the edges at each node. ${odd.length ? `${names(odd)} ${odd.length > 1 ? 'have' : 'has'} an odd number.` : 'Every number is even.'}`)
  const first = odd[0] ?? g.edges[0][0]
  const seen = reach(g, first)
  if (odd.length > 2) {
    step(2, `Each visit to a node uses two edges, one to come and one to leave. Only the first and the last node may have an odd number. Here ${odd.length} nodes have one, so there is no such walk.`)
    return frames
  }
  if (g.edges.some(e => !seen.has(e[0]))) {
    step(2, 'The edges lie in separate parts of the graph. One walk cannot jump from one part to another, so there is no such walk.')
    return frames
  }
  step(3, odd.length ? `Exactly two nodes are odd, so there is an Euler path. It has to begin at one of them and end at the other. Begin at ${first}.` : `No node is odd, so there is an Euler circuit. It ends where it begins. Begin at ${first}.`)
  showOdd = false
  stack.push({ id: `s${made++}`, at: first })
  while (stack.length) {
    const u = stack.at(-1)!
    const next = adj.get(u.at)!.find(e => !used.has(e.i))
    if (next) {
      used.add(next.i)
      edge = next.i
      stack.push({ id: `s${made++}`, at: next.to })
      step(6, `${u.at} still has an unused edge. Walk along it to ${next.to}, and cross it out.`)
      edge = -1
    } else {
      walk.unshift(stack.pop()!)
      step(8, `${u.at} has no unused edge left. Move it from the unfinished walk to the front of the final walk.${stack.length ? ` Step back to ${stack.at(-1)!.at}.` : ''}`)
    }
  }
  const way = walk.map(s => s.at)
  order = new Map()
  way.slice(1).forEach((to, k) => order!.set(g.edges.findIndex(e => e.includes(way[k]) && e.includes(to)), k + 1))
  step(9, `Done. The walk uses each of the ${plural(m, 'edge')} exactly once. The numbers on the edges show the order. It ${odd.length ? `begins at ${way[0]} and ends at ${way.at(-1)}` : `begins and ends at ${way[0]}`}.`)
  return frames
}

const topic: Topic<GraphInput, Net> = {
  ...network,
  slug: 'euler-path-and-circuit-hierholzer',
  title: 'Euler path and circuit',
  input: { ...network.input, max: 9, phoneMax: 7 },
  graph: { shape: 'even' },
  start: drawn('A 12 96, B 12 34, C 50 2, D 88 34, E 88 96', 'A B, A D, A E, B C, B D, B E, C D, D E'),
  legend: [['red', 'Odd number of edges'], ['focus', 'Here now'], ['look', 'Edge just used'], ['move', 'Unfinished walk'], ['done', 'Final walk']],
  pseudo: [
    'eulerWalk(graph)',
    '  count the edges at each node',
    '  if more than 2 are odd, there is no walk',
    '  start = an odd node, or any node',
    '  while the unfinished walk is not empty',
    '    u = last node of the unfinished walk',
    '    if u has an unused edge, walk along it',
    '    else',
    '      move u to the front of the final walk',
    '  return the final walk',
  ],
  run,
}
export default topic
