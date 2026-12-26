import type { OpsInput, Topic } from '../../engine/types.ts'
import { drawRing, drawRow, fill, queueOps, SIZE, slotInput, slotLegend, type Item, type Slots } from '../../engine/cells.ts'
import { replay } from '../../engine/record.ts'

function run({ ops }: OpsInput) {
  const items: (Item | null)[] = Array(SIZE).fill(null)
  let front = 0
  let count = 0
  let hand: Slots['hand'] = null
  let writes = 0
  let made = 0
  const { say, run: play } = replay(() => ({ Writes: writes, 'Memory cells': SIZE }), (): Slots => ({
    items: items.map(i => i && { ...i }), hand: hand && { ...hand, item: { ...hand.item } }, wrap: true, centre: `count = ${count}`,
    marks: [['front', front], ...(count ? [['rear', (front + count - 1) % SIZE] as [string, number]] : [])],
  }))

  if (!ops.length) say(0, `The queue is empty: count is 0. It has room for ${SIZE} values. Enqueue a key to begin.`)
  return play(ops, {
    enqueue(key) {
      const item: Item = { id: String(made++), text: String(key), tone: 'move' }
      const rear = (front + count) % SIZE
      hand = { item, place: rear }
      say(0, `Enqueue ${key}: it joins the back of the queue.`)
      if (count === SIZE) return say(1, `count is ${SIZE}, so every place is taken and ${key} cannot go in. This is called overflow.`)
      say(2, `The next free place is (${front} + ${count}) mod ${SIZE} = ${rear}. ${front + count >= SIZE ? 'That runs past the end, so it wraps round to the start.' : 'mod gives the remainder after dividing.'}`)
      hand = null
      items[rear] = item
      writes++
      say(3, `Put ${key} at place ${rear}.`)
      count++
      writes++
      item.tone = 'done'
      say(4, `Add one to count. It is ${count} now.`)
    },
    dequeue() {
      say(6, 'Dequeue: the value that has waited longest leaves.')
      if (!count) return say(7, 'count is 0, so the queue is empty and there is nothing to take. This is called underflow.')
      const item = items[front]!
      item.tone = 'move'
      hand = { item, place: front }
      items[front] = null
      say(8, `Take ${item.text} from place ${front}. It has been here the longest.`)
      const old = front
      front = (front + 1) % SIZE
      count--
      writes += 2
      say(9, `Move front to (${old} + 1) mod ${SIZE} = ${front}${old + 1 === SIZE ? ', back at the start' : ''}, and take one from count. ${count ? `${items[front]!.text} is first in line now.` : 'The queue is empty now.'}`)
      item.tone = 'done'
      say(10, `The answer is ${item.text}. Place ${old} is free, and the queue will use it again.`)
    },
    peek() {
      say(12, 'Look at the first value in line without taking it out.')
      if (!count) return say(13, 'count is 0, so the queue is empty and there is nothing to look at.')
      items[front]!.tone = 'done'
      say(14, `front is ${front}, and place ${front} holds ${items[front]!.text}. The queue stays as it is.`)
    },
  }, () => {
    for (const i of items) if (i) i.tone = 'idle'
    hand = null
    writes = 0
  })
}

const topic: Topic<OpsInput, Slots> = {
  slug: 'circular-queue',
  title: 'Circular queue',
  input: slotInput,
  ops: queueOps,
  // The last key wraps round to the start of the array.
  start: { ops: [...fill('enqueue', 42, 17, 68, 25, 91, 8, 53, 34), ['dequeue'], ['dequeue'], ['enqueue', 76]] },
  legend: slotLegend.filter(l => l[0] !== 'look'),
  pseudo: [
    'enqueue(key)',
    '  if count = size, return overflow',
    '  rear = (front + count) mod size',
    '  queue[rear] = key',
    '  count = count + 1',
    '',
    'dequeue()',
    '  if count = 0, return underflow',
    '  key = queue[front]',
    '  front = (front + 1) mod size, count = count - 1',
    '  return key',
    '',
    'peek()',
    '  if count = 0, return underflow',
    '  return queue[front]',
  ],
  run,
  draw: (s, box) => (box.h < 200 ? drawRow : drawRing)(s, { x: 0, y: 0, ...box }),
}
export default topic
