import type { Topic } from '../../engine/types.ts'
import { drawn, type GraphInput } from '../../engine/graphs.ts'
import { chips, film, names, near, type Net, network } from '../../engine/network.ts'

function run(g: GraphInput) {
  const adj = near(g)
  const time = new Map<string, number>()
  const low = new Map<string, number>()
  const cuts = new Set<string>()
  const bridges = new Set<number>()
  const tree = new Set<number>()
  const path: string[] = []
  let v = ''
  let edge = -1
  const { step, counts, frames } = film(g, ['Edges checked', 'Cut nodes', 'Bridges'], () => {
    counts['Cut nodes'] = cuts.size
    counts.Bridges = bridges.size
    return {
      node: id => ({ tone: cuts.has(id) ? 'red' : id === path.at(-1) ? 'focus' : path.includes(id) ? 'move' : time.has(id) ? 'done' : 'idle', tag: time.has(id) ? `${time.get(id)} / ${low.get(id)}` : '', ring: id === v ? 'look' : id === path.at(-1) && cuts.has(id) ? 'focus' : undefined }),
      edge: (_a, _b, i) => (bridges.has(i) ? 'red' : i === edge ? 'look' : tree.has(i) ? 'done' : null),
      rows: [{ name: 'Path of the search', items: chips(path, id => (cuts.has(id) ? 'red' : id === path.at(-1) ? 'focus' : 'move')), room: g.nodes.length }],
    }
  })
  const visit = (u: string, by: number) => {
    time.set(u, time.size + 1)
    low.set(u, time.get(u)!)
    const from = path.at(-1)
    path.push(u)
    step(1, `${from ? `Go to ${u}` : `Begin at ${u}`}. It is visited as number ${time.get(u)}. The second number, low, says how far back it can get without the edge we came by. For now that is ${time.get(u)}.`)
    let children = 0
    for (const { to, i } of adj.get(u)!) {
      if (i === by) continue
      counts['Edges checked']++
      edge = i
      v = to
      if (time.has(to)) {
        const was = low.get(u)!
        low.set(u, Math.min(was, time.get(to)!))
        step(4, low.get(u)! < was ? `${u} has another edge to ${to}, which was visited as number ${time.get(to)}. So ${u} can get back that far. Its low number becomes ${low.get(u)}.` : `${to} is already visited, as number ${time.get(to)}. The low number of ${u} stays ${was}.`)
      } else {
        children++
        tree.add(i)
        v = ''
        visit(to, i)
        edge = i
        v = to
        const was = low.get(u)!
        low.set(u, Math.min(was, low.get(to)!))
        step(6, `Back at ${u}. ${to} can get back to number ${low.get(to)}. ${low.get(u)! < was ? `Through ${to}, ${u} can do so too, so its low number becomes ${low.get(u)}.` : `The low number of ${u} stays ${was}.`}`)
        if (low.get(to)! > time.get(u)!) {
          bridges.add(i)
          step(7, `The low number of ${to} is ${low.get(to)}, larger than ${time.get(u)}, the number of ${u}. ${to} has no other way back, so the edge ${u} to ${to} is a bridge. Without it the graph falls apart.`)
        }
        if (from && low.get(to)! >= time.get(u)! && !cuts.has(u)) {
          cuts.add(u)
          step(8, `${to} cannot get back past ${u}, because its low number ${low.get(to)} is not smaller than ${time.get(u)}. So ${u} is a cut node. If it goes away, ${to} is cut off.`)
        }
      }
      edge = -1
      v = ''
    }
    if (!from && children > 1) {
      cuts.add(u)
      step(9, `${u} is where the search began, and ${children} separate branches hang on it. They meet only at ${u}, so ${u} is a cut node.`)
    }
    path.pop()
  }
  for (const { id } of g.nodes) if (!time.has(id)) visit(id, -1)
  const ends = [...bridges].map(i => `${g.edges[i][0]}–${g.edges[i][1]}`)
  step(10, `The search is over. ${cuts.size ? `Cut nodes: ${names([...cuts].sort())}.` : 'There is no cut node.'} ${ends.length ? `Bridges: ${names(ends)}.` : 'There is no bridge.'}${cuts.size || ends.length ? '' : ' The graph survives the loss of any one node or edge.'}`)
  return frames
}

const topic: Topic<GraphInput, Net> = {
  ...network,
  slug: 'articulation-points-and-bridges',
  title: 'Articulation points and bridges',
  graph: { shape: 'even' },
  start: drawn('A 4 12, B 8 88, C 32 50, D 58 50, E 82 8, F 80 92, G 98 48', 'A B, A C, B C, C D, D E, D F, E F, E G'),
  legend: [['focus', 'Here now'], ['move', 'On the path'], ['look', 'Being checked'], ['done', 'Finished'], ['red', 'Cut node or bridge']],
  pseudo: [
    'visit(u)',
    '  time(u) = low(u) = next number',
    '  for each other edge from u to v',
    '    if v is already visited',
    '      low(u) = min(low(u), time(v))',
    '    else',
    '      visit(v), low(u) = min(low(u), low(v))',
    '      if low(v) > time(u), u–v is a bridge',
    '      if low(v) >= time(u), u is a cut node',
    '  // the first node: only with 2 branches',
    'visit every node not yet visited',
  ],
  run,
}
export default topic
