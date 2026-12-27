import type { Topic } from '../../engine/types.ts'
import { drawn, type GraphInput } from '../../engine/graphs.ts'
import { film, names, near, type Net, network } from '../../engine/network.ts'
import { plural } from '../../engine/record.ts'

function run(g: GraphInput) {
  const adj = near(g)
  const upper = g.nodes.filter(p => p.y === 0).map(p => p.id)
  const mate = new Map<string, string>()
  let level = new Map<string, number>()
  const used = new Set<string>()
  let path: string[] = []
  let phase = 0
  const on = (a: string, b: string) => path.some((id, k) => k > 0 && [a, b].includes(id) && [a, b].includes(path[k - 1]))
  const pairs = () => upper.filter(a => mate.has(a))
  const { step, counts, frames } = film(g, ['Edges checked', 'Pairs'], () => {
    counts.Pairs = pairs().length
    return {
      node: id => ({ tone: path.includes(id) ? 'move' : used.has(id) ? 'soft' : mate.has(id) ? 'done' : level.has(id) ? 'look' : 'idle', tag: level.has(id) ? String(level.get(id)) : '' }),
      edge: (a, b, i) => (path.length && on(a, b) ? (mate.get(a) === b ? 'done' : 'move') : mate.get(a) === b ? 'done' : level.has(a) && level.get(b) === level.get(a)! + 1 && i >= 0 ? 'look' : null),
      rows: [{ name: 'Pairs so far', items: pairs().map(a => ({ id: `m${a}`, text: `${a}–${mate.get(a)}`, tone: path.includes(a) ? 'move' : 'done' })), room: Math.ceil(g.nodes.length / 2), chars: 3 }],
    }
  })
  step(1, 'Pair up the letters with the numbers. An edge shows who fits together, and nobody may be in two pairs. We want as many pairs as possible.')
  for (;;) {
    phase++
    const free = upper.filter(a => !mate.has(a))
    level = new Map(free.map(a => [a, 0]))
    used.clear()
    // From a letter go along any edge. From a number go only to its partner. Stop at the first level with a free number.
    let last = Infinity
    for (const [u, d] of level) {
      if (d >= last) continue
      if (!upper.includes(u)) {
        level.set(mate.get(u)!, d + 1)
        continue
      }
      for (const { to } of adj.get(u)!) {
        counts['Edges checked']++
        if (level.has(to)) continue
        level.set(to, d + 1)
        if (!mate.has(to)) last = d + 1
      }
    }
    if (last === Infinity) {
      step(4, `Phase ${phase}. ${free.length ? `From ${names(free)} no way leads to a free number.` : 'No letter is free any more.'} So there are ${plural(pairs().length, 'pair')}, and more are not possible.`)
      return frames
    }
    step(3, `Phase ${phase}. Search from all free letters at once: ${names(free)}. The numbers show the steps. ${last === 1 ? 'A free number is only 1 step away.' : `The nearest free number is ${last} steps away. Going down we may use any edge, going up only a green one.`}`)
    const go = (a: string): string[] | null => {
      used.add(a)
      for (const { to: b } of adj.get(a)!) {
        counts['Edges checked']++
        if (used.has(b) || level.get(b) !== level.get(a)! + 1) continue
        used.add(b)
        if (!mate.has(b)) return level.get(b) === last ? [a, b] : null
        const rest = used.has(mate.get(b)!) ? null : go(mate.get(b)!)
        if (rest) return [a, b, ...rest]
      }
      return null
    }
    for (const a of free) {
      const found = go(a)
      if (!found) {
        path = [a]
        step(6, `From ${a} there is no such path that is still unused. ${a} has to wait for the next phase.`)
        path = []
        continue
      }
      path = found
      step(6, found.length === 2 ? `${a} can go straight to ${found[1]}, which is free.` : `A path from ${a} to a free number: ${found.join(', ')}. Every second edge on it is a pair now.`)
      for (let k = 0; k < found.length; k += 2) {
        mate.set(found[k], found[k + 1])
        mate.set(found[k + 1], found[k])
      }
      step(7, found.length === 2 ? `Pair ${a} with ${found[1]}. There are now ${plural(pairs().length, 'pair')}.` : `Swap the pairs along the path: ${names(found.flatMap((x, k) => (k % 2 ? [] : [`${x}–${found[k + 1]}`])))}. That makes one pair more, ${pairs().length} in all.`)
      path = []
    }
  }
}

const topic: Topic<GraphInput, Net> = {
  ...network,
  slug: 'bipartite-matching-hopcroft-karp',
  title: 'Hopcroft-Karp',
  input: { ...network.input, max: 14, phoneMax: 10 },
  graph: { shape: 'sides' },
  start: drawn('A 12.5 0, B 37.5 0, C 62.5 0, D 87.5 0, 1 12.5 100, 2 37.5 100, 3 62.5 100, 4 87.5 100', 'A 1, A 2, B 1, C 2, C 3, D 3, D 4'),
  legend: [['look', 'Reached by the search'], ['move', 'On the path'], ['done', 'Paired'], ['soft', 'Already used in this phase']],
  pseudo: [
    'hopcroftKarp(graph)',
    '  nobody is paired',
    '  repeat',
    '    BFS from all free letters gives levels',
    '    if no free number is reached, stop',
    '    for each free letter a',
    '      find a path level by level, by DFS',
    '      swap paired and unpaired edges on it',
  ],
  run,
}
export default topic
