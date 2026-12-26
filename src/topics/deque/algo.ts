import type { OpsInput, Topic } from '../../engine/types.ts'
import { drawRing, fill, SIZE, slotInput, slotLegend, type Item, type Slots } from '../../engine/cells.ts'
import { replay } from '../../engine/record.ts'

function run({ ops }: OpsInput) {
  const items: (Item | null)[] = Array(SIZE).fill(null)
  let front = 0
  let count = 0
  let hand: Slots['hand'] = null
  let writes = 0
  let made = 0
  const rearOf = () => (front + count - 1 + SIZE) % SIZE
  const { say, run: play } = replay(() => ({ Writes: writes, 'Memory cells': SIZE }), (): Slots => ({
    items: items.map(i => i && { ...i }), hand: hand && { ...hand, item: { ...hand.item } }, centre: `count = ${count}`,
    marks: [['front', front], ...(count ? [['rear', rearOf()] as [string, number]] : [])],
  }))
  const hold = (key: number) => {
    const item: Item = { id: String(made++), text: String(key), tone: 'move' }
    hand = { item, place: 0 }
    return item
  }
  const overflow = (line: number, key: number) => say(line, `count is ${SIZE}, so every place is taken and ${key} cannot go in. This is called overflow.`)
  const underflow = (line: number) => say(line, 'count is 0, so the deque is empty and there is nothing to remove. This is called underflow.')
  const take = (place: number) => {
    const item = items[place]!
    item.tone = 'move'
    hand = { item, place }
    items[place] = null
    return item
  }

  if (!ops.length) say(0, `The deque is empty: count is 0. It has room for ${SIZE} values. Add a key to begin.`)
  return play(ops, {
    addRear(key) {
      const item = hold(key)
      say(0, `Add ${key} at the rear.`)
      if (count === SIZE) return overflow(1, key)
      const place = (front + count) % SIZE
      hand = null
      items[place] = item
      writes++
      say(2, `The place after the last value is (${front} + ${count}) mod ${SIZE} = ${place}. Put ${key} there.`)
      count++
      writes++
      item.tone = 'done'
      say(3, `Add one to count. It is ${count} now, and ${key} is last.`)
    },
    addFront(key) {
      const item = hold(key)
      say(5, `Add ${key} at the front.`)
      if (count === SIZE) return overflow(6, key)
      const old = front
      front = (front - 1 + SIZE) % SIZE
      writes++
      say(7, old ? `Move front back by one, from ${old} to ${front}.` : `Move front back by one. Before place 0 comes place ${front}, because the array is a circle.`)
      hand = null
      items[front] = item
      count++
      writes += 2
      item.tone = 'done'
      say(8, `Put ${key} at place ${front}, and add one to count. ${key} is first now.`)
    },
    removeFront() {
      say(10, 'Remove the value at the front.')
      if (!count) return underflow(11)
      const old = front
      const item = take(front)
      say(12, `Take ${item.text} from place ${old}.`)
      front = (front + 1) % SIZE
      count--
      writes += 2
      item.tone = 'done'
      say(13, `Move front on to ${front}, and take one from count. The answer is ${item.text}. ${count ? `${items[front]!.text} is first now.` : 'The deque is empty now.'}`)
    },
    removeRear() {
      say(15, 'Remove the value at the rear.')
      if (!count) return underflow(16)
      const place = rearOf()
      const item = take(place)
      say(17, `The last value is at (${front} + ${count} - 1) mod ${SIZE} = ${place}. Take ${item.text} from there.`)
      count--
      writes++
      item.tone = 'done'
      say(18, `Take one from count. The answer is ${item.text}. ${count ? `${items[rearOf()]!.text} is last now.` : 'The deque is empty now.'}`)
    },
  }, () => {
    for (const i of items) if (i) i.tone = 'idle'
    hand = null
    writes = 0
  })
}

const topic: Topic<OpsInput, Slots> = {
  slug: 'deque',
  title: 'Deque (double-ended queue)',
  input: slotInput,
  ops: {
    word: 'deque',
    actions: [
      { op: 'addRear', label: 'Add rear', takes: 'key', adds: true },
      { op: 'addFront', label: 'Add front', takes: 'key', adds: true },
      { op: 'removeFront', label: 'Remove front' },
      { op: 'removeRear', label: 'Remove rear' },
    ],
  },
  start: { ops: [...fill('addRear', 42, 17, 68, 25), ['addFront', 91]] },
  legend: slotLegend.filter(l => l[0] !== 'look'),
  pseudo: [
    'addRear(key)',
    '  if count = size, return overflow',
    '  deque[(front + count) mod size] = key',
    '  count = count + 1',
    '',
    'addFront(key)',
    '  if count = size, return overflow',
    '  front = (front - 1 + size) mod size',
    '  deque[front] = key, count = count + 1',
    '',
    'removeFront()',
    '  if count = 0, return underflow',
    '  key = deque[front]',
    '  front = (front + 1) mod size, count = count - 1',
    '',
    'removeRear()',
    '  if count = 0, return underflow',
    '  key = deque[(front + count - 1) mod size]',
    '  count = count - 1',
  ],
  run,
  draw: (s, box) => drawRing(s, { x: 0, y: 0, ...box }),
}
export default topic
