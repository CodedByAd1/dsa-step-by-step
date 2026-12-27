import type { Topic } from '../../engine/types.ts'
import { drawn, type GraphInput } from '../../engine/graphs.ts'
import { chips, film, names, type Net, type NetEdge, network } from '../../engine/network.ts'
import { plural } from '../../engine/record.ts'

function run(g: GraphInput) {
  const ids = g.nodes.map(n => n.id)
  const n = ids.length
  const missing: [string, string][] = []
  let old: 'plain' | 'faint' | 'clique' = 'plain'
  let now = ''
  let cover: string[] = []
  let over = false
  const { step, counts, frames } = film(g, ['New edges', 'Groups tried'], () => ({
    node: id => ({ tone: now === id ? 'look' : cover.includes(id) ? 'red' : over ? 'done' : 'idle' }),
    edge: (a, b) => (old === 'clique' && !cover.includes(a) && !cover.includes(b) ? 'done' : { tone: old === 'plain' ? 'soft' : null }),
    more: missing.map(([a, b]): NetEdge => ({ a, b, tone: now && (a === now || b === now) ? 'look' : 'move', dash: true })),
    rows: [
      { name: 'vertex cover of the new graph', room: n, items: chips(cover, () => 'red') },
      { name: 'clique of the old graph', room: n, items: over ? ids.filter(id => !cover.includes(id)).map(id => ({ id: `q${id}`, text: id, tone: 'done' as const })) : [] },
    ],
  }))
  step(0, 'Which nodes are all joined to each other? The largest such group is the largest clique. We find it with a method for another problem: vertex cover.')
  ids.forEach((a, i) => {
    const fresh = ids.slice(i + 1).filter(b => !g.edges.some(e => e.includes(a) && e.includes(b)))
    if (!fresh.length) return
    now = a
    for (const b of fresh) missing.push([a, b])
    counts['New edges'] = missing.length
    step(1, `${a} is not joined to ${names(fresh)}. So join them in the new graph.${i === ids.findIndex(v => missing[0][0] === v) ? ' It is drawn with dashes, and has exactly the edges that are missing in the old graph.' : ''}`)
  })
  now = ''
  old = 'faint'
  step(2, missing.length ? `Now look only at the ${plural(missing.length, 'dashed edge')}. We want as few nodes as possible that touch all of them. That is a smallest vertex cover.` : 'No edge is missing, so the new graph has no edges at all. Nothing has to be covered.')
  const covers = (set: string[]) => missing.every(([a, b]) => set.includes(a) || set.includes(b))
  function pick(size: number, from: number, set: string[]): string[] | null {
    if (!size) {
      counts['Groups tried']++
      return covers(set) ? set : null
    }
    for (let i = from; i <= n - size; i++) {
      const hit = pick(size - 1, i + 1, [...set, ids[i]])
      if (hit) return hit
    }
    return null
  }
  let found: string[] | null = null
  for (let size = 0; !found; size++) {
    const before = counts['Groups tried']
    found = pick(size, 0, [])
    if (found) {
      cover = found
      step(3, size ? `${names(cover)} ${size === 1 ? 'touches' : 'touch'} every dashed edge, and no smaller group does. So the smallest vertex cover has ${plural(size, 'node')}.` : 'So the smallest vertex cover has 0 nodes.')
    } else if (size) {
      const tried = counts['Groups tried'] - before
      step(3, `Try ${size === 1 ? 'each single node' : `all ${tried} groups of ${size} nodes`}. None of them touches every dashed edge, so take one more node.`)
    }
  }
  const rest = ids.filter(id => !cover.includes(id))
  over = true
  step(4, `The other ${rest.length === 1 ? `node is ${rest[0]}` : `nodes are ${names(rest)}`}. ${rest.length === 1 ? 'A single node is always a clique, only a very small one.' : 'No dashed edge can join two of them, because the cover would not touch it.'}`)
  old = 'clique'
  step(4, `${rest.length === 1 ? '' : `No dashed edge means: joined in the old graph. So ${names(rest)} are all joined. `}The largest clique has ${n} − ${cover.length} = ${plural(rest.length, 'node')}.`)
  step(4, 'Making the new graph is quick. So a quick method for vertex cover would find cliques quickly, too. As Clique is NP-hard, Vertex cover must be NP-hard as well.')
  return frames
}

const topic: Topic<GraphInput, Net> = {
  ...network,
  slug: 'reduction-clique-to-vertex-cover',
  title: 'Clique to Vertex cover',
  input: { ...network.input, max: 7, phoneMax: 7 },
  graph: {},
  start: drawn('A 6 30, B 38 2, C 34 60, D 66 40, E 94 8, F 90 92, G 20 98', 'A B, A C, B C, B D, C D, B E, D E, D F, C G, A D'),
  legend: [['move', 'Missing edge'], ['red', 'Vertex cover'], ['done', 'Clique']],
  pseudo: [
    'largestClique(graph)',
    '  join exactly the nodes that are not joined',
    '  // this is the new graph',
    '  cover = smallestVertexCover(new graph)',
    '  return all nodes that are not in cover',
  ],
  run,
}
export default topic
