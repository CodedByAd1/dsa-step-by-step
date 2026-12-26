import type { OpsInput, Topic } from '../../engine/types.ts'
import { fill, queueOps, SIZE, slotInput, slotLegend } from '../../engine/cells.ts'
import { linked, type Chain } from '../../engine/links.ts'
import { drawList } from '../../engine/lists.ts'

function run({ ops }: OpsInput) {
  const { row, at, say, make, link, point, settle, lift, drop, play } = linked({ most: SIZE, count: w => ({ Writes: w.writes, 'Memory cells': w.nodes * 2 }) })
  return play(ops, ['front', 'rear'], {
    enqueue(key) {
      say(0, `Enqueue ${key}: it joins the back of the queue.`)
      const node = make(key, row.length)
      link(node, 'next', null)
      say(1, `Make a new node that holds ${key}. It points at null, because nobody is behind it.`, { move: node })
      const old = at.rear
      if (!old) {
        point('front', node)
        point('rear', node)
        settle()
        return say(3, `The queue is empty, so front and rear both point at ${key}.`, { done: node })
      }
      link(old, 'next', node)
      say(4, `Point ${old.key}, the last node so far, at ${key}.`, { move: node })
      point('rear', node)
      settle()
      say(5, `Point rear at ${key}. No walking was needed, because rear always knows the end.`, { done: node })
    },
    dequeue() {
      say(7, 'Dequeue: the value that has waited longest leaves.')
      const node = at.front
      if (!node) return say(8, 'front is null, so the queue is empty and there is nothing to take. This is called underflow.')
      say(9, `front points at ${node.key}. It has been here the longest.`, { move: node })
      point('front', node.next!)
      lift(node)
      say(10, node.next ? `Point front at the next node, ${node.next.key}.` : 'There is no next node, so front becomes null.', { move: node })
      if (!node.next) {
        point('rear', null)
        say(11, 'The queue is empty now, so rear must become null too.', { move: node })
      }
      drop(node)
      say(12, `The answer is ${node.key}. Its memory is freed.`)
    },
    peek() {
      say(14, 'Look at the first value in line without taking it out.')
      if (!at.front) return say(15, 'front is null, so the queue is empty and there is nothing to look at.')
      say(16, `front points at ${at.front.key}. The queue stays as it is.`, { done: at.front })
    },
  }, ['enqueue'], 'The queue is empty, so front and rear are null. Enqueue a key to begin.')
}

const topic: Topic<OpsInput, Chain> = {
  slug: 'queue-using-a-linked-list',
  title: 'Queue using a linked list',
  input: slotInput,
  ops: queueOps,
  start: { ops: fill('enqueue', 42, 17, 68, 25, 91) },
  legend: slotLegend.filter(l => l[0] !== 'look'),
  pseudo: [
    'enqueue(key)',
    '  node = new Node(key), node.next = null',
    '  if rear = null',
    '    front = node, rear = node, return',
    '  rear.next = node',
    '  rear = node',
    '',
    'dequeue()',
    '  if front = null, return underflow',
    '  key = front.key',
    '  front = front.next',
    '  if front = null, rear = null',
    '  return key',
    '',
    'peek()',
    '  if front = null, return underflow',
    '  return front.key',
  ],
  run,
  draw: drawList,
}
export default topic
