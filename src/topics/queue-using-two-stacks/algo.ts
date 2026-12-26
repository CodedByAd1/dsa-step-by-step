import type { Box, OpsInput, Topic } from '../../engine/types.ts'
import { drawPile, drawRow, fill, queueOps, SIZE, slotInput, slotLegend, type Item, type Slots } from '../../engine/cells.ts'
import { plural, replay } from '../../engine/record.ts'

interface State { in: Slots; out: Slots }

function run({ ops }: OpsInput) {
  const inbox: Item[] = []
  const outbox: Item[] = []
  let hand: Item | null = null
  /** The stack that the value in the hand belongs to. */
  let side: 'in' | 'out' = 'in'
  let writes = 0
  let made = 0
  const slots = (items: Item[], title: 'in' | 'out'): Slots => ({
    items: Array.from({ length: SIZE }, (_, i) => (items[i] ? { ...items[i] } : null)),
    marks: [], title: `${title} stack`, hand: hand && side === title ? { item: { ...hand }, place: Math.min(SIZE - 1, items.length) } : null,
  })
  const { say, run: play } = replay(() => ({ Writes: writes, 'Memory cells': SIZE * 2 }), (): State => ({ in: slots(inbox, 'in'), out: slots(outbox, 'out') }))

  /** Makes sure the longest-waiting value is on top of the out stack. */
  function pour() {
    if (outbox.length) return say(4, `The out stack is not empty. ${outbox.at(-1)!.text}, on top of it, has waited longest, so nothing has to move.`)
    if (!inbox.length) return
    say(4, `The out stack is empty, so pour all ${inbox.length} from the in stack into it. This turns the order round.`)
    while (inbox.length) {
      const item = inbox.pop()!
      outbox.push(item)
      item.tone = 'move'
      writes += 3 // the value, and both tops
      say(6, `Move ${item.text} to the out stack.${inbox.length ? '' : ' It went in first, so now it is on top.'}`)
      item.tone = 'idle'
    }
  }

  if (!ops.length) say(0, 'Both stacks are empty, so the queue is empty. Enqueue a key to begin.')
  return play(ops, {
    enqueue(key) {
      hand = { id: String(made++), text: String(key), tone: 'move' }
      side = 'in'
      say(0, `Enqueue ${key}: it joins the back of the queue.`)
      if (inbox.length === SIZE) return say(1, `The in stack is full, so ${key} cannot go in. This is called overflow.`)
      inbox.push(hand)
      hand.tone = 'done'
      hand = null
      writes += 2
      say(1, `Push ${key} on to the in stack. That is all, so adding is always quick.`)
    },
    dequeue() {
      say(8, `Dequeue: the value that has waited longest leaves. ${plural(inbox.length + outbox.length, 'value')} in the queue.`)
      pour()
      const item = outbox.pop()
      if (!item) return say(10, 'Both stacks are empty, so there is nothing to take. This is called underflow.')
      hand = item
      side = 'out'
      item.tone = 'done'
      writes++
      say(11, `Pop ${item.text} from the out stack. It is the answer, because it went into the queue first.`)
    },
    peek() {
      say(13, 'Look at the first value in line without taking it out.')
      pour()
      const item = outbox.at(-1)
      if (!item) return say(15, 'Both stacks are empty, so there is nothing to look at.')
      item.tone = 'done'
      say(16, `${item.text} is on top of the out stack, so it is first in line.`)
    },
  }, () => {
    for (const i of [...inbox, ...outbox]) i.tone = 'idle'
    hand = null
    writes = 0
  })
}

function draw(s: State, box: Box) {
  if (box.h < 200) {
    const half = { x: 0, w: box.w, h: box.h / 2 }
    return [...drawRow(s.in, { ...half, y: 0 }, 'in'), ...drawRow(s.out, { ...half, y: box.h / 2 }, 'out')]
  }
  const w = Math.min(box.w / 2, 230)
  return [...drawPile(s.in, { x: box.w / 2 - w, y: 0, w, h: box.h }, 'in'), ...drawPile(s.out, { x: box.w / 2, y: 0, w, h: box.h }, 'out')]
}

const topic: Topic<OpsInput, State> = {
  slug: 'queue-using-two-stacks',
  title: 'Queue using two stacks',
  input: slotInput,
  ops: queueOps,
  start: { ops: [...fill('enqueue', 42, 17, 68, 25), ['dequeue']] },
  legend: slotLegend.filter(l => l[0] !== 'look'),
  pseudo: [
    'enqueue(key)',
    '  in.push(key)',
    '',
    'pour()',
    '  if out is empty',
    '    while in is not empty',
    '      out.push(in.pop())',
    '',
    'dequeue()',
    '  pour()',
    '  if out is empty, return underflow',
    '  return out.pop()',
    '',
    'peek()',
    '  pour()',
    '  if out is empty, return underflow',
    '  return out.top()',
  ],
  run,
  draw,
}
export default topic
