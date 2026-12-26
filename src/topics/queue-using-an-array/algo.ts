import type { OpsInput, Topic } from '../../engine/types.ts'
import { drawRow, fill, queueOps, SIZE, slotInput, slotLegend, type Item, type Slots } from '../../engine/cells.ts'
import { plural, replay } from '../../engine/record.ts'

function run({ ops }: OpsInput) {
  const items: (Item | null)[] = Array(SIZE).fill(null)
  let front = 0
  let rear = -1
  let hand: Slots['hand'] = null
  let writes = 0
  let made = 0
  const { say, run: play } = replay(() => ({ Writes: writes, 'Memory cells': SIZE }), (): Slots => ({ items: items.map(i => i && { ...i }), marks: [['front', front], ['rear', rear]], hand: hand && { ...hand, item: { ...hand.item } }, lost: front }))

  if (!ops.length) say(0, `The queue is empty: front is 0 and rear is -1. It has room for ${SIZE} values. Enqueue a key to begin.`)
  return play(ops, {
    enqueue(key) {
      const item: Item = { id: String(made++), text: String(key), tone: 'move' }
      hand = { item, place: Math.min(SIZE - 1, rear + 1) }
      say(0, `Enqueue ${key}: it joins the back of the queue.`)
      if (rear === SIZE - 1) {
        return say(1, `rear is ${rear}, the last place, so ${key} cannot go in. This is called overflow. ${front ? `${plural(front, 'place')} at the start ${front === 1 ? 'is' : 'are'} empty, but this queue can never use ${front === 1 ? 'it' : 'them'} again. A circular queue can.` : 'Every place is taken.'}`)
      }
      rear++
      writes++
      say(2, `Move rear on by one, to ${rear}.`)
      hand = null
      items[rear] = item
      writes++
      item.tone = 'done'
      say(3, rear === front ? `Put ${key} at place ${rear}. It is the only one, so it is first in line.` : `Put ${key} at place ${rear}, behind ${items[rear - 1]!.text}.`)
    },
    dequeue() {
      say(5, 'Dequeue: the value that has waited longest leaves.')
      if (front > rear) return say(6, `front is ${front} and rear is ${rear}. front has passed rear, so the queue is empty. This is called underflow.`)
      const item = items[front]!
      item.tone = 'move'
      hand = { item, place: front }
      items[front] = null
      say(7, `Take ${item.text} from place ${front}. It has been here the longest.`)
      front++
      writes++
      say(8, front > rear ? `Move front on by one, to ${front}. It has passed rear, so the queue is empty now.` : `Move front on by one, to ${front}. ${items[front]!.text} is first in line now.`)
      item.tone = 'done'
      say(9, `The answer is ${item.text}. Place ${front - 1} is never used again.`)
    },
    peek() {
      say(11, 'Look at the first value in line without taking it out.')
      if (front > rear) return say(12, `front is ${front} and rear is ${rear}, so the queue is empty and there is nothing to look at.`)
      items[front]!.tone = 'done'
      say(13, `front is ${front}, and place ${front} holds ${items[front]!.text}. The queue stays as it is.`)
    },
  }, () => {
    for (const i of items) if (i) i.tone = 'idle'
    hand = null
    writes = 0
  })
}

const topic: Topic<OpsInput, Slots> = {
  slug: 'queue-using-an-array',
  title: 'Queue using an array',
  input: slotInput,
  ops: queueOps,
  start: { ops: [...fill('enqueue', 42, 17, 68, 25, 91), ['dequeue'], ['dequeue'], ['enqueue', 8]] },
  legend: [...slotLegend.filter(l => l[0] !== 'look'), ['dim', 'Lost for good']],
  pseudo: [
    'enqueue(key)',
    '  if rear = size - 1, return overflow',
    '  rear = rear + 1',
    '  queue[rear] = key',
    '',
    'dequeue()',
    '  if front > rear, return underflow',
    '  key = queue[front]',
    '  front = front + 1',
    '  return key',
    '',
    'peek()',
    '  if front > rear, return underflow',
    '  return queue[front]',
  ],
  run,
  draw: (s, box) => drawRow(s, { x: 0, y: 0, ...box }),
}
export default topic
