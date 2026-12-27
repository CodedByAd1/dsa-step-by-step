import type { Topic } from '../../engine/types.ts'
import { drawRow, type Slots } from '../../engine/cells.ts'
import { parseNumbers } from '../../engine/parse.ts'
import { fromSeed, pickInt, readSeed, SEED } from '../../engine/random.ts'
import { recorder } from '../../engine/record.ts'

export interface Cards { list: number[]; seed: number }

function run({ list, seed }: Cards) {
  const rnd = fromSeed(seed)
  const a = list.map((v, i) => ({ id: String(i), text: String(v) }))
  const n = a.length
  let marks: Slots['marks'] = []
  let done = n
  let [i, j] = [-1, -1]
  const { step, counts, frames } = recorder(['Random numbers', 'Swaps'], (): Slots => ({
    items: a.map((c, k) => ({ ...c, tone: k >= done ? 'done' : k === j ? 'look' : k === i ? 'move' : 'idle' })), marks: [...marks],
  }))
  const orders = a.reduce((p, _, k) => p * (k + 1), 1)
  step(0, `Shuffle these ${n} cards. ${n} cards can lie in ${orders.toLocaleString('en-GB')} orders, and each of them should be equally likely.`)
  for (i = n - 1; i > 0; i--) {
    j = pickInt(0, i, rnd)
    counts['Random numbers']++
    marks = i === j ? [['i', i], ['j', j]] : [['j', j], ['i', i]]
    const [x, y] = [a[i], a[j]]
    step(2, `Place ${i} is next. Draw a random place from 0 to ${i}: it is ${j}, with card ${y.text}. ${i === n - 1 ? `Each of the ${n} cards had the same chance.` : `${i === 1 ? 'Both cards' : `All ${i + 1} cards`} that are left had the same chance.`}`)
    ;[a[i], a[j]] = [y, x]
    if (i !== j) counts.Swaps++
    done = i
    j = -1
    marks = [['i', i]]
    step(3, `${i === done && x === y ? `${y.text} is there already, so it stays.` : `Swap ${y.text} with ${x.text}.`} Place ${i} is finished, and nothing touches it again.`)
  }
  done = 0
  marks = []
  step(4, `Only one card is left for place 0. The new order is ${a.map(c => c.text).join(', ')}. ${counts['Random numbers']} random numbers were enough.`)
  return frames
}

const topic: Topic<Cards, Slots> = {
  slug: 'fisher-yates-shuffle',
  title: 'Fisher-Yates shuffle',
  input: { kind: 'text', min: 2, max: 14, phoneMax: 9 },
  text: {
    fields: ['Your cards', 'Seed'],
    samples: [['1 2 3 4 5 6 7 8', '5'], ['10 20 30 40 50', '2'], ['1 2 3', '7'], ['1 2 3 4 5 6 7 8 9 10 11 12 13 14', '11']],
    read([text, luck], max) {
      const list = parseNumbers(text, 2, max)
      if (typeof list === 'string') return list
      return readSeed(luck) ? { list, seed: readSeed(luck) } : SEED
    },
    show: ({ list, seed }) => [list.join(' '), String(seed)],
    make: n => ({ list: Array.from({ length: n }, (_, i) => i + 1), seed: pickInt(1, 999) }),
    size: ({ list }) => list.length,
  },
  start: { list: [1, 2, 3, 4, 5, 6, 7, 8], seed: 5 },
  legend: [['move', 'Place to fill'], ['look', 'Drawn at random'], ['done', 'Finished']],
  pseudo: [
    'shuffle(a, n)',
    '  for i = n - 1 down to 1',
    '    j = random place from 0 to i',
    '    swap a[i] and a[j]',
    '  return a',
  ],
  run,
  draw: (s, box) => drawRow(s, { x: 0, y: 0, ...box }),
}
export default topic
