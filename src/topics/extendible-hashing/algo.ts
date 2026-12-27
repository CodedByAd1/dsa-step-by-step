import type { Box, OpsInput, Shape, Topic } from '../../engine/types.ts'
import type { Item } from '../../engine/cells.ts'
import { chip, keyItem, sumLine, tableActions } from '../../engine/hashing.ts'
import { codeFor } from '../../engine/lists.ts'
import { plural, replay } from '../../engine/record.ts'
import { full } from '../../engine/searchtree.ts'

const ROOM = 3
/** The picture has room for 8 entries. */
const DEEP = 3
interface Bucket { id: number; depth: number; suffix: number; items: Item[] }
interface Index { depth: number; index: number[]; buckets: Bucket[]; lit: number; sum: string }

const binary = (n: number) => n.toString(2)
const last = (key: number, d: number) => binary(key).padStart(d, '0').slice(-d)
const bits = (d: number) => (d === 1 ? 'last bit' : `last ${d} bits`)

function run({ ops }: OpsInput) {
  let depth = 1
  let ids = 2
  let index: Bucket[] = [0, 1].map(i => ({ id: i, depth: 1, suffix: i, items: [] }))
  let lit = -1
  let sum = ''
  let read = 0
  let moved = 0
  const { say, run: play } = replay(() => ({ 'Places read': read, 'Keys moved': moved }), (): Index => ({
    depth, index: index.map(b => b.id), lit, sum, buckets: [...new Set(index)].map(b => ({ ...b, items: b.items.map(i => ({ ...i })) })),
  }))
  const open = (key: number) => {
    lit = key % 2 ** depth
    sum = `${key} is ${binary(key)} in binary, ${bits(depth)}: ${last(key, depth)}`
    return index[lit]
  }
  const start = (key: number, what: string) => {
    const bucket = open(key)
    read += 1 + bucket.items.length
    say(1, `${what} In binary it is ${binary(key)}. Its ${bits(depth)} ${depth === 1 ? 'is' : 'are'} ${last(key, depth)}, so follow entry ${last(key, depth)} of the index.`)
    return bucket
  }

  if (!ops.length) say(0, 'The index has 2 entries, for keys that end in 0 and in 1. Insert a key to begin.')
  return play(ops, {
    insert(key) {
      let bucket = start(key, `Insert ${key}.`)
      const old = bucket.items.find(i => i.text === String(key))
      if (old) {
        old.tone = 'done'
        return say(2, `${key} is in the bucket already, so nothing changes.`)
      }
      while (bucket.items.length >= ROOM && bucket.depth < DEEP) {
        say(3, `The bucket is full, because it has room for ${ROOM} keys. So it has to be split.`)
        if (bucket.depth === depth) {
          index = [...index, ...index]
          depth++
          open(key)
          say(4, `The index cannot tell the two halves apart yet. Double it: now it looks at the ${bits(depth)} and has ${2 ** depth} entries. No key moves for this.`)
        }
        const d = bucket.depth
        const twins: Bucket[] = [0, 1].map(bit => ({ id: bit ? ids++ : bucket.id, depth: d + 1, suffix: bucket.suffix + bit * 2 ** d, items: [] }))
        for (const i of bucket.items) twins[Math.floor(Number(i.text) / 2 ** d) % 2].items.push(i)
        for (const i of twins[1].items) i.tone = 'move'
        moved += twins[1].items.length
        index = index.map((b, i) => (b === bucket ? twins[Math.floor(i / 2 ** d) % 2] : b))
        sum = bucket.items.map(i => `${i.text} = ${binary(Number(i.text))}`).join(', ')
        say(5, `Split the bucket by one more bit. Keys that end in ${last(twins[0].suffix, d + 1)} stay, and those that end in ${last(twins[1].suffix, d + 1)} move. ${plural(twins[1].items.length, 'key')} moved, and no other bucket was touched.`)
        for (const i of bucket.items) i.tone = 'idle'
        bucket = open(key)
        say(6, `Look again: ${key} ends in ${last(key, depth)}.`)
      }
      const over = bucket.items.length >= ROOM
      bucket.items.push(keyItem(key, 'done'))
      say(7, over ? `The bucket is full, but this picture stops at ${2 ** DEEP} entries. So ${key} goes into an extra place under the bucket.` : `There is room, so put ${key} in this bucket. It holds ${plural(bucket.items.length, 'key')} now.`)
    },
    search(key) {
      const bucket = start(key, `Search for ${key}.`)
      const item = bucket.items.find(i => i.text === String(key))
      if (item) item.tone = 'done'
      say(2, item ? `Found ${key} in this bucket. A search reads one entry of the index and one bucket, however large the table is.` : `${key} is not in this bucket, so it is not in the table. No other bucket had to be read.`)
    },
  }, () => {
    for (const i of index.flatMap(b => b.items)) i.tone = 'idle'
    lit = -1
    sum = ''
    read = moved = 0
  })
}

function draw(s: Index, box: Box): Shape[] {
  const n = s.index.length
  const u = Math.min(110, (box.w - 8) / n)
  const x = (i: number) => (box.w - u * n) / 2 + (i + 0.5) * u
  const most = Math.max(ROOM, ...s.buckets.map(b => b.items.length))
  const h = Math.min(30, (box.h - 66) / (most + 1.4))
  const links = Math.min(56, box.h - 66 - h * (most + 0.4))
  const y0 = 26 + h / 2
  const y1 = 26 + h + links
  const out = sumLine(s.sum, box)
  const target = new Map(s.buckets.map(b => [b.id, b]))
  s.index.forEach((id, i) => {
    const on = i === s.lit
    out.push({ id: `e:${i}`, kind: 'line', x: x(i), y: y0 + h / 2, x2: x(target.get(id)!.suffix), y2: y1 - 3, tone: on ? 'look' : 'line', width: on ? 4 : 2, arrow: true })
  })
  s.index.forEach((_, i) => out.push({ id: `d:${i}`, kind: 'box', x: x(i), y: y0, w: u - 4, h, r: 5, tone: i === s.lit ? 'look' : 'sheet', text: last(i, s.depth), size: Math.min(15, h * 0.7, u * 0.4) }))
  for (const b of s.buckets) {
    const w = Math.min(72, u - 4)
    const on = s.index[s.lit] === b.id
    out.push({ id: `b:${b.id}`, kind: 'box', x: x(b.suffix), y: y1 + (h * ROOM) / 2 + 1, w, h: h * ROOM + 4, r: 6, tone: on ? 'look' : 'line', hollow: true, width: on ? 3 : 2 })
    b.items.forEach((item, k) => out.push(chip(item, x(b.suffix), y1 + 1 + (k + 0.5) * h + (k >= ROOM ? 4 : 0), w - 8, h - 4)))
    const text = u > 70 ? `ends in ${last(b.suffix, b.depth)}` : last(b.suffix, b.depth)
    out.push({ id: `t:${b.id}`, kind: 'text', x: x(b.suffix), y: y1 + h * Math.max(ROOM, b.items.length) + 17, tone: 'soft', text, size: 12.5 })
  }
  return out
}

const topic: Topic<OpsInput, Index> = {
  slug: 'extendible-hashing',
  title: 'Extendible hashing',
  input: { kind: 'ops', min: 1, max: 16, phoneMax: 12 },
  ops: { word: 'table', actions: tableActions.slice(0, 2), full },
  start: { ops: [12, 5, 30, 48, 26].map(k => ['insert', k]) },
  legend: [['look', 'In use'], ['move', 'Just moved'], ['done', 'Result']],
  pseudo: codeFor({
    insert: ['insert(key)', '  bucket = index[last d bits of key]', '  if key is in bucket, return', '  while bucket is full', '    if it uses d bits: double index, d += 1', '    split bucket by one more bit', '    bucket = index[last d bits of key]', '  put key in bucket'],
    search: ['search(key)', '  bucket = index[last d bits of key]', '  return whether key is in bucket'],
  }, 'insert'),
  tall: true,
  run,
  draw,
}
export default topic
