import type { Topic } from '../../engine/types.ts'
import { drawn, type GraphInput } from '../../engine/graphs.ts'
import { chips, film, names, near, type Net, network, PARTS } from '../../engine/network.ts'
import { plural } from '../../engine/record.ts'

function run(g: GraphInput) {
  const adj = near(g)
  const number = new Map<string, number>()
  const stack: string[] = []
  const used = new Set<number>()
  let count = 0
  let u = ''
  let fresh: string[] = []
  const n = g.nodes.length
  const part = (id: string) => PARTS[(number.get(id)! - 1) % PARTS.length]
  const { step, counts, frames } = film(g, ['Edges checked', 'Components'], () => ({
    node: id => ({ tone: number.has(id) ? part(id) : 'idle', tag: number.has(id) ? String(number.get(id)) : '', ring: id === u ? 'ink' : fresh.includes(id) ? 'soft' : undefined }),
    edge: (a, _b, i) => (used.has(i) ? part(a) : null),
    rows: [{ name: 'Stack, still to look at', items: chips(stack, part), room: n }],
  }))
  for (const { id: s } of g.nodes) {
    if (number.has(s)) {
      u = s
      step(2, `${s} already has number ${number.get(s)}, so it belongs to a part we know. Go on.`)
      u = ''
      continue
    }
    count++
    counts.Components = count
    number.set(s, count)
    stack.push(s)
    fresh = [s]
    step(4, `${s} has no number yet, so it lies in a part we have not seen. Call it part ${count}, give ${s} the number ${count}, and put ${s} on the stack.`)
    while (stack.length) {
      u = stack.pop()!
      fresh = []
      for (const { to, i } of adj.get(u)!) {
        counts['Edges checked']++
        used.add(i)
        if (number.has(to)) continue
        number.set(to, count)
        stack.push(to)
        fresh.push(to)
      }
      step(7, `Take ${u} from the stack. ${fresh.length ? `Its ${fresh.length > 1 ? 'neighbours' : 'neighbour'} ${names(fresh)} ${fresh.length > 1 ? 'have' : 'has'} no number yet, so ${fresh.length > 1 ? 'they get' : 'it gets'} ${count} too and ${fresh.length > 1 ? 'go' : 'goes'} on the stack.` : adj.get(u)!.length ? 'All its neighbours already have their number.' : 'It has no neighbours at all.'}`)
    }
    u = ''
    fresh = []
    const mine = g.nodes.filter(p => number.get(p.id) === count).map(p => p.id)
    step(5, `The stack is empty, so part ${count} is complete. It holds ${names(mine)}.`)
  }
  step(8, count === 1 ? 'Every node has the number 1. The whole graph is one part, so it is connected.' : `Every node has a number. The graph has ${plural(count, 'component')}. Two nodes have a path between them exactly when their numbers are the same.`)
  return frames
}

const topic: Topic<GraphInput, Net> = {
  ...network,
  slug: 'connected-components',
  title: 'Connected components',
  graph: { shape: 'parts' },
  start: drawn('A 6 12, B 34 8, C 10 84, D 36 78, E 62 14, F 94 10, G 62 86, H 92 80', 'A B, A C, C D, B D, E F, G H'),
  legend: [['done', 'Part 1'], ['focus', 'Part 2'], ['move', 'Part 3'], ['ink', 'Ring: here now'], ['idle', 'No number yet']],
  pseudo: [
    'components(graph)',
    '  for each node s',
    '    if s already has a number, skip it',
    '    count = count + 1',
    '    number(s) = count, add s to the stack',
    '    while the stack is not empty',
    '      take u from the stack',
    '      number and add each new neighbour',
    '  return count',
  ],
  run,
}
export default topic
