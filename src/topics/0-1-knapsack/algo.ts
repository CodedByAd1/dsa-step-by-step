import type { Tone, Topic } from '../../engine/types.ts'
import { names } from '../../engine/network.ts'
import { recorder } from '../../engine/record.ts'
import { drawSheet, letter, type Sheet } from '../../engine/table.ts'

export interface Bag { items: [weight: number, value: number][]; size: number }

function run({ items, size }: Bag) {
  const n = items.length
  const T: (number | null)[][] = Array.from({ length: n + 1 }, () => Array(size + 1).fill(null))
  const label = (i: number) => `${letter(i)} ${items[i][0]}kg ₹${items[i][1]}`
  let tones: Record<string, Tone> = {}
  const path: Record<string, Tone> = {}
  let at: [number, number] | undefined
  const taken: number[] = []
  const { step, counts, frames } = recorder(['Cells filled'], (): Sheet => ({
    grid: {
      name: `best value for a bag of 0 to ${size} kg`, rows: ['no items', ...items.map((_, i) => label(i))], cols: T[0].map((_, w) => String(w)), at,
      cells: T.map((row, i) => row.map((v, w) => (v === null ? { text: '', open: true } : { text: String(v), tone: tones[`${i},${w}`] ?? path[`${i},${w}`] ?? 'dim' }))),
    },
    rows: [{ name: 'In the bag', items: taken.map(i => ({ id: letter(i), text: label(i), tone: 'done' })), room: n, chars: 9 }],
  }))
  step(0, `The bag holds ${size} kg. Each item has a weight and a value in rupees, and we can take it once or not at all. Which items are worth the most together?`)
  T[0].fill(0)
  for (const row of T) row[0] = 0
  counts['Cells filled'] += size + n + 1
  step(1, 'Without items, or with a bag for 0 kg, the value is 0. Now allow one more item in each row.')
  for (let i = 1; i <= n; i++) {
    const [weight, value] = items[i - 1]
    const name = letter(i - 1)
    for (let w = 1; w <= size; w++) {
      const skip = T[i - 1][w]!
      at = [i, w]
      counts['Cells filled']++
      if (weight > w) {
        T[i][w] = skip
        tones = { [`${i},${w}`]: 'look', [`${i - 1},${w}`]: 'focus' }
        step(4, `${name} weighs ${weight} kg and does not fit into ${w} kg. Copy the value from above: ${skip}.`)
        continue
      }
      const rest = T[i - 1][w - weight]!
      const take = rest + value
      T[i][w] = Math.max(skip, take)
      tones = { [`${i},${w}`]: 'look', [`${i - 1},${w}`]: 'focus', [`${i - 1},${w - weight}`]: 'focus' }
      step(6, `Bag of ${w} kg. Without ${name}: ${skip}. With ${name}: ${value}, and ${w - weight} kg stay free for ${rest} more, so ${take}. ${take > skip ? `Taking ${name} is better.` : take === skip ? 'That is the same, so leave it.' : `Better without ${name}.`}`)
    }
  }
  let w = size
  tones = { [`${n},${w}`]: 'look' }
  at = [n, w]
  step(7, `The last cell says that the best value is ${T[n][w]}. Go back up to see which items make it.`)
  for (let i = n; i > 0; i--) {
    const name = letter(i - 1)
    tones = { [`${i},${w}`]: 'look', [`${i - 1},${w}`]: 'focus' }
    at = [i, w]
    if (T[i][w] === T[i - 1][w]) {
      step(8, `The cell above is ${T[i][w]} too, so ${name} is not needed.`)
      continue
    }
    path[`${i},${w}`] = 'done'
    taken.unshift(i - 1)
    delete tones[`${i},${w}`]
    step(9, `The cell above is only ${T[i - 1][w]}, so ${name} must be in the bag. Its ${items[i - 1][0]} kg leave ${w - items[i - 1][0]} kg for the others.`)
    w -= items[i - 1][0]
  }
  tones = {}
  at = undefined
  const sum = (k: 0 | 1) => (taken.length > 1 ? `${taken.map(i => items[i][k]).join(' + ')} = ` : '') + taken.reduce((p, i) => p + items[i][k], 0)
  step(9, taken.length ? `Take ${names(taken.map(letter))}. They weigh ${sum(0)} kg and are worth ${sum(1)}. No other choice that fits is worth more.` : `Every item is heavier than ${size} kg, so the bag stays empty.`)
  return frames
}

const topic: Topic<Bag, Sheet> = {
  slug: '0-1-knapsack',
  title: '0/1 knapsack',
  input: { kind: 'text', min: 1, max: 14, phoneMax: 8 },
  text: {
    fields: ['Items: weight value / next item', 'Bag size in kg'],
    samples: [['1 1 / 3 4 / 4 5 / 5 7', '7'], ['4 40 / 3 30 / 3 30 / 2 15', '6'], ['1 6 / 2 10 / 3 12', '5'], ['5 50 / 4 40 / 6 60 / 3 20 / 2 11', '10'], ['7 42 / 3 12 / 4 40 / 5 25', '10'], ['2 3 / 3 4 / 4 5 / 5 8 / 9 10 / 1 1', '14']],
    read([text, wanted], max) {
      const most = max > 8 ? 6 : 5
      const items = text.split('/').map(p => p.trim().split(/[\s,]+/).filter(Boolean))
      if (items.length > most) return `Enter up to ${most} items, with a / between them. You have ${items.length}.`
      const wrong = items.findIndex(p => p.length !== 2)
      if (wrong >= 0) return `Item ${letter(wrong)} needs two numbers, its weight and its value, such as 3 20.`
      const bad = items.flat().find(v => !/^\d{1,2}$/.test(v) || Number(v) < 1)
      if (bad !== undefined) return `“${bad.slice(0, 12)}” will not work. Use whole numbers from 1 to 99.`
      const size = /^\s*\d{1,2}\s*$/.test(wanted) ? Number(wanted) : 0
      return size >= 1 && size <= max ? { items: items.map(([a, b]) => [Number(a), Number(b)]), size } : `Choose a bag from 1 to ${max} kg.`
    },
    show: ({ items, size }) => [items.map(p => p.join(' ')).join(' / '), String(size)],
  },
  start: { items: [[2, 12], [1, 10], [3, 20], [2, 15]], size: 5 },
  legend: [['look', 'Cell being worked out'], ['focus', 'Cells it is made from'], ['done', 'Item taken here']],
  pseudo: [
    'knapsack(items, size)',
    '  row 0 and column 0 = 0',
    '  for each item i',
    '    for each bag size w',
    '      skip = T[i-1][w]',
    '      take = T[i-1][w - weight] + value',
    '      T[i][w] = the larger one, if i fits',
    '  start at the last cell, for each item i',
    '    if T[i][w] = T[i-1][w], leave it',
    '    else take it, w = w - weight',
  ],
  tall: true,
  run,
  draw: drawSheet,
}
export default topic
