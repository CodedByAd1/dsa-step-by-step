import type { Topic } from '../../engine/types.ts'
import { drawn, type GraphInput } from '../../engine/graphs.ts'
import { film, names, type Net, network } from '../../engine/network.ts'
import { plural } from '../../engine/record.ts'

function run(g: GraphInput) {
  const group = new Map(g.nodes.map(p => [p.id, p.id]))
  const tree = new Set<number>()
  let picks = new Map<string, number>()
  let now = ''
  let round = 0
  let total = 0
  const groups = () => [...new Set(group.values())].sort()
  const label = (i: number) => `${g.edges[i][0]}${g.edges[i][1]}`
  const { step, counts, frames } = film(g, ['Edges looked at', 'Total length'], () => {
    counts['Total length'] = total
    return {
      node: id => ({ tone: group.get(id) === now ? 'focus' : g.edges.some((e, i) => tree.has(i) && e.includes(id)) ? 'done' : 'idle', tag: group.get(id) }),
      edge: (_a, _b, i) => ({ tone: tree.has(i) ? 'done' : picks.get(now) === i ? 'look' : [...picks.values()].includes(i) ? 'move' : null, text: String(g.edges[i][2]) }),
      rows: [{ name: 'Group: its shortest edge', items: groups().map(p => ({ id: `q${p}`, text: picks.has(p) ? `${p}: ${label(picks.get(p)!)} ${g.edges[picks.get(p)!][2]}` : `${p}:`, tone: p === now ? 'focus' : picks.has(p) ? 'move' : 'idle' })), room: g.nodes.length, chars: 8 }],
    }
  })
  step(1, 'We want to join all nodes with as little length as possible. At first every node is a group of its own. The letter next to a node names its group.')
  while (groups().length > 1) {
    round++
    picks = new Map()
    step(3, `Round ${round}. There are ${groups().length} groups. Each one now looks for the shortest edge that leads out of it.`)
    for (now of groups()) {
      const out = g.edges.flatMap((e, i) => ((group.get(e[0]) === now) !== (group.get(e[1]) === now) ? [i] : []))
      counts['Edges looked at'] += out.length
      // Equal lengths are decided by the place in the list. Otherwise the picks could close a cycle.
      out.sort((p, q) => g.edges[p][2] - g.edges[q][2] || p - q)
      if (!out.length) {
        step(4, `No edge leads out of group ${now}.`)
        continue
      }
      const twice = [...picks.values()].includes(out[0])
      picks.set(now, out[0])
      step(4, `Group ${now} has ${plural(out.length, 'edge')} leading out. The shortest is ${label(out[0])}, with length ${g.edges[out[0]][2]}.${twice ? ' Another group has chosen the same edge. That is fine.' : ''}`)
    }
    now = ''
    const added = [...new Set(picks.values())]
    if (!added.length) break
    for (const i of added) {
      tree.add(i)
      total += g.edges[i][2]
      const [p, q] = [group.get(g.edges[i][0])!, group.get(g.edges[i][1])!].sort()
      for (const [id, of] of group) if (of === q) group.set(id, p)
    }
    picks = new Map()
    const left = groups()
    step(5, `Add all chosen edges at once: ${names(added.map(label))}. Joined groups become one, so ${left.length === 1 ? 'only one group is left' : `${left.length} groups are left: ${names(left)}`}. The total length is ${total}.`)
  }
  const parts = groups().length
  step(6, parts > 1 ? `No edge leads from one group to another, so ${parts} groups stay apart. The graph is not connected, and each part has its own tree. The total length is ${total}.` : `All nodes are in one group after ${plural(round, 'round')}. The green edges are a minimum spanning tree, with the total length ${total}.`)
  return frames
}

const topic: Topic<GraphInput, Net> = {
  ...network,
  slug: 'boruvkas-algorithm',
  title: 'Borůvka’s algorithm',
  graph: { number: 'length' },
  start: drawn('A 4 45, B 30 6, C 32 90, D 50 48, E 72 4, F 74 92, G 97 46', 'A B 7, A C 3, B D 2, C D 4, B E 6, C F 8, D E 9, D F 5, E G 1, F G 10'),
  legend: [['focus', 'Group choosing now'], ['look', 'Its shortest edge'], ['move', 'Chosen in this round'], ['done', 'In the tree']],
  pseudo: [
    'boruvka(graph)',
    '  every node is a group of its own',
    '  while there is more than one group',
    '    for each group',
    '      find the shortest edge leading out',
    '    add these edges, join their groups',
    '  return the added edges',
  ],
  run,
}
export default topic
