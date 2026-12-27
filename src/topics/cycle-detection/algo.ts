import type { Topic } from '../../engine/types.ts'
import { drawn, type GraphInput } from '../../engine/graphs.ts'
import { chips, film, near, type Net, network } from '../../engine/network.ts'

function run(g: GraphInput) {
  const adj = near(g)
  /** Nodes whose search has begun, and those whose search is over. */
  const marked = new Set<string>()
  const over = new Set<string>()
  const stack: { id: string; by: number }[] = []
  const tree = new Set<number>()
  let found: { nodes: string[]; edges: number[] } | null = null
  let v = ''
  let edge = -1
  const { step, counts, frames } = film(g, ['Edges checked', 'Nodes visited'], () => ({
    node: id => ({ tone: found?.nodes.includes(id) ? 'red' : id === v ? 'look' : id === stack.at(-1)?.id ? 'focus' : over.has(id) ? 'done' : marked.has(id) ? 'move' : 'idle' }),
    edge: (_a, _b, i) => (found?.edges.includes(i) ? 'red' : i === edge ? 'look' : tree.has(i) ? 'move' : null),
    rows: [{ name: 'Path of the search', items: chips(stack.map(s => s.id), id => (found?.nodes.includes(id) ? 'red' : id === stack.at(-1)!.id ? 'focus' : 'move')), room: g.nodes.length }],
  }))
  const visit = (u: string, by: number, from: string): boolean => {
    marked.add(u)
    stack.push({ id: u, by })
    counts['Nodes visited']++
    step(1, `${from ? `Go to ${u}` : `Begin a search at ${u}`}. Mark it. It is now on the path.`)
    for (const { to, i } of adj.get(u)!) {
      if (!g.directed && i === by) continue
      counts['Edges checked']++
      v = to
      edge = i
      const at = stack.findIndex(s => s.id === to)
      if (g.directed ? at >= 0 : marked.has(to)) {
        found = { nodes: stack.slice(at).map(s => s.id), edges: [...stack.slice(at + 1).map(s => s.by), i] }
        step(4, `${u} leads to ${to}, and ${to} is ${g.directed ? 'on the path that brought us here' : 'already marked'}. So there are two ways to get to ${to}, and together they close a cycle: ${[...found.nodes, to].join(', ')}.`)
        return true
      }
      const known = marked.has(to)
      step(5, known ? `${to} is finished. No cycle goes through it, so skip it.` : `${to} is new, so go there.`)
      v = ''
      edge = -1
      if (known) continue
      tree.add(i)
      if (visit(to, i, u)) return true
      tree.delete(i)
    }
    stack.pop()
    over.add(u)
    step(7, `Nothing is left to check at ${u}. Take it off the path. ${from ? `Go back to ${from}.` : 'This search is over.'}`)
    return false
  }
  for (const { id } of g.nodes) if (!marked.has(id) && visit(id, -1, '')) return frames
  step(8, `Every node is finished and no search met its own ${g.directed ? 'path' : 'marks'} again. So this graph has no cycle.`)
  return frames
}

const topic: Topic<GraphInput, Net> = {
  ...network,
  slug: 'cycle-detection',
  title: 'Cycle detection',
  graph: { directed: 'choice', shape: 'parts' },
  start: drawn('A 4 45, B 30 6, C 30 88, D 54 46, E 76 4, F 74 90, G 98 46', 'A B, A C, C D, B E, D F, E G, F G', { directed: false }),
  legend: [['focus', 'Here now'], ['look', 'Being checked'], ['move', 'On the path'], ['done', 'Finished, no cycle here'], ['red', 'The cycle']],
  pseudo: g => [
    g.directed ? 'visit(u)' : 'visit(u, edge we came by)',
    '  mark u, put u on the path',
    g.directed ? '  for each edge from u to v' : '  for each other edge from u to v',
    g.directed ? '    if v is on the path' : '    if v is marked',
    '      a cycle is found, stop',
    '    if v is not marked',
    '      visit(v)',
    '  take u off the path',
    'no cycle, if every node is visited',
  ],
  run,
}
export default topic
