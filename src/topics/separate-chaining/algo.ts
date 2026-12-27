import type { OpsInput, Shape, Topic } from '../../engine/types.ts'
import type { Item } from '../../engine/cells.ts'
import { drawChains, keyItem, M, sumLine, tableLegend, tableOps, tableStart } from '../../engine/hashing.ts'
import { codeFor } from '../../engine/lists.ts'
import { nth, plural, replay } from '../../engine/record.ts'

interface Chains { chains: Item[][]; sum: string; lit: number; hand: Item | null }

function run({ ops }: OpsInput) {
  const chains: Item[][] = Array.from({ length: M }, () => [])
  let lit = -1
  let sum = ''
  let hand: Item | null = null
  let read = 0
  const { say, run: play } = replay(() => ({ 'Places read': read, 'Keys in the table': chains.flat().length }), (): Chains => ({
    chains: chains.map(c => c.map(i => ({ ...i }))), lit, sum, hand: hand && { ...hand },
  }))

  /** Goes along the list of this place. Returns where the key is, or -1. */
  function walk(key: number, look: number, found: number) {
    const chain = chains[lit]
    for (const [i, item] of chain.entries()) {
      read++
      if (item.text === String(key)) {
        item.tone = 'done'
        say(found, `The ${nth(i + 1)} node of this list holds ${key}.`)
        return i
      }
      item.tone = 'look'
      say(look, `This node holds ${item.text}, not ${key}. Follow the link to the next one.`)
      item.tone = 'idle'
    }
    return -1
  }
  const open = (key: number, what: string) => {
    lit = key % M
    sum = `${key} mod ${M} = ${lit}`
    read++
    say(1, `${what} The hash function gives the place: ${sum}. ${chains[lit].length ? `The list there has ${plural(chains[lit].length, 'key')}.` : 'The list there is empty.'}`)
  }

  if (!ops.length) say(0, `The table has ${M} places, each with an empty list. Insert a key to begin.`)
  return play(ops, {
    insert(key) {
      open(key, `Insert ${key}.`)
      if (walk(key, 2, 3) >= 0) return say(3, `${key} is in the table already, so nothing changes.`)
      const n = chains[lit].length
      hand = keyItem(key, 'move')
      say(4, n ? `${key} is not in the list, so make a new node for it at the end.` : `Make a new node for ${key}.`)
      chains[lit].push({ ...hand, tone: 'done' })
      hand = null
      say(4, n ? `${key} shares place ${lit} with ${plural(n, 'other key')}. A collision only makes the list longer, and no other place is touched.` : `${key} is alone in place ${lit}.`)
    },
    search(key) {
      open(key, `Search for ${key}.`)
      const at = walk(key, 2, 3)
      say(at < 0 ? 4 : 3, at < 0 ? `This is the end of the list, so ${key} is not in the table. The other ${M - 1} lists never had to be read.` : `Found ${key}. Only the list at place ${lit} was read.`)
    },
    delete(key) {
      open(key, `Delete ${key}.`)
      const at = walk(key, 2, 3)
      if (at < 0) return say(4, `This is the end of the list, so ${key} is not in the table. There is nothing to delete.`)
      chains[lit].splice(at, 1)
      say(3, `Take the node of ${key} out of the list. ${at < chains[lit].length ? `${chains[lit][at].text} moves up.` : 'No other node has to change its place.'}`)
    },
  }, () => {
    for (const i of chains.flat()) i.tone = 'idle'
    lit = -1
    sum = ''
    hand = null
    read = 0
  })
}

const topic: Topic<OpsInput, Chains> = {
  slug: 'separate-chaining',
  title: 'Separate chaining',
  input: { kind: 'ops', min: 1, max: 20, phoneMax: 14, pairMax: 14 },
  ops: tableOps,
  start: tableStart,
  legend: tableLegend.slice(0, 3),
  pseudo: codeFor({
    insert: ['insert(key)', '  list = table[key mod m]', '  for each node in list', '    if node.key = key, return', '  add a new node with key to list'],
    search: ['search(key)', '  list = table[key mod m]', '  for each node in list', '    if node.key = key, return node', '  return not found'],
    delete: ['delete(key)', '  list = table[key mod m]', '  for each node in list', '    if node.key = key, unlink it and return', '  return not found'],
  }, 'insert'),
  run,
  draw: (s, box): Shape[] => [...sumLine(s.sum, box), ...drawChains(s.chains, { x: 0, y: 22, w: box.w, h: box.h - 24 }, { lit: s.lit, hand: s.hand, linked: true })],
}
export default topic
