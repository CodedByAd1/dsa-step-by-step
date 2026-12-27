import type { Topic } from '../../engine/types.ts'
import { drawn, type GraphInput } from '../../engine/graphs.ts'
import { chips, far, film, near, type Net, network } from '../../engine/network.ts'

/** The stage of each node: one more than the last stage that leads into it. Null if the edges form a cycle. */
export function stagesOf(g: GraphInput) {
  const stage = new Map(g.nodes.map(p => [p.id, 1]))
  for (let round = 0; round <= g.nodes.length; round++) {
    let moved = false
    for (const [a, b] of g.edges) if (stage.get(b)! <= stage.get(a)!) { stage.set(b, stage.get(a)! + 1); moved = true }
    if (!moved) return stage
  }
  return null
}

function run(g: GraphInput) {
  const adj = near(g)
  const [first, last] = [g.start, g.end!]
  const stage = stagesOf(g)
  const cost = new Map<string, number>()
  const next = new Map<string, { to: string; i: number }>()
  let u = ''
  let lit: number[] = []
  let bad = -1
  const path: string[] = []
  const used = new Set<number>()
  const { step, counts, frames } = film(g, ['Edges checked'], () => ({
    node: id => ({ tone: path.includes(id) ? 'done' : id === u ? 'look' : lit.some(i => g.edges[i][1] === id) ? 'focus' : 'idle', tag: cost.has(id) ? far(cost.get(id)) : undefined }),
    edge: (_a, _b, i) => ({ tone: i === bad ? 'red' : used.has(i) ? 'done' : lit.includes(i) ? 'look' : null, text: far(g.edges[i][2]) }),
    rows: [{ name: 'Cheapest way', items: chips(path, () => 'done'), room: stage ? Math.max(...stage.values()) : 1 }],
  }))
  if (!stage) {
    step(0, 'These arrows form a cycle, so the nodes cannot stand in stages. Turn one arrow round.')
    return frames
  }
  bad = g.edges.findIndex(([a, b]) => stage.get(b) !== stage.get(a)! + 1)
  if (bad >= 0) {
    const [a, b] = g.edges[bad]
    step(0, `The arrow from ${a} to ${b} goes from stage ${stage.get(a)} to stage ${stage.get(b)}. In a multistage graph each arrow leads to the very next stage. For other graphs without cycles, see Shortest paths in a DAG.`)
    return frames
  }
  const [low, high] = [stage.get(first)!, stage.get(last)!]
  step(0, `The columns are stages. Each arrow goes one stage to the right and has a cost. Find the cheapest way from ${first} to ${last}. We start at the end and work backwards.`)
  cost.set(last, 0)
  step(1, `From ${last} to ${last} the cost is 0. Write it at ${last}.`)
  for (let k = high - 1; k >= low; k--) for (const { id } of g.nodes) {
    if (stage.get(id) !== k || (k === low && id !== first)) continue
    u = id
    const ways = adj.get(id)!
    lit = ways.map(w => w.i)
    counts['Edges checked'] += ways.length
    const sums = ways.map(w => ({ ...w, sum: w.w + (cost.get(w.to) ?? Infinity) }))
    const best = sums.length ? sums.reduce((p, q) => (q.sum < p.sum ? q : p)) : null
    cost.set(id, best?.sum ?? Infinity)
    if (!best || best.sum === Infinity) {
      step(4, `Stage ${k}, node ${id}: no arrow leads on to ${last}, so the cost is ∞.`)
      continue
    }
    next.set(id, best)
    step(4, `Stage ${k}, node ${id}. ${sums.map(s => `To ${s.to}: ${s.w} + ${far(cost.get(s.to))} = ${far(s.sum)}.`).join(' ')} ${sums.length > 1 ? `The cheapest is ${best.sum}, so go to ${best.to}.` : `This is the only way on.`}`)
  }
  u = ''
  lit = []
  if (cost.get(first) === undefined || cost.get(first) === Infinity) {
    step(6, `There is no way from ${first} to ${last}.`)
    return frames
  }
  path.push(first)
  step(6, `The way from ${first} to ${last} costs ${cost.get(first)}. Every node knows its best next node, so just follow them.`)
  for (let at = first; at !== last;) {
    const { to, i } = next.get(at)!
    path.push(to)
    used.add(i)
    step(6, to === last ? `From ${at} go to ${to}. The cheapest way is ${path.join(', ')}, and it costs ${cost.get(first)}.` : `From ${at} the best next node is ${to}.`)
    at = to
  }
  return frames
}

const topic: Topic<GraphInput, Net> = {
  ...network,
  slug: 'multistage-graph',
  title: 'Multistage graph',
  input: { ...network.input, min: 4 },
  graph: { directed: true, number: 'cost', shape: 'stages', ends: ['From', 'To'] },
  start: drawn('S 2 50, A 26 2, B 26 50, C 26 98, D 62 2, E 62 98, T 98 50', 'S A 4, S B 2, S C 7, A D 8, B D 9, B E 5, C E 1, D T 3, E T 6', { directed: true, end: 'T' }),
  legend: [['look', 'Node being worked out'], ['focus', 'Next nodes'], ['done', 'Cheapest way']],
  pseudo: [
    'multistage(graph, first, last)',
    '  cost[last] = 0',
    '  for each stage, from the last but one back',
    '    for each node u in this stage',
    '      cost[u] = min of edge(u, v) + cost[v]',
    '      next[u] = the v that gave it',
    '  follow next from first to last',
  ],
  run,
}
export default topic
