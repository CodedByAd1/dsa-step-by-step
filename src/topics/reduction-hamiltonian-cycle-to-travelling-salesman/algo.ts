import type { Topic } from '../../engine/types.ts'
import { drawn, type GraphInput } from '../../engine/graphs.ts'
import { chips, film, type Net, type NetEdge, network } from '../../engine/network.ts'
import { plural } from '../../engine/record.ts'

function run(input: GraphInput) {
  const ids = input.nodes.map(n => n.id)
  const n = ids.length
  // On a circle, no edge runs through a node.
  const g = { ...input, nodes: input.nodes.map((p, i) => {
    const angle = -Math.PI / 2 + ((i + (n % 2 ? 0 : 0.5)) / n) * 2 * Math.PI
    return { ...p, x: 0.5 + 0.42 * Math.cos(angle), y: 0.5 + 0.5 * Math.sin(angle) }
  }) }
  const has = (a: string, b: string) => input.edges.some(e => e.includes(a) && e.includes(b))
  const missing: [string, string][] = []
  let best: string[] = []
  let over = false
  const onTour = (a: string, b: string) => best.some((v, i) => (v === a && best[(i + 1) % n] === b) || (v === b && best[(i + 1) % n] === a))
  const { step, counts, frames } = film(g, ['Tours tried', 'Shortest tour'], () => ({
    node: () => ({ tone: over ? (counts['Shortest tour'] === n ? 'done' : 'red') : best.length ? 'focus' : 'idle' }),
    edge: (a, b) => (onTour(a, b) ? (over ? 'done' : 'look') : { tone: best.length ? null : 'soft' }),
    more: missing.map(([a, b]): NetEdge => ({ a, b, tone: onTour(a, b) ? (over ? 'red' : 'look') : null, dash: true })),
    rows: [{ name: 'best tour', room: n, items: chips(best, () => over ? (counts['Shortest tour'] === n ? 'done' : 'red') : 'look') }],
  }))
  step(0, 'Is there a round trip along the edges that visits every node exactly once? Such a trip is a Hamiltonian cycle. We ask a salesman for help.')
  ids.forEach((a, i) => ids.slice(i + 1).forEach(b => { if (!has(a, b)) missing.push([a, b]) }))
  step(1, `Every edge of the graph becomes a road of length 1. There ${input.edges.length === 1 ? 'is 1 such road' : `are ${input.edges.length} such roads`}.`)
  step(2, missing.length ? `A salesman needs a road between every two towns. So add the ${plural(missing.length, 'missing road')} with dashes, and give ${missing.length === 1 ? 'it' : 'each of them'} length 2.` : 'All roads are there already, so none has to be added.')
  // Try all round trips from the first town. Each one is tried in only one of its two directions.
  let shortest = Infinity
  const tours: { tour: string[]; long: number; number: number }[] = []
  let tried = 0
  function go(tour: string[], long: number) {
    if (tour.length === n) {
      if (tour[1] > tour[n - 1]) return
      const all = long + (has(tour[n - 1], tour[0]) ? 1 : 2)
      tried++
      if (all < shortest) tours.push({ tour, long: shortest = all, number: tried })
      return
    }
    for (const id of ids) if (!tour.includes(id)) go([...tour, id], long + (has(tour.at(-1)!, id) ? 1 : 2))
  }
  go([ids[0]], 0)
  tours.forEach(({ tour, long, number }, i) => {
    best = tour
    counts['Tours tried'] = number
    counts['Shortest tour'] = long
    const extra = long - n
    step(3, `${i ? `Tour number ${number} is shorter` : 'Now find the shortest tour. Start with any one'}: ${tour.join('')}${tour[0]} has length ${long}. ${extra ? `It uses ${plural(extra, 'dashed road')}.` : 'It uses no dashed road.'}`)
  })
  counts['Tours tried'] = tried
  over = true
  if (shortest === n) step(4, `The shortest tour has length ${n}, one for each of its ${n} roads. So it uses only real edges: ${best.join('')}${best[0]} is a Hamiltonian cycle.`)
  else step(5, `All ${tried === 1 ? 'tours were' : `${tried} tours were`} tried, and the shortest has length ${shortest}, more than ${n}. Every tour needs a dashed road. So the graph has no Hamiltonian cycle.`)
  step(shortest === n ? 4 : 5, 'Adding the roads is quick. So a quick method for the salesman would find Hamiltonian cycles quickly, too. That is why the travelling salesman problem is NP-hard.')
  return frames
}

const topic: Topic<GraphInput, Net> = {
  ...network,
  slug: 'reduction-hamiltonian-cycle-to-travelling-salesman',
  title: 'Hamiltonian cycle to Salesman',
  input: { ...network.input, max: 6, phoneMax: 6 },
  graph: {},
  start: drawn('A 20 10, B 50 0, C 80 10, D 80 90, E 50 100, F 20 90', 'A B, A C, B D, C E, D E, D F, B F, C F'),
  legend: [['soft', 'Length 1'], ['line', 'Dashed: length 2'], ['done', 'Cycle'], ['red', 'No cycle']],
  pseudo: [
    'hasHamiltonianCycle(graph with n nodes)',
    '  give every edge the length 1',
    '  join all other nodes with length 2',
    '  tour = shortestTour(all roads)',
    '  if tour has length n, return true',
    '  return false   // it needs a missing edge',
  ],
  run,
}
export default topic
