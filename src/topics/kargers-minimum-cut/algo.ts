import type { Tone, Topic } from '../../engine/types.ts'
import { drawn, type GraphInput } from '../../engine/graphs.ts'
import { film, names, type Net, network, PARTS } from '../../engine/network.ts'
import { fixed, pickInt } from '../../engine/random.ts'
import { plural } from '../../engine/record.ts'

const ROUNDS = 5

function run(g: GraphInput) {
  // The same graph always gets the same luck, so a run can be shown again.
  const rnd = fixed(97 + g.edges.reduce((sum, [a, b], i) => sum + (i + 3) * (a.charCodeAt(0) * 31 + b.charCodeAt(0)), 0))
  const ids = g.nodes.map(n => n.id)
  const n = ids.length
  let group = new Map(ids.map(id => [id, id]))
  let picked = -1
  let cut: number[] = []
  const found: number[] = []
  let best: { cut: number[]; group: Map<string, string> } | null = null
  let over = false
  const { step, counts, frames } = film(g, ['Edges contracted', 'Best cut'], () => {
    const roots = [...new Set(group.values())]
    const big = roots.filter(r => ids.filter(id => group.get(id) === r).length > 1 || roots.length <= 2)
    const colour = (id: string): Tone => (big.includes(group.get(id)!) ? PARTS[big.indexOf(group.get(id)!) % PARTS.length] : 'idle')
    return {
      node: id => ({ tone: colour(id) }),
      edge: (a, b, i) => (i === picked ? 'look' : cut.includes(i) ? 'red' : group.get(a) === group.get(b) ? { tone: colour(a) } : null),
      rows: [{ name: 'cut of each round', room: ROUNDS, items: found.map((size, i) => ({ id: `cut${i}`, text: String(size), tone: over && size === best!.cut.length ? 'done' as const : i === found.length - 1 && !over ? 'look' as const : 'idle' as const })) }],
    }
  })
  counts['Best cut'] = g.edges.length
  step(0, `Which edges must be cut to split this graph into two parts? We want as few as possible. Karger's idea: join nodes at random until only two groups are left.`)
  for (let round = 1; round <= ROUNDS; round++) {
    group = new Map(ids.map(id => [id, id]))
    picked = -1
    cut = []
    let groups = n
    const merges: string[] = []
    while (groups > 2) {
      const open = g.edges.map((_, i) => i).filter(i => group.get(g.edges[i][0]) !== group.get(g.edges[i][1]))
      if (!open.length) break
      picked = open[pickInt(0, open.length - 1, rnd)]
      const [a, b] = g.edges[picked]
      const [keep, gone] = [group.get(a)!, group.get(b)!]
      for (const id of ids) if (group.get(id) === gone) group.set(id, keep)
      groups--
      counts['Edges contracted']++
      merges.push(`${a}–${b}`)
      const all = ids.filter(id => group.get(id) === keep)
      if (round === 1) step(4, `Choose a random edge between two groups: ${a}–${b}. Join its ends. ${names(all)} are one group now. ${groups > 2 ? `${groups} groups are left.` : 'Only two groups are left, so stop.'}`)
    }
    picked = -1
    // With no edge between the groups, any of them can stand alone.
    if (groups > 2) for (const id of ids) if (group.get(id) !== group.get(ids[0])) group.set(id, 'rest')
    cut = g.edges.map((_, i) => i).filter(i => group.get(g.edges[i][0]) !== group.get(g.edges[i][1]))
    found.push(cut.length)
    const better = !best || cut.length < best.cut.length
    if (better) best = { cut, group: new Map(group) }
    counts['Best cut'] = best!.cut.length
    const [one, two] = [ids.filter(id => group.get(id) === group.get(ids[0])), ids.filter(id => group.get(id) !== group.get(ids[0]))]
    step(5, `Round ${round}: ${round > 1 && merges.length ? `join along ${names(merges)}. ` : ''}The groups are ${one.join('')} and ${two.join('')}. ${cut.length ? `${plural(cut.length, 'edge')} ${cut.length === 1 ? 'runs' : 'run'} between them, so this cut has size ${cut.length}.` : 'No edge runs between them, so nothing has to be cut.'} ${round === 1 ? '' : better ? 'That is the best so far.' : `The best is still ${best!.cut.length}.`}`.trim())
    if (!cut.length) break
  }
  over = true
  group = best!.group
  cut = best!.cut
  // Small graphs can be checked by trying all ways to split the nodes.
  let least = Infinity
  for (let set = 1; set < 2 ** (n - 1); set++) {
    const inside = new Set(ids.filter((_, i) => set & (1 << i)))
    least = Math.min(least, g.edges.filter(([a, b]) => inside.has(a) !== inside.has(b)).length)
  }
  step(6, `The smallest cut found has size ${cut.length}${cut.length ? `: ${names(cut.map(i => `${g.edges[i][0]}–${g.edges[i][1]}`))}` : ''}. ${least === cut.length ? 'We tried all ways to split this small graph, and none is better.' : `This time luck was missing: a cut of size ${least} exists. More rounds would find it.`}${cut.length ? ` One round finds the best cut with a chance of at least ${n < 3 ? 1 : `2 / (${n} × ${n - 1})`}.` : ''}`)
  return frames
}

const topic: Topic<GraphInput, Net> = {
  slug: 'kargers-minimum-cut',
  title: 'Karger’s minimum cut',
  ...network,
  input: { ...network.input, max: 9, phoneMax: 8 },
  graph: {},
  start: drawn('A 4 10, B 8 90, C 34 18, D 38 80, E 64 20, F 60 84, G 96 12, H 92 90', 'A B, A C, A D, B C, B D, C D, C E, D F, E F, E G, E H, F G, F H, G H'),
  legend: [['look', 'Chosen edge'], ['done', 'One group'], ['focus', 'Another group'], ['red', 'Cut']],
  pseudo: [
    'minimumCut(graph, rounds)',
    '  repeat for each round',
    '    each node is a group of its own',
    '    while there are more than 2 groups',
    '      join both ends of a random edge',
    '    cut = edges between the 2 groups',
    '  return the smallest cut of all rounds',
  ],
  run,
}
export default topic
