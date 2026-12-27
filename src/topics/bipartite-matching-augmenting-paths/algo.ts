import type { Topic } from '../../engine/types.ts'
import { drawn, type GraphInput } from '../../engine/graphs.ts'
import { film, names, near, type Net, network } from '../../engine/network.ts'
import { plural } from '../../engine/record.ts'

function run(g: GraphInput) {
  const adj = near(g)
  const upper = g.nodes.filter(p => p.y === 0).map(p => p.id)
  const mate = new Map<string, string>()
  const tried = new Set<string>()
  const path: string[] = []
  let edge = -1
  const pairs = () => upper.filter(a => mate.has(a))
  const { step, counts, frames } = film(g, ['Edges checked', 'Pairs'], () => {
    counts.Pairs = pairs().length
    return {
      node: id => ({ tone: id === path.at(-1) ? 'focus' : path.includes(id) ? 'move' : tried.has(id) ? 'soft' : mate.has(id) ? 'done' : 'idle' }),
      edge: (a, b, i) => (i === edge ? 'look' : mate.get(a) === b ? 'done' : null),
      rows: [{ name: 'Pairs so far', items: pairs().map(a => ({ id: `m${a}`, text: `${a}–${mate.get(a)}`, tone: path.includes(a) ? 'move' : 'done' })), room: Math.ceil(g.nodes.length / 2), chars: 3 }],
    }
  })
  step(1, `Pair up the letters with the numbers. An edge shows who fits together, and nobody may be in two pairs. We want as many pairs as possible. Give each letter a turn.`)
  const find = (a: string): boolean => {
    path.push(a)
    for (const { to: b, i } of adj.get(a)!) {
      if (tried.has(b)) continue
      tried.add(b)
      edge = i
      counts['Edges checked']++
      const other = mate.get(b)
      if (other) {
        step(6, `${a} could take ${b}, but ${b} is already paired with ${other}. Ask ${other} to look for someone else.`)
        path.push(b)
        edge = -1
        const moved = find(other)
        path.pop()
        edge = i
        if (!moved) {
          step(6, `${other} cannot move, so ${b} is not free for ${a}.`)
          edge = -1
          continue
        }
      }
      // The other letter has a new partner already, so only this pair is written.
      mate.set(a, b)
      mate.set(b, a)
      step(7, other ? `${other} has moved to ${mate.get(other)}, so ${b} is free. Pair ${a} with ${b}.` : `${b} is free. Pair ${a} with ${b}.`)
      edge = -1
      path.pop()
      return true
    }
    path.pop()
    return false
  }
  for (const a of upper) {
    tried.clear()
    path.push(a)
    step(2, `It is the turn of ${a}. ${adj.get(a)!.length ? `It fits with ${names(adj.get(a)!.map(e => e.to))}.` : 'It fits with nobody.'}`)
    path.pop()
    if (!find(a)) {
      path.push(a)
      step(8, adj.get(a)!.length ? `Nobody ${a} fits with can be made free. ${a} stays alone.` : `${a} stays alone.`)
      path.pop()
    }
  }
  tried.clear()
  const alone = upper.filter(a => !mate.has(a))
  step(9, `Every letter had its turn. There are ${plural(pairs().length, 'pair')}, and more are not possible.${alone.length ? ` ${names(alone)} ${alone.length > 1 ? 'stay' : 'stays'} alone.` : ''}`)
  return frames
}

const topic: Topic<GraphInput, Net> = {
  ...network,
  slug: 'bipartite-matching-augmenting-paths',
  title: 'Bipartite matching with augmenting paths',
  input: { ...network.input, max: 14, phoneMax: 10 },
  graph: { shape: 'sides' },
  start: drawn('A 12.5 0, B 37.5 0, C 62.5 0, D 87.5 0, 1 12.5 100, 2 37.5 100, 3 62.5 100, 4 87.5 100', 'A 1, A 2, B 1, C 2, C 3, D 3, D 4'),
  legend: [['focus', 'Looking for a partner'], ['look', 'Edge being checked'], ['move', 'May have to change'], ['done', 'Paired'], ['soft', 'Already asked in this turn']],
  pseudo: [
    'maximumMatching(graph)',
    '  nobody is paired',
    '  for each letter a: find(a)',
    'find(a)',
    '  for each number b that fits a',
    '    if b was not asked in this turn',
    '      if b is free, or find(partner of b)',
    '        pair a with b, return true',
    '  return false',
    'the pairs are the answer',
  ],
  run,
}
export default topic
