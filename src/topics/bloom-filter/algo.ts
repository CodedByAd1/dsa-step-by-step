import type { Box, OpsInput, Shape, Tone, Topic } from '../../engine/types.ts'
import { chip, keyItem, sumLine } from '../../engine/hashing.ts'
import { codeFor } from '../../engine/lists.ts'
import { plural, replay } from '../../engine/record.ts'

const SIZE = 16
const P = 101
const RULES = [[3, 7], [17, 29], [58, 11]]
const place = (key: number, i: number) => ((RULES[i][0] * key + RULES[i][1]) % P) % SIZE

interface Filter { bits: { on: boolean; tone?: Tone }[]; key: { text: string; tone: Tone } | null; links: number[]; added: number[]; sum: string }

function run({ ops }: OpsInput) {
  const bits: Filter['bits'] = Array.from({ length: SIZE }, () => ({ on: false }))
  /** Only the page keeps this list, to show when the filter is wrong. */
  const added: number[] = []
  let key: Filter['key'] = null
  let links: number[] = []
  let sum = ''
  let read = 0
  const { say, run: play } = replay(() => ({ 'Bits read or set': read, 'Bits that are 1': bits.filter(b => b.on).length }), (): Filter => ({
    bits: bits.map(b => ({ ...b })), key: key && { ...key }, links: links.slice(), added: added.slice(), sum,
  }))
  const use = (k: number, i: number) => {
    const p = place(k, i)
    if (!links.includes(p)) links.push(p)
    read++
    sum = `rule ${i + 1}: (${RULES[i][0]} × ${k} + ${RULES[i][1]}) mod ${P} mod ${SIZE} = ${p}`
    return p
  }

  if (!ops.length) say(0, `The filter is a row of ${SIZE} bits, and all are 0. Add a key to begin.`)
  return play(ops, {
    add(k) {
      key = { text: String(k), tone: 'move' }
      say(0, `Add ${k}. The filter will not store ${k} itself. It only sets some bits to 1.`)
      for (let i = 0; i < RULES.length; i++) {
        const p = use(k, i)
        const was = bits[p].on
        bits[p] = { on: true, tone: 'move' }
        say(2, `Hash function ${i + 1} gives place ${p}. ${was ? 'That bit is 1 already, so it stays 1.' : 'Set that bit to 1.'}`)
      }
      if (!added.includes(k)) added.push(k)
      key.tone = 'done'
      say(2, `${k} has been added. ${plural(bits.filter(b => b.on).length, 'bit')} of ${SIZE} ${bits.filter(b => b.on).length === 1 ? 'is' : 'are'} 1 now.`)
    },
    check(k) {
      key = { text: String(k), tone: 'look' }
      say(0, `Has ${k} been added? Look at the bits that ${k} would have set.`)
      for (let i = 0; i < RULES.length; i++) {
        const p = use(k, i)
        bits[p].tone = 'look'
        if (!bits[p].on) {
          key.tone = 'idle'
          return say(2, `Hash function ${i + 1} gives place ${p}, and that bit is 0. Adding ${k} would have made it 1. So ${k} is certainly not in the set.`)
        }
        say(2, `Hash function ${i + 1} gives place ${p}. That bit is 1, so ${k} is still possible.`)
      }
      const right = added.includes(k)
      key.tone = right ? 'done' : 'red'
      say(3, `All its bits are 1, so the answer is “probably yes”. ${right ? `Here that is right: ${k} was added.` : `But here it is wrong. ${k} was never added, and other keys set these bits. This is called a false positive.`}`)
    },
  }, () => {
    for (const b of bits) b.tone = undefined
    key = null
    links = []
    sum = ''
    read = 0
  })
}

function draw(s: Filter, box: Box): Shape[] {
  const w = Math.min(box.w - 8, 52 * SIZE)
  const u = w / SIZE
  const x = (i: number) => (box.w - w) / 2 + (i + 0.5) * u
  const h = Math.min(40, u * 0.95 + 4, box.h * 0.2)
  const kh = Math.min(34, box.h * 0.16)
  const y0 = 26 + kh / 2
  const low = box.h - 58
  const y1 = Math.min(low - h / 2, y0 + kh / 2 + h / 2 + 90)
  const out = sumLine(s.sum, box)
  if (s.key) {
    for (const p of s.links) out.push({ id: `l:${p}`, kind: 'line', x: box.w / 2, y: y0 + kh / 2, x2: x(p), y2: y1 - h / 2 - 3, tone: 'ink', width: 2, arrow: true })
    out.push({ ...chip(keyItem(Number(s.key.text), s.key.tone), box.w / 2, y0, 54, kh), id: 'key' })
  }
  s.bits.forEach((b, i) => {
    out.push({ id: `b:${i}`, kind: 'box', x: x(i), y: y1, w: u - 2, h, r: 4, tone: b.tone ?? (b.on ? 'idle' : 'sheet'), text: b.on ? '1' : '0', size: Math.min(17, h * 0.62) })
    out.push({ id: `i:${i}`, kind: 'text', x: x(i), y: y1 + h / 2 + 9, tone: 'soft', text: String(i), size: Math.min(12, u * 0.6) })
  })
  // What was really added, so that everybody can check the filter.
  const step = Math.min(36, (box.w - 12) / Math.max(8, s.added.length))
  const y = box.h - 12
  out.push({ id: 'a', kind: 'text', x: box.w / 2, y: y - 19, tone: 'soft', text: s.added.length ? 'really added (the filter does not know this list)' : 'nothing has been added yet', size: 12 })
  s.added.forEach((k, i) => out.push(chip({ id: `a${k}`, text: String(k), tone: 'dim' }, box.w / 2 + (i - (s.added.length - 1) / 2) * step, y, step - 5, 20)))
  return out
}

/** Every bit that 52 would set is 1, although 52 was never added. */
const topic: Topic<OpsInput, Filter> = {
  slug: 'bloom-filter',
  title: 'Bloom filter',
  input: { kind: 'ops', min: 1, max: 8, phoneMax: 8 },
  ops: {
    word: 'filter',
    actions: [{ op: 'add', label: 'Add', takes: 'key', adds: true }, { op: 'check', label: 'Check', takes: 'key', looks: true }],
    full: (ops, key, max) => {
      const keys = new Set(ops.filter(o => o[0] === 'add').map(o => o[1]))
      return keys.size >= max && !keys.has(key)
    },
  },
  start: { ops: [['add', 48], ['add', 15], ['add', 72], ['check', 52]] },
  legend: [['move', 'Being set'], ['look', 'Being checked'], ['done', 'Really added'], ['red', 'False positive']],
  pseudo: codeFor({
    add: ['add(key)', '  for each hash function h', '    bits[h(key)] = 1'],
    check: ['check(key)', '  for each hash function h', '    if bits[h(key)] = 0, return no', '  return probably yes'],
  }, 'add'),
  tall: true,
  run,
  draw,
}
export default topic
