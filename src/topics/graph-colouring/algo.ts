import type { Topic } from '../../engine/types.ts'
import { drawn, type GraphInput } from '../../engine/graphs.ts'
import { film, names, near, type Net, network, PARTS } from '../../engine/network.ts'
import { plural } from '../../engine/record.ts'

function run(g: GraphInput) {
  const next = near(g)
  const ids = g.nodes.map(p => p.id)
  const n = ids.length
  const colour = new Map<string, number>()
  let m = 1
  let at = ''
  let failed: number[] = []
  let over = false
  const { step, counts, frames } = film(g, ['Colours tried', 'Taken back'], () => ({
    node: id => ({ tone: colour.has(id) ? PARTS[colour.get(id)! - 1] : 'idle', tag: colour.has(id) ? String(colour.get(id)) : undefined, ring: id === at && !over ? 'ink' : undefined }),
    edge: (a, b) => (!over && (a === at || b === at) && colour.has(a === at ? b : a) ? 'ink' : null),
    rows: [{ name: over ? 'Colours needed' : 'Colours allowed', items: Array.from({ length: m }, (_, c) => ({ id: `c${c}`, text: failed.includes(c + 1) ? '×' : String(c + 1), tone: PARTS[c] })), room: n }],
  }))
  step(0, `Colour the ${plural(n, 'node')} so that no edge joins two nodes of the same colour. How many colours are needed? Try with 1, then 2, and so on.`)
  const place = (k: number): boolean => {
    if (k === n) return true
    const v = ids[k]
    const used = Math.max(0, ...colour.values())
    const around = next.get(v)!.filter(s => colour.has(s.to))
    const wrong: number[] = []
    let tried = 0
    failed = []
    // A second colour that nobody uses yet would be the same as the first one.
    for (let c = 1; c <= Math.min(m, used + 1); c++) {
      counts['Colours tried']++
      if (around.some(s => colour.get(s.to) === c)) { wrong.push(c); continue }
      at = v
      failed = wrong.slice()
      colour.set(v, c)
      tried++
      step(7, `${v}: ${wrong.length ? `${wrong.length > 1 ? 'colours' : 'colour'} ${names(wrong.map(String))} ${wrong.length > 1 ? 'are' : 'is'} next to it already. ` : around.length ? `its coloured neighbours do not have ${c}. ` : 'no neighbour has a colour yet. '}Give it colour ${c}.`)
      if (place(k + 1)) return true
      colour.delete(v)
      counts['Taken back']++
      at = v
      wrong.push(c)
      failed = wrong.slice()
      step(9, `Back at ${v}. Colour ${c} led nowhere, so take it away.${c < Math.min(m, used + 1) ? ' Try the next one.' : ''}`)
    }
    at = v
    failed = wrong
    if (!tried) step(10, `${v} has neighbours with ${wrong.length > 1 ? `all ${wrong.length} colours` : 'the only colour'}: ${names(around.map(s => `${s.to} has ${colour.get(s.to)}`))}. Go back.`)
    return false
  }
  for (;; m++) {
    if (m > 1) {
      at = ''
      failed = []
      step(1, `${plural(m - 1, 'colour')} ${m === 2 ? 'is' : 'are'} not enough. Start again with ${m}.`)
    }
    if (place(0)) break
  }
  over = true
  failed = []
  step(2, `Every node has a colour, and no edge joins two of the same. ${m > 1 ? `${plural(m, 'colour')} are needed, because ${m - 1} ${m === 2 ? 'was' : 'were'} not enough.` : 'Without edges, one colour is enough.'}`)
  return frames
}

const topic: Topic<GraphInput, Net> = {
  slug: 'graph-colouring',
  title: 'Graph colouring',
  ...network,
  input: { ...network.input, max: 8, phoneMax: 8 },
  graph: {},
  start: drawn('A 6 50, B 34 6, C 34 94, D 66 6, E 66 94, F 94 50', 'A B, A C, B C, B D, C E, D E, D F, E F, B E'),
  legend: [['ink', 'Current node, and edges to coloured ones'], ['idle', 'No colour yet']],
  pseudo: [
    'colours(graph)',
    '  for m = 1, 2, 3 ...',
    '    if place(first node, m), return m',
    'place(v, m)',
    '  if every node has a colour, return true',
    '  for c = 1 to m // at most one new colour',
    '    if no neighbour of v has colour c',
    '      give v the colour c',
    '      if place(next node, m), return true',
    '      take the colour away',
    '  return false',
  ],
  run,
}
export default topic
