import type { Topic } from '../../engine/types.ts'
import type { GraphInput } from '../../engine/graphs.ts'
import { film, type Net } from '../../engine/network.ts'
import { cut, flowTopic, type Move, pipes, pushed, room } from '../../engine/flow.ts'

function run(g: GraphInput) {
  const { flow, moves, text, push } = pipes(g)
  const [s, t] = [g.start, g.end!]
  let level = new Map<string, number>()
  let dead = new Set<string>()
  let path: Move[] = []
  let ready = false
  let total = 0
  let phase = 0
  const { step, counts, frames } = film(g, ['Edges checked', 'Paths found', 'Total flow'], () => {
    counts['Total flow'] = total
    const up = new Set([...level.keys()].flatMap(id => moves(id)).filter(m => level.get(m.to) === level.get(m.from)! + 1).map(m => m.i))
    return {
      node: id => ({ tone: dead.has(id) ? 'red' : path.some(m => m.from === id || m.to === id) ? (ready ? 'done' : 'focus') : level.has(id) ? 'look' : 'idle', tag: level.has(id) ? String(level.get(id)) : '', ring: id === s || id === t ? 'ink' : undefined }),
      edge: (_a, _b, i) => ({ tone: path.some(m => m.i === i) ? (ready ? 'done' : 'focus') : up.has(i) ? 'look' : flow[i] === g.edges[i][2] ? 'soft' : null, text: text(i) }),
      rows: [{ name: 'Nodes by level', items: [...level].map(([id, n]) => ({ id, text: `${id} ${n}`, tone: dead.has(id) ? 'red' : 'idle' })), room: g.nodes.length, chars: 3 }],
    }
  })
  step(1, `How much can flow from ${s} to ${t}? The label 0/7 means that 0 flows now and at most 7 fits. At first nothing flows anywhere.`)
  for (;;) {
    phase++
    level = new Map([[s, 0]])
    dead = new Set()
    for (const u of level.keys()) for (const m of moves(u)) {
      counts['Edges checked']++
      if (!level.has(m.to)) level.set(m.to, level.get(u)! + 1)
    }
    if (!level.has(t)) break
    step(3, `Phase ${phase}. Number each node with its fewest steps from ${s}, using only edges with free space. ${t} is on level ${level.get(t)}. A path may only go up by one level at each step, along the yellow edges.`)
    const go = (u: string): boolean => {
      if (u === t) return true
      for (const m of moves(u)) {
        if (level.get(m.to) !== level.get(u)! + 1 || dead.has(m.to)) continue
        counts['Edges checked']++
        path.push(m)
        if (go(m.to)) return true
        path.pop()
      }
      dead.add(u)
      if (u !== s) step(6, `${u} is a dead end now. No free edge leads up one level from there. Cross it out until the next phase.`)
      return false
    }
    while (go(s)) {
      ready = true
      counts['Paths found']++
      step(6, `A path that goes up level by level: ${[s, ...path.map(m => m.to)].join(', ')}. ${room(path)}`)
      total += Math.min(...path.map(m => m.room))
      const sent = push(path)
      step(7, pushed(path, sent, total))
      path = []
      ready = false
    }
    path = []
    step(8, `No path goes up to ${t} any more, so phase ${phase} is over. Number the levels again.`)
  }
  step(4, `${t} gets no level, because no free way leads there. ${cut(g, new Set(level.keys()), total)}`)
  return frames
}

const topic: Topic<GraphInput, Net> = {
  ...flowTopic,
  slug: 'maximum-flow-dinic',
  title: 'Dinic’s algorithm',
  legend: [['look', 'Has a level, or goes up one level'], ['focus', 'On the way'], ['done', 'Path from source to sink'], ['red', 'Dead end in this phase'], ['soft', 'Full edge']],
  pseudo: [
    'dinic(graph, source, sink)',
    '  flow of every edge = 0',
    '  repeat',
    '    level(v) = fewest free steps from source',
    '    if the sink has no level, return total',
    '    repeat',
    '      find a path up one level at each step',
    '      send its least free space along it',
    '    until there is no such path',
  ],
  run,
}
export default topic
