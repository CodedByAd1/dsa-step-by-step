import type { Box, Shape, Tone, Topic } from '../../engine/types.ts'
import type { Item } from '../../engine/cells.ts'
import { chip, keyItem, sumLine } from '../../engine/hashing.ts'
import { fixed, pickInt } from '../../engine/random.ts'
import { plural, recorder } from '../../engine/record.ts'

const P = 101
interface Group {
  keys: Item[]
  /** s * s places, once the group has its own table. */
  table: (Item | null)[] | null
  /** The key that hit a taken place. */
  crash?: { item: Item; place: number }
  tone?: Tone
}
interface Perfect { groups: Group[]; sum: string }

function run(values: number[]) {
  const rnd = values === START ? fixed(8919) : Math.random
  const keys = [...new Set(values)]
  const n = keys.length
  let groups: Group[] = Array.from({ length: n }, () => ({ keys: [], table: null }))
  let sum = ''
  const rec = recorder(['Rules tried', 'Places used'], (): Perfect => ({
    groups: groups.map(g => ({ ...g, keys: g.keys.map(i => ({ ...i })), table: g.table && g.table.map(i => i && { ...i }), crash: g.crash && { ...g.crash } })), sum,
  }))
  const choose = () => {
    rec.counts['Rules tried']++
    return [pickInt(1, P - 1, rnd), pickInt(0, P - 1, rnd)]
  }
  const at = ([a, b]: number[], key: number, m: number) => ((a * key + b) % P) % m
  const write = ([a, b]: number[], m: number) => `((${a} × key + ${b}) mod ${P}) mod ${m}`

  rec.step(0, `These ${n} keys will never change. So take the time to find rules that give every key a place of its own.`)
  let first: number[]
  for (;;) {
    first = choose()
    groups = Array.from({ length: n }, () => ({ keys: [], table: null }))
    for (const k of keys) groups[at(first, k, n)].keys.push(keyItem(k, 'move'))
    sum = `group = ${write(first, n)}`
    const squares = groups.reduce((s, g) => s + g.keys.length ** 2, 0)
    rec.step(2, `Choose a random rule and put the keys in ${n} groups. Some groups have several keys, and that is fine.`)
    const good = squares < 4 * n
    rec.step(3, `A group with s keys will get s × s places. Here that is ${groups.filter(g => g.keys.length).map(g => `${g.keys.length}×${g.keys.length}`).join(' + ')} = ${squares}. ${good ? `This is less than 4 × ${n} = ${4 * n}, so keep the rule.` : `This is not less than 4 × ${n} = ${4 * n}, so choose another rule.`}`)
    if (good) break
  }
  for (const k of groups.flatMap(g => g.keys)) k.tone = 'idle'
  sum = ''
  const single = groups.filter(g => g.keys.length === 1)
  if (single.length) {
    for (const g of single) {
      g.table = [g.keys[0]]
      g.tone = 'done'
      rec.counts['Places used']++
    }
    rec.step(5, `${plural(single.length, 'group')} ${single.length === 1 ? 'has' : 'have'} only one key, so one place is enough. Nothing can collide there.`)
    for (const g of single) g.tone = undefined
  }
  const second = new Map<Group, number[]>()
  groups.forEach((g, place) => {
    const s = g.keys.length
    if (s < 2) return
    const m = s * s
    g.table = Array(m).fill(null)
    g.tone = 'look'
    rec.counts['Places used'] += m
    sum = ''
    rec.step(5, `Group ${place} has ${s} keys: ${g.keys.map(i => i.text).join(', ')}. Give it a table of ${s} × ${s} = ${m} places. With so much room, a random rule often works at once.`)
    for (;;) {
      const rule = choose()
      g.table = Array(m).fill(null)
      g.crash = undefined
      sum = `place = ${write(rule, m)}`
      for (const item of g.keys) {
        const p = at(rule, Number(item.text), m)
        item.tone = 'move'
        if (g.table[p]) {
          g.crash = { item, place: p }
          break
        }
        g.table[p] = item
      }
      if (g.crash) {
        const { item, place: p } = g.crash
        rec.step(7, `Try a random rule. ${item.text} and ${g.table[p]!.text} both get place ${p}. That is a collision, so choose another rule.`)
        continue
      }
      second.set(g, rule)
      rec.step(8, `Try a random rule. All ${s} keys get different places: ${g.keys.map(i => `${i.text} in ${at(rule, Number(i.text), m)}`).join(', ')}. Keep this rule for group ${place}.`)
      break
    }
    for (const i of g.keys) i.tone = 'idle'
    g.tone = undefined
  })
  // Show one search, in a group with several keys if there is one.
  const g = groups.find(x => x.keys.length > 1) ?? single[0]
  const item = g.keys.at(-1)!
  const key = Number(item.text)
  const own = groups.indexOf(g)
  g.tone = 'look'
  sum = `((${first[0]} × ${key} + ${first[1]}) mod ${P}) mod ${n} = ${own}`
  rec.step(11, `Everything is ready. Now search for ${key}. The first rule leads to group ${own}.`)
  const rule = second.get(g)
  const m = g.keys.length ** 2
  if (rule) sum = `((${rule[0]} × ${key} + ${rule[1]}) mod ${P}) mod ${m} = ${at(rule, key, m)}`
  g.tone = item.tone = 'done'
  rec.step(12, `${rule ? `The rule of group ${own} leads to place ${at(rule, key, m)}` : 'This group has only one place'}, and there is ${key}. Every search takes just these two steps, because nothing collides. The tables have ${plural(rec.counts['Places used'], 'place')} for ${n} keys.`)
  return rec.frames
}

function draw(s: Perfect, box: Box): Shape[] {
  // A group is as wide as its square, and an empty one is narrow.
  const wide = s.groups.map(g => Math.max(0.8, g.keys.length))
  const gap = 0.35
  const total = wide.reduce((a, b) => a + b, 0) + gap * wide.length
  const most = Math.max(...wide)
  const cell = Math.min(38, (box.w - 8) / total, (box.h - 62) / most)
  const top = 26 + Math.min(40, (box.h - 62 - cell * most) / 2)
  let x = (box.w - cell * total) / 2
  const out = sumLine(s.sum, box)
  s.groups.forEach((g, i) => {
    const w = wide[i] * cell
    const left = x + (gap * cell) / 2
    x += w + gap * cell
    const mid = left + w / 2
    out.push({ id: `g:${i}`, kind: 'text', x: mid, y: top + 6, tone: g.tone ? 'ink' : 'soft', text: String(i), size: 13 })
    out.push({ id: `b:${i}`, kind: 'line', x: left, y: top + 18, x2: left + w, y2: top + 18, tone: g.tone ?? 'line', width: g.tone ? 5 : 3 })
    const spot = (p: number, n: number) => [left + ((p % n) + 0.5) * cell, top + 25 + (Math.floor(p / n) + 0.5) * cell]
    const n = g.keys.length
    if (g.table) {
      g.table.forEach((item, p) => {
        const [cx, cy] = spot(p, n)
        out.push({ id: `c:${i}:${p}`, kind: 'box', x: cx, y: cy, w: cell - 2, h: cell - 2, r: 4, tone: 'line', hollow: true, width: 1.5 })
        if (item) out.push(chip(item, cx, cy, cell - 6, cell - 6))
      })
      if (g.crash) {
        const [cx, cy] = spot(g.crash.place, n)
        out.push(chip({ ...g.crash.item, tone: 'red' }, cx + cell * 0.22, cy + cell * 0.3, cell - 8, cell * 0.6))
      }
    } else g.keys.forEach((item, k) => out.push(chip(item, mid, top + 25 + (k + 0.5) * cell, cell - 6, cell - 6)))
  })
  return out
}

const START = [48, 72, 15, 61, 93, 26, 37]

const topic: Topic<number[], Perfect> = {
  slug: 'perfect-hashing',
  title: 'Perfect hashing',
  input: { kind: 'numbers', min: 2, max: 12, phoneMax: 7, plain: true },
  start: START,
  legend: [['move', 'Just placed'], ['red', 'Collision'], ['look', 'Group in use'], ['done', 'Finished or found']],
  pseudo: [
    'build(n keys)',
    '  repeat: choose a random rule h',
    '    put each key in group h(key), 0 to n - 1',
    '  until the sum of all s * s is below 4 * n',
    '  for each group with s keys',
    '    make a table with s * s places',
    '    repeat: choose a random rule g',
    '      put each key at place g(key)',
    '    until no two keys collide',
    '',
    'search(key)',
    '  group = h(key)',
    '  look at place g(key) in the table of group',
  ],
  tall: true,
  run,
  draw,
  tap: input => input.slice(),
  tapHint: 'Tap the picture for new rules.',
}
export default topic
