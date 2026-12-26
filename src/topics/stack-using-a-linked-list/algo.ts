import type { OpsInput, Topic } from '../../engine/types.ts'
import { fill, SIZE, slotInput, slotLegend, stackOps } from '../../engine/cells.ts'
import { linked, type Chain } from '../../engine/links.ts'
import { drawList } from '../../engine/lists.ts'

function run({ ops }: OpsInput) {
  const { at, say, make, link, point, settle, lift, drop, play } = linked({ most: SIZE, count: w => ({ Writes: w.writes, 'Memory cells': w.nodes * 2 }) })
  return play(ops, ['top'], {
    push(key) {
      say(0, `Push ${key} on to the stack.`)
      const node = make(key, 0)
      say(1, `Make a new node that holds ${key}. It takes memory only now, when it is needed.`, { move: node })
      const old = at.top!
      link(node, 'next', old)
      say(2, old ? `Point ${key} at ${old.key}, which is on top so far.` : `The stack is empty, so ${key} points at null.`, { move: node })
      point('top', node)
      settle()
      say(3, `Point top at ${key}. It will be the first to come out.`, { done: node })
    },
    pop() {
      say(5, 'Pop the value on top of the stack.')
      const node = at.top
      if (!node) return say(6, 'top is null, so the stack is empty and there is nothing to pop. This is called underflow.')
      say(7, `top points at ${node.key}. It was the last one to go in.`, { move: node })
      point('top', node.next!)
      lift(node)
      say(8, node.next ? `Point top at the next node, ${node.next.key}.` : 'There is no next node, so top becomes null. The stack is empty now.', { move: node })
      drop(node)
      say(9, `The answer is ${node.key}. Its memory is freed.`)
    },
    peek() {
      say(11, 'Look at the top of the stack without taking anything out.')
      if (!at.top) return say(12, 'top is null, so the stack is empty and there is nothing to look at.')
      say(13, `top points at ${at.top.key}. The stack stays as it is.`, { done: at.top })
    },
  }, ['push'], 'The stack is empty, so top is null. Push a key to begin.')
}

const topic: Topic<OpsInput, Chain> = {
  slug: 'stack-using-a-linked-list',
  title: 'Stack using a linked list',
  input: slotInput,
  ops: stackOps,
  start: { ops: fill('push', 42, 17, 68, 25, 91) },
  legend: slotLegend.filter(l => l[0] !== 'look'),
  pseudo: [
    'push(key)',
    '  node = new Node(key)',
    '  node.next = top',
    '  top = node',
    '',
    'pop()',
    '  if top = null, return underflow',
    '  key = top.key',
    '  top = top.next',
    '  return key',
    '',
    'peek()',
    '  if top = null, return underflow',
    '  return top.key',
  ],
  run,
  draw: drawList,
}
export default topic
