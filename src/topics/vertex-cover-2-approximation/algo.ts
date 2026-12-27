import type { Topic } from '../../engine/types.ts'
import { drawn, type GraphInput } from '../../engine/graphs.ts'
import { chips, film, names, type Net, network } from '../../engine/network.ts'
import { plural } from '../../engine/record.ts'

/** The smallest cover, by trying all groups. Good for small graphs. */
function smallest(ids: string[], edges: GraphInput['edges']) {
  let best = ids
  for (let set = 0; set < 1 << ids.length; set++) {
    const cover = ids.filter((_, i) => set & (1 << i))
    if (cover.length < best.length && edges.every(([a, b]) => cover.includes(a) || cover.includes(b))) best = cover
  }
  return best
}

function run(g: GraphInput) {
  const cover: string[] = []
  const chosen: number[] = []
  let now = -1
  let best: string[] = []
  const { step, counts, frames } = film(g, ['Edges looked at', 'Nodes in the cover'], () => ({
    node: id => ({ tone: now >= 0 && g.edges[now].includes(id) && !cover.includes(id) ? 'look' : cover.includes(id) ? 'done' : 'idle', ring: best.includes(id) ? 'red' : undefined }),
    edge: (a, b, i) => (i === now ? 'look' : chosen.includes(i) ? 'done' : cover.includes(a) || cover.includes(b) ? null : { tone: 'soft' }),
    rows: [
      { name: 'cover', room: g.nodes.length, items: chips(cover, () => 'done') },
      { name: 'edges chosen', room: Math.floor(g.nodes.length / 2), chars: 3, items: chosen.map(i => ({ id: `e${i}`, text: `${g.edges[i][0]}${g.edges[i][1]}`, tone: 'done' as const })) },
    ],
  }))
  step(1, 'Choose nodes so that every edge has at least one chosen end. Think of guards who watch all corridors. We want few guards, and we want them quickly.')
  g.edges.forEach(([a, b], i) => {
    now = i
    counts['Edges looked at']++
    const by = [a, b].filter(v => cover.includes(v))
    if (by.length) return step(3, `Edge ${a}–${b}: ${names(by)} ${by.length === 1 ? 'is' : 'are'} in the cover already. So this edge is covered, and we go on.`)
    step(3, `Edge ${a}–${b}: neither end is in the cover. One of the two is needed, but we do not know which one.`)
    chosen.push(i)
    cover.push(a, b)
    counts['Nodes in the cover'] = cover.length
    step(4, `So take both, ${a} and ${b}. That is one more than needed at most, and now all edges at ${a} and ${b} are covered.`)
  })
  now = -1
  step(5, `Every edge is covered now, with ${cover.length} nodes. The ${plural(chosen.length, 'chosen edge')} ${chosen.length === 1 ? 'needs' : 'share no node, so any cover needs'} at least ${plural(chosen.length, 'node')}. We took twice as many.`)
  best = smallest(g.nodes.map(n => n.id), g.edges)
  step(5, `So the result is never more than twice the best. Here, trying all groups finds a smallest cover with ${plural(best.length, 'node')}: ${names(best)}. ${best.length === cover.length ? 'So ours is as good as possible.' : `Ours has ${cover.length}.`}`)
  return frames
}

const topic: Topic<GraphInput, Net> = {
  ...network,
  slug: 'vertex-cover-2-approximation',
  title: 'Vertex cover, 2-approximation',
  input: { ...network.input, max: 10, phoneMax: 8 },
  graph: {},
  start: drawn('A 4 20, B 8 92, C 34 50, D 38 4, E 62 96, F 66 42, G 94 10, H 92 82', 'A C, B C, C D, C F, D F, E F, F G, F H, G H'),
  legend: [['look', 'Edge being checked'], ['done', 'In the cover'], ['red', 'Smallest cover']],
  pseudo: [
    'vertexCover(graph)',
    '  cover = empty',
    '  for each edge from u to v',
    '    if neither u nor v is in cover',
    '      add both u and v to cover',
    '  return cover   // at most twice the best',
  ],
  run,
}
export default topic
