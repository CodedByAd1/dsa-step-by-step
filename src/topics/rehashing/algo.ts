import type { OpsInput, Shape, Topic } from '../../engine/types.ts'
import type { Item } from '../../engine/cells.ts'
import { type Cell, drawPlaces, drawTable, keyItem, type Table, tableActions } from '../../engine/hashing.ts'
import { codeFor } from '../../engine/lists.ts'
import { plural, replay } from '../../engine/record.ts'
import { full } from '../../engine/searchtree.ts'

interface Growing extends Table { fresh: (Item | null)[] | null; to: number }

/** The table grows before more than 7 of 10 places are taken. */
const LIMIT = 0.7
const isPrime = (n: number) => { for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return n > 1 }
const nextPrime = (n: number) => { while (!isPrime(n)) n++; return n }

function run({ ops }: OpsInput) {
  let cells: (Item | null)[] = Array(5).fill(null)
  let fresh: (Item | null)[] | null = null
  let to = -1
  let tries: number[] = []
  let hand: Table['hand'] = null
  let sum = ''
  let read = 0
  let moved = 0
  const count = () => cells.filter(Boolean).length
  const copy = (list: (Item | null)[]) => list.map(c => c && { ...c })
  const { say, run: play } = replay(() => ({ 'Places read': read, 'Keys moved': moved }), (): Growing => ({
    cells: copy(cells), fresh: fresh && copy(fresh), to, sum, tries: tries.slice(), hand: hand && { place: hand.place, item: { ...hand.item } },
  }))
  /** The place of the key, or the free place where it belongs. */
  const spot = (table: (Item | null)[], key: number) => {
    let p = key % table.length
    while (table[p] && table[p]!.text !== String(key)) p = (p + 1) % table.length
    return p
  }

  function rehash() {
    const m = cells.length
    const size = nextPrime(2 * m)
    say(6, `Twice ${m} is ${2 * m}, and the first prime number from there is ${size}.`)
    fresh = Array(size).fill(null)
    say(7, `Make an empty table with ${size} places.`)
    for (let i = 0; i < m; i++) {
      const item = cells[i]
      if (!item) continue
      const key = Number(item.text)
      to = spot(fresh, key)
      sum = `${key} mod ${size} = ${key % size}`
      cells[i] = null
      fresh[to] = item
      item.tone = 'move'
      moved++
      say(9, `Move ${key}. Its old place, ${i}, came from mod ${m} and means nothing here, so work it out again: ${sum}.${to === key % size ? '' : ` That place is taken, so it goes to place ${to}.`}`)
      item.tone = 'idle'
    }
    cells = fresh
    fresh = null
    to = -1
    sum = ''
    say(10, `All ${plural(count(), 'key')} are in the new table. The old one is thrown away.`)
  }

  if (!ops.length) say(0, 'The table has 5 places, and all are empty. Insert a key to begin.')
  return play(ops, {
    insert(key) {
      const item = keyItem(key, 'move')
      const old = cells[spot(cells, key)]
      if (old) {
        old.tone = 'done'
        return say(1, `${key} is in the table already, so nothing changes.`)
      }
      const [n, m] = [count() + 1, cells.length]
      sum = `${n} keys / ${m} places = ${(n / m).toFixed(2)}`
      say(2, `Insert ${key}. With it the table would hold ${plural(n, 'key')} in ${m} places. ${n / m > LIMIT ? `${sum.split(' = ')[1]} is more than ${LIMIT}. The table is getting too full, so make a larger one first.` : `${sum.split(' = ')[1]} is not more than ${LIMIT}, so there is enough room.`}`)
      if (n / m > LIMIT) rehash()
      const size = cells.length
      for (let p = key % size; ; p = (p + 1) % size) {
        read++
        tries.push(p)
        hand = { item, place: p }
        sum = `${key} mod ${size} = ${key % size}`
        const cell = cells[p]
        if (!cell) break
        cell.tone = 'look'
        say(3, `Place ${p} is taken by ${cell.text}, so try the next one.`)
        cell.tone = 'idle'
      }
      const p = tries.at(-1)!
      cells[p] = item
      hand = null
      say(3, `Put ${key} in place ${p}. ${sum}${p === key % size ? '.' : `, and ${p} is the first free place from there.`}`)
    },
    search(key) {
      const size = cells.length
      sum = `${key} mod ${size} = ${key % size}`
      say(1, `Search for ${key}. The table has ${size} places now, so start at ${sum}.`)
      for (let p = key % size; ; p = (p + 1) % size) {
        read++
        tries.push(p)
        const cell = cells[p]
        if (!cell) return say(4, `Place ${p} is empty, so ${key} is not in the table.`)
        const same = cell.text === String(key)
        cell.tone = same ? 'done' : 'look'
        say(same ? 3 : 2, same ? `Found ${key} in place ${p}.` : `Place ${p} holds ${cell.text}, not ${key}. Try the next one.`)
        if (same) return
        cell.tone = 'idle'
      }
    },
  }, () => {
    for (const c of cells) if (c) c.tone = 'idle'
    tries = []
    hand = null
    sum = ''
    read = moved = 0
  })
}

/** While the keys move, both tables are shown. */
function draw(s: Growing, box: { w: number; h: number }): Shape[] {
  if (!s.fresh) return drawTable(s, box)
  const half = (box.h - 22) / 2
  const h = Math.min(40, half - 34)
  const text = (id: string, t: string, y: number): Shape => ({ id, kind: 'text', x: box.w / 2, y, tone: 'soft', text: t, size: 12.5 })
  const row = (cells: Cell[], y: number, key: string, lit: number) => {
    const w = Math.min(box.w - 8, 66 * cells.length)
    return drawPlaces(cells, { x: (box.w - w) / 2, w, y, h: Math.min(h, (w / cells.length) * 0.95 + 4) }, { key, lit })
  }
  return [
    ...drawTable({ ...s, cells: [], tries: [], hand: null }, box),
    text('old', `old table with ${s.cells.length} places`, 30), ...row(s.cells, 40 + h / 2, '', -1),
    text('new', `new table with ${s.fresh.length} places`, 30 + half), ...row(s.fresh, 40 + half + h / 2, 'n', s.to),
  ]
}

const topic: Topic<OpsInput, Growing> = {
  slug: 'rehashing',
  title: 'Rehashing',
  input: { kind: 'ops', min: 1, max: 16, phoneMax: 7 },
  ops: { word: 'table', actions: tableActions.slice(0, 2), full },
  start: { ops: [['insert', 37], ['insert', 12], ['insert', 22], ['insert', 48]] },
  legend: [['look', 'Being checked'], ['move', 'New or moving'], ['done', 'Result']],
  pseudo: codeFor({
    insert: [
      'insert(key)', '  if key is in the table, return', '  if (count + 1) / m > 0.7, rehash()', '  put key in the first free place', '',
      'rehash()', '  size = the first prime from 2 * m on', '  make a new empty table of that size', '  for each key in the old table', '    put it in the new one, by key mod size', '  drop the old table, m = size',
    ],
    search: ['search(key)', '  p = key mod m', '  while table[p] is not empty', '    if table[p] = key, return p, else next p', '  return not found'],
  }, 'insert'),
  run,
  draw,
}
export default topic
