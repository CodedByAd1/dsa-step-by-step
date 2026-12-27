import type { Topic } from '../../engine/types.ts'
import { apart, drawn, type GraphInput } from '../../engine/graphs.ts'
import { film, near, type Net, network, tapped } from '../../engine/network.ts'
import { plural } from '../../engine/record.ts'

/** Estimates that are never too long: no edge is shorter than its straight line times this scale. */
export function estimates(g: GraphInput) {
  const at = new Map(g.nodes.map(p => [p.id, p]))
  const scale = Math.min(...g.edges.map(([a, b, w]) => w / apart(at.get(a)!, at.get(b)!)))
  const goal = at.get(g.end!)!
  return new Map(g.nodes.map(p => [p.id, Math.floor(apart(p, goal) * scale + 1e-9)]))
}

/** How many nodes Dijkstra finishes until it reaches the goal. */
function plain(g: GraphInput) {
  const adj = near(g)
  const dist = new Map([[g.start, 0]])
  const over = new Set<string>()
  for (;;) {
    const u = [...dist.keys()].filter(id => !over.has(id)).sort((p, q) => dist.get(p)! - dist.get(q)! || (p < q ? -1 : 1))[0]
    if (!u) return over.size
    over.add(u)
    if (u === g.end) return over.size
    for (const { to, w } of adj.get(u)!) dist.set(to, Math.min(dist.get(to) ?? Infinity, dist.get(u)! + w))
  }
}

function run(g: GraphInput) {
  const adj = near(g)
  const guess = estimates(g)
  const goal = g.end!
  const dist = new Map([[g.start, 0]])
  const via = new Map<string, { from: string; i: number }>()
  const closed = new Set<string>()
  const total = (id: string) => dist.get(id)! + guess.get(id)!
  const open = () => [...dist.keys()].filter(id => !closed.has(id)).sort((p, q) => total(p) - total(q) || guess.get(p)! - guess.get(q)! || (p < q ? -1 : 1))
  let u = ''
  let v = ''
  let edge = -1
  let improved = false
  let way: number[] = []
  const { step, counts, frames } = film(g, ['Edges checked', 'Nodes finished'], () => {
    counts['Nodes finished'] = closed.size
    return {
      node: id => ({ tone: id === u ? 'focus' : id === v ? (improved ? 'move' : 'look') : closed.has(id) ? 'done' : 'idle', tag: `${dist.get(id) ?? '?'}+${guess.get(id)}`, ring: id === goal ? 'red' : undefined }),
      edge: (_a, _b, i) => ({ tone: i === edge ? 'look' : way.length ? (way.includes(i) ? 'done' : null) : [...via.values()].some(e => e.i === i) ? 'soft' : null, text: String(g.edges[i][2]) }),
      rows: [{ name: 'Open nodes, smallest first', items: open().map(id => ({ id, text: `${id} ${total(id)}`, tone: id === v && improved ? 'move' : 'idle' })), room: g.nodes.length - 1, chars: 4 }],
    }
  })
  step(1, `Find a way from ${g.start} to ${goal}. Each node shows two numbers. The first is the distance from ${g.start}. The second is an estimate of what is left: the straight line to ${goal}, which is never too long.`)
  for (;;) {
    const next = open()[0]
    if (!next) {
      step(8, `No open node is left, so there is no path from ${g.start} to ${goal}.`)
      return frames
    }
    u = next
    step(3, `Take ${u}, which has the smallest total: ${dist.get(u)} so far + ${guess.get(u)} estimated = ${total(u)}.`)
    closed.add(u)
    if (u === goal) break
    for (const { to, w, i } of adj.get(u)!) {
      if (closed.has(to)) continue
      v = to
      edge = i
      counts['Edges checked']++
      const old = dist.get(to)
      const cost = dist.get(u)! + w
      const sum = `Going to ${to} through ${u} costs ${dist.get(u)} + ${w} = ${cost}.`
      if (old === undefined || cost < old) {
        dist.set(to, cost)
        via.set(to, { from: u, i })
        improved = true
        step(7, `${sum} That is ${old === undefined ? 'the first way we have found' : `shorter than ${old}`}. With the estimate ${guess.get(to)}, the total of ${to} is ${total(to)}.`)
        improved = false
      } else step(6, `${sum} That is not shorter than ${old}, so nothing changes.`)
    }
    v = ''
    edge = -1
  }
  const path = [goal]
  while (path[0] !== g.start) {
    const { from, i } = via.get(path[0])!
    path.unshift(from)
    way.push(i)
  }
  const other = plain(g)
  u = ''
  step(4, `${goal} has the smallest total, so we are done. The shortest way is ${path.join(', ')}, with length ${dist.get(goal)}. A* finished ${plural(closed.size, 'node')}. Dijkstra would have finished ${other}${other === closed.size ? ' too' : ''}.`)
  return frames
}

const topic: Topic<GraphInput, Net> = {
  ...network,
  tap(input, s, box, x, y) {
    const hit = tapped(s, box, x, y)
    return hit && hit !== input.start ? { ...input, end: hit } : null
  },
  tapHint: 'Tap any node to make it the goal.',
  slug: 'a-star-search',
  title: 'A* search',
  graph: { number: 'length', ends: ['From', 'To'], shape: 'map' },
  start: drawn('A 44 50, B 24 8, C 4 50, D 26 92, E 58 10, F 72 58, G 98 40, H 58 94', 'A B 10, A C 10, A D 10, A E 10, A F 7, A H 11, B C 9, B E 9, C D 10, D H 10, E G 12, F G 8, F H 9', { end: 'G' }),
  legend: [['focus', 'Taken now'], ['look', 'Edge being checked'], ['move', 'Distance just improved'], ['done', 'Finished'], ['red', 'Ring: the goal']],
  pseudo: [
    'aStar(graph, start, goal)',
    '  dist(start) = 0, start is open',
    '  while a node is open',
    '    u = open node, smallest dist + estimate',
    '    if u is the goal, return the path',
    '    for each edge from u to v of length w',
    '      if dist(u) + w < dist(v)',
    '        dist(v) = dist(u) + w, v is open',
    '  return no path',
  ],
  run,
}
export default topic
