import type { Topic } from '../../engine/types.ts'
import { drawn, type GraphInput } from '../../engine/graphs.ts'
import { chips, film, names, near, type Net, network, PARTS } from '../../engine/network.ts'
import { plural } from '../../engine/record.ts'

function run(g: GraphInput) {
  const adj = near(g)
  const time = new Map<string, number>()
  const low = new Map<string, number>()
  const stack: string[] = []
  const number = new Map<string, number>()
  const tree = new Set<number>()
  let count = 0
  let u = ''
  let v = ''
  let edge = -1
  const part = (id: string) => PARTS[(number.get(id)! - 1) % PARTS.length]
  const { step, counts, frames } = film(g, ['Edges checked', 'Components'], () => ({
    node: id => ({
      tone: number.has(id) ? part(id) : id === u ? 'look' : time.has(id) ? 'soft' : 'idle',
      tag: time.has(id) ? `${time.get(id)} / ${low.get(id)}` : '',
      ring: id === v ? 'look' : id === u && number.has(id) ? 'ink' : undefined,
    }),
    edge: (a, b, i) => (i === edge ? 'look' : number.has(a) && number.get(a) === number.get(b) ? part(a) : tree.has(i) ? 'soft' : null),
    rows: [{ name: 'Stack, no component yet', items: chips(stack, id => (id === u ? 'look' : 'soft')), room: g.nodes.length }],
  }))
  const visit = (x: string, from: string) => {
    time.set(x, time.size + 1)
    low.set(x, time.get(x)!)
    stack.push(x)
    u = x
    step(1, `${from ? `Go to ${x}` : `${x} has no number yet, so begin there`}. It is visited as number ${time.get(x)}. Its low number is also ${time.get(x)} for now. Put ${x} on the stack.`)
    for (const { to, i } of adj.get(x)!) {
      counts['Edges checked']++
      edge = i
      if (!time.has(to)) {
        tree.add(i)
        visit(to, x)
        u = x
        v = to
        edge = i
        const was = low.get(x)!
        low.set(x, Math.min(was, low.get(to)!))
        step(4, `Back at ${x}. ${to} has the low number ${low.get(to)}. ${low.get(x)! < was ? `That is smaller than ${was}, so ${x} takes it over.` : `The low number of ${x} stays ${was}.`}`)
      } else if (stack.includes(to)) {
        v = to
        const was = low.get(x)!
        low.set(x, Math.min(was, time.get(to)!))
        step(6, `${x} points at ${to}, which is still on the stack and was visited as number ${time.get(to)}. ${low.get(x)! < was ? `So ${x} can get back to there. Its low number becomes ${low.get(x)}.` : `The low number of ${x} stays ${was}.`}`)
      } else {
        v = to
        step(5, `${x} points at ${to}, but ${to} already belongs to component ${number.get(to)}. Skip it.`)
      }
      v = ''
      edge = -1
    }
    if (low.get(x) === time.get(x)) {
      count++
      counts.Components = count
      const mine = stack.splice(stack.indexOf(x))
      mine.forEach(id => number.set(id, count))
      step(8, `Both numbers of ${x} are ${time.get(x)}, so ${x} cannot get back to an earlier node. Take everything down to ${x} off the stack. Component ${count} is ${names(mine)}.`)
    } else step(7, `${x} has the low number ${low.get(x)}, which is smaller than its own number ${time.get(x)}. So it can get back to an earlier node, and it stays on the stack.`)
    u = from
  }
  for (const { id } of g.nodes) if (!time.has(id)) visit(id, '')
  step(9, `One search was enough. The graph has ${plural(count, 'strongly connected component')}. Inside each one, every node can reach every other node.`)
  return frames
}

const topic: Topic<GraphInput, Net> = {
  ...network,
  slug: 'strongly-connected-components-tarjan',
  title: 'Tarjan’s algorithm',
  graph: { directed: true },
  start: drawn('A 4 12, B 34 6, C 14 88, D 48 78, E 66 8, F 96 14, G 88 90', 'A B, B C, C A, B D, D E, E F, F D, F G', { directed: true }),
  legend: [['look', 'Here now'], ['soft', 'On the stack'], ['done', 'Component 1'], ['focus', 'Component 2'], ['move', 'Component 3']],
  pseudo: [
    'visit(u)',
    '  time(u) = low(u) = next number, push(u)',
    '  for each edge from u to v',
    '    if v has no number yet',
    '      visit(v), low(u) = min(low(u), low(v))',
    '    else if v is on the stack',
    '      low(u) = min(low(u), time(v))',
    '  if low(u) = time(u)',
    '    pop down to u, that is one component',
    'visit every node without a number',
  ],
  run,
}
export default topic
