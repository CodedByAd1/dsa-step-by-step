import type { Topic } from '../../engine/types.ts'
import { drawn, type GraphInput } from '../../engine/graphs.ts'
import { film, names, type Net, network } from '../../engine/network.ts'
import { plural } from '../../engine/record.ts'

function run(g: GraphInput) {
  const ids = g.nodes.map(n => n.id)
  const path = ids.map(a => ids.map(b => g.edges.some(e => e[0] === a && e[1] === b)))
  let k = -1
  let i = -1
  let fresh: number[] = []
  const { step, counts, frames } = film(g, ['Cells checked', 'Pairs with a path'], () => {
    counts['Pairs with a path'] = path.flat().filter(Boolean).length
    return {
      node: id => ({ tone: id === ids[i] ? 'look' : id === ids[k] ? 'focus' : fresh.includes(ids.indexOf(id)) ? 'move' : 'idle' }),
      edge: () => null,
      grid: {
        name: 'path matrix', rows: ids, cols: ids,
        cells: path.map((row, r) => row.map((v, c) => ({ text: v ? '1' : '0', tone: r === i && fresh.includes(c) ? 'move' : r === i && c === k ? 'look' : r === k ? 'focus' : v ? 'done' : 'dim' }))),
      },
    }
  })
  step(0, `At the start the matrix shows only single edges. A 1 in row ${g.edges[0][0]}, column ${g.edges[0][1]} means that an edge goes from ${g.edges[0][0]} to ${g.edges[0][1]}. We want a 1 wherever there is any path at all.`)
  ids.forEach((mid, m) => {
    k = m
    i = -1
    fresh = []
    const reached = ids.filter((_, c) => path[m][c])
    step(2, `Now trips may go through ${mid}. Row ${mid} says that ${mid} can reach ${reached.length ? names(reached) : 'nothing'}. Every node that can reach ${mid} can go on from there.`)
    ids.forEach((from, r) => {
      if (r === m) return
      i = r
      fresh = []
      counts['Cells checked']++
      if (!path[r][m]) return
      fresh = ids.flatMap((_, c) => (path[m][c] && !path[r][c] ? [c] : []))
      fresh.forEach(c => { path[r][c] = true })
      const gained = names(fresh.map(c => ids[c]))
      step(5, `Row ${from} has a 1 in column ${mid}, so ${from} can reach ${mid}. ${fresh.length ? `Then ${from} can also reach ${gained}. Write ${plural(fresh.length, 'new 1').replace('1s', '1’s')} in row ${from}.` : `It can already reach everything that ${mid} reaches, so nothing changes.`}`)
    })
    i = -1
    fresh = []
  })
  k = -1
  const all = path.flat().filter(Boolean).length
  const round = ids.filter((_, c) => path[c][c])
  step(6, `Every node has had its turn. The matrix now shows ${plural(all, 'pair')} with a path. ${round.length ? `${names(round)} can reach ${round.length > 1 ? 'themselves, so they lie' : 'itself, so it lies'} on a cycle.` : 'No node can reach itself, so the graph has no cycle.'}`)
  return frames
}

const topic: Topic<GraphInput, Net> = {
  ...network,
  slug: 'path-matrix-warshalls-algorithm',
  title: 'Warshall’s algorithm',
  input: { kind: 'graph', min: 2, max: 8, phoneMax: 6 },
  graph: { directed: true },
  start: drawn('A 6 20, B 60 4, C 14 92, D 62 58, E 96 96', 'A B, B D, C A, D C, D E', { directed: true }),
  legend: [['focus', 'The node in the middle, and its row'], ['look', 'Row being checked'], ['move', 'New path'], ['done', 'Path known']],
  pseudo: [
    'warshall(path)',
    '  // path[i][j] = 1 for each edge from i to j',
    '  for each node k',
    '    for each other node i',
    '      if path[i][k] = 1',
    '        row i = row i OR row k',
    '  return path',
  ],
  run,
}
export default topic
