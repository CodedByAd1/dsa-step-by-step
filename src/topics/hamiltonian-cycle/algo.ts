import type { Topic } from '../../engine/types.ts'
import { drawn, type GraphInput } from '../../engine/graphs.ts'
import { chips, film, names, near, type Net, network, tapStart } from '../../engine/network.ts'
import { plural } from '../../engine/record.ts'

function run(g: GraphInput) {
  const next = near(g)
  const n = g.nodes.length
  const path = [g.start]
  let dead = ''
  let tried = -1
  let over = false
  const { step, counts, frames } = film(g, ['Nodes added', 'Nodes taken back'], () => {
    const used = new Set(path.slice(1).map((b, i) => next.get(path[i])!.find(s => s.to === b)!.i))
    if (over) used.add(next.get(path.at(-1)!)!.find(s => s.to === g.start)!.i)
    return {
      node: id => ({ tone: over ? 'done' : id === dead ? 'red' : id === path.at(-1) ? 'look' : path.includes(id) ? 'focus' : 'idle', tag: path.includes(id) ? String(path.indexOf(id) + 1) : undefined }),
      edge: (_a, _b, i) => (over && used.has(i) ? 'done' : i === tried ? 'red' : used.has(i) ? 'focus' : null),
      rows: [{ name: 'Way so far', items: chips(path, () => (over ? 'done' : 'focus')), room: n }],
    }
  })
  step(0, `Start at ${g.start}, visit each of the ${n} nodes exactly once, and come back along an edge. Is there such a round trip?`)
  const go = (v: string): boolean => {
    if (path.length === n) {
      const home = next.get(v)!.find(s => s.to === g.start)
      // With two nodes the only edge would be used twice.
      if (home && n > 2) return true
      step(2, `All ${n} nodes are on the way, but ${home ? `the edge back to ${g.start} is already used` : `no edge leads from ${v} back to ${g.start}`}. So this way does not work.`)
      return false
    }
    const open = next.get(v)!.filter(s => !path.includes(s.to))
    if (!open.length) step(8, `${v} is a dead end. All its neighbours are on the way already, and ${plural(n - path.length, 'node')} ${n - path.length === 1 ? 'is' : 'are'} missing.`)
    for (const s of open) {
      path.push(s.to)
      dead = ''
      tried = -1
      counts['Nodes added']++
      step(5, `From ${v} go to ${s.to}. ${path.length < n ? `Now ${path.length} of ${n} nodes are on the way.` : 'Now every node is on the way.'}`)
      if (go(s.to)) return true
      path.pop()
      counts['Nodes taken back']++
      dead = s.to
      tried = s.i
      const more = open.slice(open.indexOf(s) + 1)
      step(7, `Go back from ${s.to} to ${v}. ${more.length ? `Next, try ${more[0].to}.` : `${v} has no other neighbour to try.`}`)
    }
    return false
  }
  const lonely = g.nodes.find(p => next.get(p.id)!.length < 2)
  const found = go(g.start)
  dead = ''
  tried = -1
  over = found
  step(found ? 1 : 8, found
    ? `An edge leads back to ${g.start}. The round trip is ${[...path, g.start].join(', ')}. It visits every node once.`
    : `Every way from ${g.start} was tried, so this graph has no such round trip.${lonely ? ` ${lonely.id} shows why: it has ${plural(next.get(lonely.id)!.length, 'edge')}, but a round trip needs one to come and one to leave.` : ''}`)
  return frames
}

const topic: Topic<GraphInput, Net> = {
  slug: 'hamiltonian-cycle',
  title: 'Hamiltonian cycle',
  ...network,
  input: { ...network.input, max: 7, phoneMax: 7 },
  graph: { ends: ['Start from'] },
  start: drawn('A 8 50, B 36 4, C 36 96, D 64 50, E 92 4, F 92 96', 'A B, A C, B C, B D, B E, C D, C F, D E, D F'),
  legend: [['look', 'Current node'], ['focus', 'On the way'], ['red', 'Did not work'], ['done', 'Round trip']],
  pseudo: [
    'extend(v)',
    '  if all nodes are used',
    '    return is there an edge v to start?',
    '  for each neighbour u of v',
    '    if u is not on the way',
    '      add u to the way',
    '      if extend(u), return true',
    '      take u off the way',
    '  return false',
  ],
  run,
  ...tapStart,
}
export default topic
