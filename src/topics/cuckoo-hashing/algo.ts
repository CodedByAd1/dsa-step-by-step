import type { Box, OpsInput, Shape, Topic } from '../../engine/types.ts'
import type { Item } from '../../engine/cells.ts'
import { chip, drawPlaces, keyItem, M, sumLine, tableLegend, tableOps } from '../../engine/hashing.ts'
import { codeFor } from '../../engine/lists.ts'
import { clamp, plural, replay } from '../../engine/record.ts'

interface Nests { tables: (Item | null)[][]; hand: { item: Item; place: number } | null; lit: [table: number, place: number] | null; sum: string }

function run({ ops }: OpsInput) {
  let m = M
  let tables: (Item | null)[][] = [Array(m).fill(null), Array(m).fill(null)]
  let hand: Nests['hand'] = null
  let lit: Nests['lit'] = null
  let sum = ''
  let read = 0
  let moved = 0
  const { say, run: play } = replay(() => ({ 'Places read': read, 'Keys moved': moved }), (): Nests => ({
    tables: tables.map(t => t.map(c => c && { ...c })), hand: hand && { place: hand.place, item: { ...hand.item } }, lit: lit && [...lit], sum,
  }))
  const place = (key: number, t: number) => (t ? Math.floor(key / m) % m : key % m)
  const rule = (key: number, t: number) => (t ? `${key} / ${m}, rounded down, = ${place(key, 1)}` : `${key} mod ${m} = ${place(key, 0)}`)

  /** Puts a key in without a word. Returns the key that is left over, or null. */
  function settle(key: Item, most: number): Item | null {
    let item = key
    for (let i = 0; i < most; i++) {
      const [t, p] = [i % 2, place(Number(item.text), i % 2)]
      const old = tables[t][p]
      tables[t][p] = item
      if (!old) return null
      item = old
    }
    return item
  }

  function find(key: number, line: number) {
    for (const t of [0, 1]) {
      const p = place(key, t)
      const cell = tables[t][p]
      lit = [t, p]
      sum = rule(key, t)
      read++
      const same = cell?.text === String(key)
      if (cell) cell.tone = same ? 'done' : 'look'
      say(line + t, `${t ? 'The only other place is in table 2' : `${key} can only be in two places. In table 1`}: ${sum}. ${same ? `It holds ${key}.` : cell ? `It holds ${cell.text}.` : 'It is empty.'}`)
      if (same) return lit
      if (cell) cell.tone = 'idle'
    }
    return null
  }

  if (!ops.length) say(0, `There are two tables with ${M} places each, and all are empty. Insert a key to begin.`)
  return play(ops, {
    insert(key) {
      for (const t of [0, 1]) {
        const cell = tables[t][place(key, t)]
        if (cell?.text !== String(key)) continue
        cell.tone = 'done'
        return say(1, `${key} is in the table already, so nothing changes.`)
      }
      let item = keyItem(key, 'move')
      const n = tables.flat().filter(Boolean).length + 1
      // Longer chains than this go round in a circle.
      const most = 2 * n
      hand = { item, place: place(key, 0) }
      say(0, `Insert ${key}. It has one place in each table, and table 1 comes first.`)
      for (let i = 0; i < most; i++) {
        const t = i % 2
        const now = Number(item.text)
        const p = place(now, t)
        const old = tables[t][p]
        lit = [t, p]
        sum = rule(now, t)
        read++
        hand = { item, place: p }
        if (!old) {
          tables[t][p] = item
          hand = null
          return say(3, `${now} belongs to place ${p} of table ${t + 1}: ${sum}. It is empty, so ${now} moves in. ${moved ? `${plural(moved, 'key')} had to move.` : 'Nobody had to move.'}`)
        }
        old.tone = 'look'
        say(4, `${now} belongs to place ${p} of table ${t + 1}: ${sum}. But ${old.text} lives there.`)
        tables[t][p] = item
        item.tone = 'idle'
        old.tone = 'move'
        item = old
        moved++
        hand = { item, place: p }
        say(4, `${now} takes the place, like a young cuckoo, and ${old.text} is thrown out. It must go to its place in table ${2 - t}.`)
      }
      // Keep growing until every key finds a place.
      const all = [...tables.flat().filter((c): c is Item => !!c), item]
      const before = m
      do {
        m = [13, 17, 19, 23, 29].find(p => p > m)!
        tables = [Array(m).fill(null), Array(m).fill(null)]
      } while (all.some(i => settle(i, 2 * n)))
      for (const i of all) i.tone = 'move'
      moved += all.length
      hand = lit = null
      sum = `${before} places, now ${m} places in each table`
      say(6, `After ${most} moves a key is still without a place. The keys are going round in a circle. Make both tables larger, with ${m} places, and put all ${n} keys in again.`)
    },
    search(key) {
      say(0, `Search for ${key}.`)
      const at = find(key, 1)
      say(at ? at[0] + 1 : 3, at ? `Found ${key} in place ${at[1]} of table ${at[0] + 1}. A search never needs more than two looks.` : `${key} is in neither of its two places, so it is not in the table. Two looks were enough to know that.`)
    },
    delete(key) {
      say(0, `Delete ${key}. First search for it.`)
      const at = find(key, 1)
      if (!at) return say(3, `${key} is in neither of its two places, so there is nothing to delete.`)
      tables[at[0]][at[1]] = null
      say(at[0] + 1, `Empty place ${at[1]} of table ${at[0] + 1}. No mark is needed, because every search looks at both places anyway.`)
    },
  }, () => {
    for (const c of tables.flat()) if (c) c.tone = 'idle'
    hand = lit = null
    sum = ''
    read = moved = 0
  })
}

/** Table 1 on top, table 2 below, and the key without a place between them. */
function draw(s: Nests, box: Box): Shape[] {
  const n = s.tables[0].length
  const w = Math.min(box.w - 8, 66 * n)
  const u = w / n
  const x0 = (box.w - w) / 2
  const h = Math.min(42, u * 0.95, (box.h - 86) / 3.1)
  const total = 3 * h + 64
  const y1 = 22 + (box.h - 22 - total) / 2 + 30 + h / 2
  const y2 = y1 + 2 * h + 8
  const title = (id: string, text: string, y: number): Shape => ({ id, kind: 'text', x: box.w / 2, y, tone: 'soft', text, size: 12.5 })
  const lit = (t: number) => (s.lit?.[0] === t ? s.lit[1] : -1)
  return [
    ...sumLine(s.sum, box),
    title('t1', `table 1: key mod ${n}`, y1 - h / 2 - 23), ...drawPlaces(s.tables[0], { x: x0, w, y: y1, h }, { above: true, lit: lit(0) }),
    ...drawPlaces(s.tables[1], { x: x0, w, y: y2, h }, { key: 'b', lit: lit(1) }), title('t2', `table 2: key / ${n}, rounded down`, y2 + h / 2 + 23),
    ...(s.hand ? [chip(s.hand.item, x0 + (s.hand.place + 0.5) * u, (y1 + y2) / 2, u - clamp(u * 0.16, 2, 8), h - 6)] : []),
  ]
}

const topic: Topic<OpsInput, Nests> = {
  slug: 'cuckoo-hashing',
  title: 'Cuckoo hashing',
  input: { kind: 'ops', min: 1, max: M - 1, phoneMax: M - 1 },
  ops: tableOps,
  start: { ops: [28, 93, 98, 16, 5, 87].map(k => ['insert', k]) },
  legend: tableLegend.slice(0, 3),
  pseudo: codeFor({
    insert: ['insert(key)', '  if key is in one of its places, return', '  repeat up to 2 * keys times', '    if its place here is empty, use it', '    else swap key with the one there', '    go on with the other table', '  make larger tables, insert every key again'],
    search: ['search(key)', '  if table1[key mod m] = key, return it', '  if table2[key / m] = key, return it', '  return not found'],
    delete: ['delete(key)', '  if table1[key mod m] = key, empty it', '  if table2[key / m] = key, empty it', '  if it was in neither, return not found'],
  }, 'insert'),
  tall: true,
  run,
  draw,
}
export default topic
