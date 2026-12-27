import type { Topic } from '../../engine/types.ts'
import { type Bag, bagText } from '../../engine/bag.ts'
import { names } from '../../engine/network.ts'
import { plural } from '../../engine/record.ts'
import { drawSearch, type Search, searcher } from '../../engine/search.ts'
import { letter } from '../../engine/table.ts'

interface Spot { id: number; level: number; kg: number; worth: number; bound: number; took: boolean[] }

function run({ items, size }: Bag) {
  const list = items.map(([kg, worth], i) => ({ name: letter(i), kg, worth, rate: worth / kg })).sort((a, b) => b.rate - a.rate)
  const n = list.length
  let shown: Spot | null = null
  let best: Spot | null = null
  const s = searcher(['Tree nodes', 'Best so far'], () => [{
    id: 'items', title: shown ? `bag: ${shown.kg} of ${size} kg, worth ₹${shown.worth}` : `bag for ${size} kg`,
    cols: list.map(i => i.name), rows: ['kg', '₹', '₹ per kg'],
    cells: [list.map(i => String(i.kg)), list.map(i => String(i.worth)), list.map(i => (i.rate % 1 ? i.rate.toFixed(1) : String(i.rate)))].map(row => row.map((text, i) => ({
      text, tone: shown?.took[i] === undefined ? 'idle' as const : shown.took[i] ? (shown.kg > size ? 'red' as const : 'done' as const) : 'dim' as const,
    }))),
  }])
  const { step, counts, add, light, nodes } = s
  /** The most this node can still reach, if the rest of the bag could be filled with pieces. Values are whole, so the part behind the point is dropped. */
  const reach = (level: number, kg: number, worth: number) => {
    let free = size - kg
    let sum = worth
    for (const i of list.slice(level)) {
      const part = Math.min(free, i.kg)
      sum += part * i.rate
      free -= part
    }
    return Math.floor(sum + 1e-9)
  }
  let live: Spot[] = []
  step(0, `Which items are worth the most in a bag for ${size} kg? Nothing can be cut. First sort the items by their value per kg: ${list.map(i => i.name).join(', ')}.`)
  const root: Spot = { id: add('', -1, 'look', String(reach(0, 0, 0))).id, level: 0, kg: 0, worth: 0, bound: reach(0, 0, 0), took: [] }
  // Every node is a bag that could be used as it is, so the empty one is the first best.
  best = shown = root
  counts['Tree nodes']++
  live.push(root)
  step(1, `Nothing is decided yet. If items could be cut, the bag could be worth ₹${root.bound}. So no real choice can be better than that. This is the bound under the node.`)
  for (;;) {
    const good = live.filter(q => q.bound > best!.worth && q.level < n)
    if (!good.length) break
    const q = good.reduce((a, b) => (b.bound > a.bound || (b.bound === a.bound && b.level > a.level) ? b : a))
    live = live.filter(x => x !== q)
    shown = q
    light(q.id)
    nodes[q.id].tone = 'look'
    const item = list[q.level]
    step(3, `${good.length > 1 ? `Of the ${good.length} open nodes, take the one with the highest bound, ₹${q.bound}.` : `Only one node is open. Its bound is ₹${q.bound}.`} Decide about ${item.name}: ${item.kg} kg, ₹${item.worth}.`)
    for (const take of [true, false]) {
      const [kg, worth] = take ? [q.kg + item.kg, q.worth + item.worth] : [q.kg, q.worth]
      const heavy = kg > size
      const kid: Spot = { id: 0, level: q.level + 1, kg, worth, bound: heavy ? 0 : reach(q.level + 1, kg, worth), took: [...q.took, take] }
      const node = add(`${take ? '+' : '−'}${item.name}`, q.id, 'move', heavy ? undefined : String(kid.bound))
      kid.id = node.id
      counts['Tree nodes']++
      shown = kid
      light(node.id)
      if (heavy) {
        node.tone = 'red'
        step(5, `Take ${item.name}: ${q.kg} + ${item.kg} = ${kg} kg. That is too heavy for the bag, so this node is closed.`)
        continue
      }
      const better = worth > best.worth
      const say = `${take ? `Take ${item.name}: ${kg} kg and ₹${worth}.` : `Leave ${item.name} out: still ${kg} kg and ₹${worth}.`} The bound is ₹${kid.bound}.`
      if (better) {
        if (nodes[best.id].tone === 'done') nodes[best.id].tone = 'idle'
        best = kid
        counts['Best so far'] = worth
      }
      const closed = !better && kid.bound <= best.worth
      step(better ? 6 : 7, `${say} ${better ? `₹${worth} is the best so far.` : closed ? `That cannot beat the best so far, ₹${best.worth}, so close it.` : 'It stays open.'}`)
      node.tone = closed ? 'red' : 'idle'
      if (!closed) live.push(kid)
    }
    nodes[q.id].tone = 'dim'
    nodes[best.id].tone = 'done'
    const out = live.filter(x => x !== best && x.bound <= best!.worth)
    if (out.length) {
      out.forEach(x => { nodes[x.id].tone = 'red' })
      live = live.filter(x => !out.includes(x))
      shown = best
      light(best.id)
      step(7, `The best so far is ₹${best.worth}. ${out.length > 1 ? `${out.length} open nodes have bounds that are not higher, so close them.` : `One open node has a bound of only ₹${out[0].bound}, so close it.`}`)
    }
  }
  shown = best
  light(best.id)
  nodes[best.id].tone = 'done'
  const took = list.filter((_, i) => best!.took[i]).map(i => i.name).sort()
  step(8, took.length
    ? `No open node can beat ₹${best.worth}. So take ${names(took)}: ${best.kg} kg, worth ₹${best.worth}. Only ${plural(counts['Tree nodes'], 'node')} of ${2 ** (n + 1) - 1} had to be looked at.`
    : `Every item is heavier than ${size} kg, so the bag stays empty.`)
  return s.end()
}

const topic: Topic<Bag, Search> = {
  slug: '0-1-knapsack-branch-and-bound',
  title: 'Branch and bound',
  input: { kind: 'text', min: 1, max: 14, phoneMax: 8 },
  text: bagText(max => (max > 8 ? 6 : 5), max => max),
  start: { items: [[2, 12], [1, 10], [3, 20], [2, 15]], size: 5 },
  legend: [['idle', 'Open'], ['look', 'Being split'], ['move', 'New'], ['red', 'Closed'], ['done', 'Best so far']],
  pseudo: [
    'knapsack(items, size)',
    '  open = {empty bag}, best = 0',
    '  while an open node has bound > best',
    '    q = open node with the highest bound',
    '    for both: take the next item, or not',
    '      if it is too heavy, close it',
    '      if its value > best, it is the best',
    '      if its bound <= best, close it',
    '  return best // bound: fill up with pieces',
  ],
  tall: true,
  run,
  draw: drawSearch,
}
export default topic
