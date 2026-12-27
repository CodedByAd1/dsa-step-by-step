import type { Tone, Topic } from '../../engine/types.ts'
import { drawn, type GraphInput } from '../../engine/graphs.ts'
import { film, names, near, type Net, network, PARTS } from '../../engine/network.ts'
import { plural } from '../../engine/record.ts'

function run(g: GraphInput) {
  const adj = near(g)
  const time = new Map<string, number>()
  const low = new Map<string, number>()
  const stack: number[] = []
  const number = new Map<number, number>()
  let count = 0
  let u = ''
  let v = ''
  const part = (k: number): Tone => PARTS[(k - 1) % PARTS.length]
  /** The components that a node lies in. */
  const homes = (id: string) => new Set(g.edges.flatMap((e, i) => (number.has(i) && e.includes(id) ? [number.get(i)!] : [])))
  const { step, counts, frames } = film(g, ['Edges checked', 'Components'], () => ({
    node: id => {
      const mine = homes(id)
      return { tone: id === u ? 'look' : mine.size > 1 ? 'ink' : mine.size ? part([...mine][0]) : time.has(id) ? 'soft' : 'idle', tag: time.has(id) ? `${time.get(id)} / ${low.get(id)}` : '', ring: id === v ? 'look' : undefined }
    },
    edge: (_a, _b, i) => (number.has(i) ? part(number.get(i)!) : stack.includes(i) ? 'look' : null),
    rows: [{ name: 'Stack of edges', items: stack.map(i => ({ id: `e${i}`, text: `${g.edges[i][0]}–${g.edges[i][1]}`, tone: 'look' })), room: Math.min(g.edges.length, 14), chars: 3 }],
  }))
  const visit = (x: string, by: number) => {
    time.set(x, time.size + 1)
    low.set(x, time.get(x)!)
    u = x
    step(1, `${by < 0 ? `Begin at ${x}` : `Go to ${x}`}. It is visited as number ${time.get(x)}, and its low number is the same for now.`)
    for (const { to, i } of adj.get(x)!) {
      if (i === by || (time.has(to) && time.get(to)! > time.get(x)!)) continue
      counts['Edges checked']++
      stack.push(i)
      if (time.has(to)) {
        v = to
        low.set(x, Math.min(low.get(x)!, time.get(to)!))
        step(4, `The edge from ${x} to ${to} leads back to number ${time.get(to)}. Put it on the stack. The low number of ${x} is now ${low.get(x)}.`)
        v = ''
        continue
      }
      step(3, `The edge from ${x} to ${to} leads to a new node. Put the edge on the stack and follow it.`)
      visit(to, i)
      u = x
      v = to
      low.set(x, Math.min(low.get(x)!, low.get(to)!))
      if (low.get(to)! < time.get(x)!) step(5, `Back at ${x}. ${to} can get back to number ${low.get(to)}, which is before ${x}. So the edges stay together. The low number of ${x} is ${low.get(x)}.`)
      else {
        count++
        counts.Components = count
        const mine = stack.splice(stack.indexOf(i))
        mine.forEach(k => number.set(k, count))
        step(7, `Back at ${x}. ${to} cannot get back past ${x}. So take the edges down to ${x}–${to} off the stack. They are component ${count}, with the nodes ${names([...new Set(mine.flatMap(k => g.edges[k].slice(0, 2) as string[]))].sort())}.`)
      }
      v = ''
    }
  }
  for (const { id } of g.nodes) if (!time.has(id)) visit(id, -1)
  u = ''
  const shared = g.nodes.filter(p => homes(p.id).size > 1).map(p => p.id)
  step(8, `Every edge now belongs to one of ${plural(count, 'biconnected component')}. ${shared.length ? `${names(shared)} ${shared.length > 1 ? 'lie' : 'lies'} in more than one, so ${shared.length > 1 ? 'they are cut nodes' : 'it is a cut node'}.` : 'No node lies in two of them, so there is no cut node.'}`)
  return frames
}

const topic: Topic<GraphInput, Net> = {
  ...network,
  slug: 'biconnected-components',
  title: 'Biconnected components',
  graph: { shape: 'even' },
  start: drawn('A 4 12, B 8 88, C 32 50, D 58 50, E 82 8, F 80 92, G 98 48', 'A B, A C, B C, C D, D E, D F, E F, E G'),
  legend: [['look', 'On the stack, or here now'], ['done', 'Component 1'], ['focus', 'Component 2'], ['move', 'Component 3'], ['ink', 'Node in several components']],
  pseudo: [
    'visit(u)',
    '  time(u) = low(u) = next number',
    '  for each other edge u–v, push(u–v)',
    '    if v is new, visit(v)',
    '    else low(u) = min(low(u), time(v))',
    '    low(u) = min(low(u), low(v))',
    '    if low(v) >= time(u)',
    '      pop down to u–v, one component',
    'visit every node not yet visited',
  ],
  run,
}
export default topic
