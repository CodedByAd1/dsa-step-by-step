import type { OpsInput, Topic } from '../../engine/types.ts'
import { drawPile, drawRow, fill, SIZE, slotInput, slotLegend, stackOps, type Item, type Slots } from '../../engine/cells.ts'
import { replay } from '../../engine/record.ts'

function run({ ops }: OpsInput) {
  const items: (Item | null)[] = Array(SIZE).fill(null)
  let top = -1
  let hand: Slots['hand'] = null
  let writes = 0
  let made = 0
  const { say, run: play } = replay(() => ({ Writes: writes, 'Memory cells': SIZE }), (): Slots => ({ items: items.map(i => i && { ...i }), marks: [['top', top]], hand: hand && { ...hand, item: { ...hand.item } } }))

  if (!ops.length) say(0, `The stack is empty, so top is -1. It has room for ${SIZE} values. Push a key to begin.`)
  return play(ops, {
    push(key) {
      const item: Item = { id: String(made++), text: String(key), tone: 'move' }
      hand = { item, place: Math.min(SIZE - 1, top + 1) }
      say(0, `Push ${key} on to the stack.`)
      if (top === SIZE - 1) return say(1, `top is ${top}, the last place in the array. The stack is full, so ${key} cannot go in. This is called overflow.`)
      top++
      writes++
      say(2, `Move top up by one, to ${top}.`)
      hand = null
      items[top] = item
      writes++
      item.tone = 'done'
      say(3, `Put ${key} at place ${top}. It is on top now, so it will be the first to come out.`)
    },
    pop() {
      say(5, 'Pop the value on top of the stack.')
      if (top < 0) return say(6, 'top is -1, so the stack is empty and there is nothing to pop. This is called underflow.')
      const item = items[top]!
      item.tone = 'move'
      hand = { item, place: top }
      items[top] = null
      say(7, `Take ${item.text} from place ${top}. It was the last one to go in.`)
      top--
      writes++
      say(8, top < 0 ? 'Move top down by one, to -1. The stack is empty now.' : `Move top down by one, to ${top}. ${items[top]!.text} is on top now.`)
      item.tone = 'done'
      say(9, `The answer is ${item.text}. No other value had to move.`)
    },
    peek() {
      say(11, 'Look at the top of the stack without taking anything out.')
      if (top < 0) return say(12, 'top is -1, so the stack is empty and there is nothing to look at.')
      items[top]!.tone = 'done'
      say(13, `top is ${top}, and place ${top} holds ${items[top]!.text}. The stack stays as it is.`)
    },
  }, () => {
    for (const i of items) if (i) i.tone = 'idle'
    hand = null
    writes = 0
  })
}

const topic: Topic<OpsInput, Slots> = {
  slug: 'stack-using-an-array',
  title: 'Stack using an array',
  input: slotInput,
  ops: stackOps,
  start: { ops: fill('push', 42, 17, 68, 25, 91) },
  legend: slotLegend,
  pseudo: [
    'push(key)',
    '  if top = size - 1, return overflow',
    '  top = top + 1',
    '  stack[top] = key',
    '',
    'pop()',
    '  if top = -1, return underflow',
    '  key = stack[top]',
    '  top = top - 1',
    '  return key',
    '',
    'peek()',
    '  if top = -1, return underflow',
    '  return stack[top]',
  ],
  run,
  // Side by side with another stack there is little height, so the pile lies down.
  draw: (s, box) => (box.h < 200 ? drawRow : drawPile)(s, { x: 0, y: 0, ...box }),
}
export default topic
