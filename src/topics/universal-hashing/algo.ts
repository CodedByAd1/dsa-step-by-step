import type { Box, Shape, Topic } from '../../engine/types.ts'
import type { Item } from '../../engine/cells.ts'
import { drawChains, keyItem, M, sumLine } from '../../engine/hashing.ts'
import { fixed, pickInt } from '../../engine/random.ts'
import { plural, recorder } from '../../engine/record.ts'

const P = 101
interface Both { plain: Item[][]; fair: Item[][]; sum: string; lit: number }
const pairs = (n: number) => (n * (n - 1)) / 2
const clashes = (lists: Item[][]) => lists.reduce((sum, l) => sum + pairs(l.length), 0)
const empty = (): Item[][] => Array.from({ length: M }, () => [])

function run(values: number[]) {
  const rnd = values === START ? fixed(8919) : Math.random
  const keys = [...new Set(values)]
  const n = keys.length
  const plain = empty()
  const fair = empty()
  let sum = ''
  let lit = -1
  let now = -1
  const copy = (lists: Item[][]) => lists.map(l => l.map(i => ({ ...i, tone: Number(i.text) === now ? 'move' as const : i.tone })))
  const rec = recorder(['Collisions, fixed rule', 'Collisions, random rule'], (): Both => ({ plain: copy(plain), fair: copy(fair), sum, lit }))
  const count = () => Object.assign(rec.counts, { 'Collisions, fixed rule': clashes(plain), 'Collisions, random rule': clashes(fair) })

  for (const k of keys) plain[k % M].push(keyItem(k))
  count()
  const worst = Math.max(...plain.map(l => l.length))
  rec.step(0, `Everybody can see the fixed rule key mod ${M}, so someone can choose keys that all collide. ${worst > 2 ? `Here ${worst} of ${n} keys share one place.` : 'These keys are spread well, but others would not be.'}`)
  rec.step(1, `Choose the rule itself at random instead. First take a prime number larger than every key: ${P}.`)
  const a = pickInt(1, P - 1, rnd)
  sum = `a = ${a}`
  rec.step(2, `Pick a at random from 1 to ${P - 1}. This time a is ${a}.`)
  const b = pickInt(0, P - 1, rnd)
  sum = `place = ((${a} × key + ${b}) mod ${P}) mod ${M}`
  rec.step(3, `Pick b at random from 0 to ${P - 1}. This time b is ${b}. From now on the rule stays the same.`)
  for (const k of keys) {
    const x = (a * k + b) % P
    lit = x % M
    now = k
    const others = fair[lit].length
    fair[lit].push(keyItem(k))
    count()
    sum = `(${a} × ${k} + ${b}) mod ${P} = ${x}, and ${x} mod ${M} = ${lit}`
    rec.step(5, `Key ${k} goes to place ${lit}. ${others ? `${plural(others, 'other key')} ${others === 1 ? 'is' : 'are'} there already.` : 'Nobody else is there.'}`)
  }
  lit = now = -1
  sum = `place = ((${a} × key + ${b}) mod ${P}) mod ${M}`
  const [before, after] = [clashes(plain), clashes(fair)]
  rec.step(6, `Counting every pair of keys that shares a place: ${before} with the fixed rule, ${after} with this random one. Over all choices of a and b, the average is at most ${pairs(n)} pairs / ${M} = ${(pairs(n) / M).toFixed(1)}.`)
  return rec.frames
}

function draw(s: Both, box: Box): Shape[] {
  // Many keys in one place need more height, so that they can still be read.
  const upper = (box.h - 22) * (Math.max(...s.plain.map(l => l.length)) > 3 ? 0.62 : 0.5)
  return [
    ...sumLine(s.sum, box),
    ...drawChains(s.plain, { x: 0, y: 22, w: box.w, h: upper - 4 }, { key: 'p', title: `fixed rule: key mod ${M}` }),
    ...drawChains(s.fair, { x: 0, y: 22 + upper, w: box.w, h: box.h - 24 - upper }, { key: 'f', title: 'random rule', lit: s.lit }),
  ]
}

/** Multiples of 11, the worst keys for a table with 11 places. */
const START = [11, 22, 33, 44, 55, 66, 77, 88]

const topic: Topic<number[], Both> = {
  slug: 'universal-hashing',
  title: 'Universal hashing',
  input: { kind: 'numbers', min: 2, max: 16, phoneMax: 10, plain: true },
  start: START,
  legend: [['idle', 'Key in its place'], ['move', 'Just placed'], ['look', 'Its place']],
  pseudo: [
    'universalHash(keys, m)',
    '  p = a prime larger than every key',
    '  a = a random number from 1 to p - 1',
    '  b = a random number from 0 to p - 1',
    '  for each key',
    '    place = ((a * key + b) mod p) mod m',
    '  return the places',
  ],
  tall: true,
  run,
  draw,
  tap: input => input.slice(),
  tapHint: 'Tap the picture for another rule.',
}
export default topic
