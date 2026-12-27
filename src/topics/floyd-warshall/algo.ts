import type { Topic } from '../../engine/types.ts'
import { drawn, type GraphInput } from '../../engine/graphs.ts'
import { far, film, type Net, network } from '../../engine/network.ts'

function run(g: GraphInput) {
  const ids = g.nodes.map(p => p.id)
  const dist = ids.map((a, r) => ids.map((b, c) => (r === c ? 0 : g.edges.find(e => e[0] === a && e[1] === b)?.[2] ?? Infinity)))
  let [k, i, j] = [-1, -1, -1]
  let improved = false
  let bad = -1
  const { step, counts, frames } = film(g, ['Cells checked', 'Distances improved'], () => ({
    node: id => {
      const at = ids.indexOf(id)
      return { tone: at === bad ? 'red' : at === k ? 'focus' : at === i || at === j ? (improved ? 'move' : 'look') : 'idle' }
    },
    edge: (_a, _b, e) => ({ text: far(g.edges[e][2]) }),
    grid: {
      name: 'distances', rows: ids, cols: ids,
      cells: dist.map((row, r) => row.map((v, c) => ({ text: far(v), tone: r === bad && c === bad ? 'red' : r === i && c === j ? (improved ? 'move' : 'look') : r === i && c === k ? 'look' : r === k ? 'focus' : v < Infinity && r !== c ? 'done' : 'dim' }))),
    },
  }))
  step(1, `Fill the table with the lengths of the edges. ${g.edges[0][0]} to ${g.edges[0][1]} is ${far(g.edges[0][2])}. From a node to itself is 0. Where there is no edge, write ∞.`)
  for (k = 0; k < ids.length; k++) {
    const mid = ids[k]
    step(2, `Now every trip may also stop at ${mid}. Is going through ${mid} shorter than what the table says? Row ${mid} shows how far it is from ${mid} to each node.`)
    for (i = 0; i < ids.length; i++) {
      if (i === k) continue
      counts['Cells checked'] += ids.length
      const first = dist[i][k]
      if (first === Infinity) continue
      let any = false
      for (j = 0; j < ids.length; j++) {
        const old = dist[i][j]
        const next = first + dist[k][j]
        if (next >= old) continue
        any = true
        dist[i][j] = next
        if (i === j) {
          bad = i
          step(6, `${ids[i]} through ${mid} back to ${ids[i]} costs ${far(first)} ${dist[k][j] < 0 ? '−' : '+'} ${Math.abs(dist[k][j])} = ${far(next)}, which is less than 0. This is a negative cycle. Each trip round it gets shorter, so there are no shortest paths. Stop.`)
          return frames
        }
        improved = true
        counts['Distances improved']++
        step(6, `${ids[i]} to ${ids[j]} through ${mid} costs ${far(first)} ${dist[k][j] < 0 ? '−' : '+'} ${Math.abs(dist[k][j])} = ${far(next)}. The table says ${far(old)}, so write ${far(next)}.`)
        improved = false
      }
      j = -1
      if (!any) step(5, `${ids[i]} can reach ${mid} for ${far(first)}, but no trip from ${ids[i]} gets shorter by going through ${mid}.`)
    }
    i = -1
  }
  k = -1
  step(7, 'Every node has had its turn as a stop. The table now shows the shortest distance between any two nodes. ∞ means there is no path.')
  return frames
}

const topic: Topic<GraphInput, Net> = {
  ...network,
  slug: 'floyd-warshall',
  title: 'Floyd-Warshall',
  input: { kind: 'graph', min: 2, max: 7, phoneMax: 6 },
  graph: { directed: true, number: 'length', low: -99 },
  start: drawn('A 6 10, B 88 6, C 10 90, D 92 86', 'A B 3, B D 1, A C 8, C D 2, D A 2, C B -4', { directed: true }),
  legend: [['focus', 'The stop, and its row'], ['look', 'Being checked'], ['move', 'Distance just improved'], ['done', 'Distance known']],
  pseudo: [
    'floydWarshall(dist)',
    '  // dist = edge lengths, 0 or infinity',
    '  for each node k, the stop',
    '    for each node i, where we come from',
    '      for each node j, where we go',
    '        through = dist[i][k] + dist[k][j]',
    '        use it if it is less than dist[i][j]',
    '  return dist',
  ],
  run,
}
export default topic
