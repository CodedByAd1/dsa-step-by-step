import type { Box, Shape, Tone, Topic } from '../../engine/types.ts'
import { type Bag, bagText } from '../../engine/bag.ts'
import { type Board, drawBoards } from '../../engine/boards.ts'
import { written } from '../../engine/parse.ts'
import { recorder } from '../../engine/record.ts'
import { letter } from '../../engine/table.ts'

interface State { table: Board; size: number; bag: { name: string; kg: number; part: boolean }[]; now: string }

function run({ items, size }: Bag) {
  const all = items.map(([kg, value], i) => ({ name: letter(i), kg, value, rate: value / kg }))
  let order = all
  let rated = false
  const tones: Record<string, Tone> = {}
  const bag: State['bag'] = []
  let [room, total, now] = [size, 0, '']
  const { step, counts, frames } = recorder(['Value'], (): State => ({
    size, now, bag: bag.map(b => ({ ...b })),
    table: {
      id: 'items', rows: ['weight', 'value', 'per kg'], cols: order.map(i => i.name), keys: order.map(i => i.name),
      cells: [
        order.map(i => ({ text: String(i.kg), tone: tones[i.name] })),
        order.map(i => ({ text: String(i.value), tone: tones[i.name] })),
        order.map(i => (rated ? { text: written(i.rate), tone: tones[i.name] } : { text: '', open: true })),
      ],
    },
  }))
  step(0, `The bag holds ${size} kg. This time an item can be cut, like a block of cheese, and a part is worth its share of the value. How do we get the most?`)
  rated = true
  step(1, `Work out what 1 kg of each item is worth. ${order[0].name}: ${order[0].value} / ${order[0].kg} = ${written(order[0].rate)}.`)
  order = [...all].sort((a, b) => b.rate - a.rate)
  step(2, `Put the items in order, the best value for 1 kg first. ${order[0].name} leads with ${written(order[0].rate)}.`)
  for (const i of order) {
    if (!room) {
      tones[i.name] = 'dim'
      continue
    }
    if (i.kg <= room) {
      bag.push({ name: i.name, kg: i.kg, part: false })
      room -= i.kg
      total += i.value
      counts.Value = Number(total.toFixed(2))
      tones[i.name] = 'done'
      now = i.name
      step(4, `${i.name} is the best of what is left, and all ${i.kg} kg fit. Take it whole. ${room ? `${room} kg stay free.` : 'The bag is full.'}`)
    } else {
      const worth = room * i.rate
      total += worth
      counts.Value = Number(total.toFixed(2))
      bag.push({ name: i.name, kg: room, part: true })
      tones[i.name] = 'look'
      now = i.name
      step(5, `${i.name} is next, but it weighs ${i.kg} kg and only ${room} kg are free. Cut off ${room} kg. That part is worth ${room} × ${written(i.rate)} = ${written(worth)}.`)
      room = 0
    }
  }
  now = ''
  step(6, room ? `Everything fits, and ${room} kg stay empty. All together it is worth ${written(total)}.` : `The bag is full and worth ${written(total)}. Every kilogram holds the best that was left, so no other choice can be worth more.`)
  return frames
}

function draw(s: State, box: Box): Shape[] {
  const low = Math.min(74, box.h * 0.32)
  const [left, wide] = [14, box.w - 28]
  const [y, h] = [box.h - low / 2 - 6, low - 36]
  const out = drawBoards({ ways: [[[s.table]]] }, box, { x: 0, y: 0, w: box.w, h: box.h - low - 4 })
  out.push({ id: 'bag', kind: 'box', x: box.w / 2, y, w: wide + 6, h: h + 6, r: 7, tone: 'soft', hollow: true, width: 2 })
  out.push({ id: 'bag:name', kind: 'text', x: left + 46, y: y - h / 2 - 12, tone: 'soft', text: `bag for ${s.size} kg`, size: 13 })
  let x = left
  for (const b of s.bag) {
    const w = (b.kg / s.size) * wide
    const text = `${b.name} ${b.kg} kg`
    out.push({ id: `b:${b.name}`, kind: 'box', x: x + w / 2, y, w: Math.max(2, w - 2), h, r: 5, tone: b.part ? 'look' : 'done', text: w > text.length * 7 ? text : w > 13 ? b.name : '', size: 14 })
    x += w
  }
  return out
}

const topic: Topic<Bag, State> = {
  slug: 'fractional-knapsack',
  title: 'Fractional knapsack',
  input: { kind: 'text', min: 1, max: 10, phoneMax: 7 },
  text: bagText(max => max, () => 60),
  start: { items: [[10, 60], [20, 90], [30, 90], [5, 40], [15, 30]], size: 50 },
  legend: [['done', 'Taken whole'], ['look', 'Only a part taken'], ['dim', 'Left behind']],
  pseudo: [
    'fractionalKnapsack(items, size)',
    '  for each item, rate = value / weight',
    '  sort the items by rate, highest first',
    '  for each item, while the bag has room',
    '    if it fits, take all of it',
    '    else take the part that still fits',
    '  return the total value',
  ],
  run,
  draw,
}
export default topic
