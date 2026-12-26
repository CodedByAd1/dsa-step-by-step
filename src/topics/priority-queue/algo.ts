import type { OpsInput, Topic } from '../../engine/types.ts'
import { fill, SIZE, slotInput } from '../../engine/cells.ts'
import { linked, type Chain } from '../../engine/links.ts'
import { drawList } from '../../engine/lists.ts'

const upper = (job: string) => job[0].toUpperCase() + job.slice(1)

function run({ ops }: OpsInput) {
  const { row, at, say, make, link, point, follow, settle, lift, drop, play } = linked({ most: SIZE, under: true, count: w => ({ 'Links followed': w.followed, 'Links changed': w.changed }) })
  let made = 0
  return play(ops, ['front'], {
    insert(key) {
      const job = `job ${String.fromCharCode(65 + (made++ % 26))}`
      say(0, `Insert ${job} with priority ${key}. A smaller number is more urgent.`)
      const first = at.front
      // The list stays sorted, so its place on the stage is known. The search below finds the same place.
      const after = row.findIndex(n => n.key > key)
      const node = make(key, after < 0 ? row.length : after, job)
      say(1, `Make a new node for ${job}.`, { move: node })
      if (!first || key < first.key) {
        link(node, 'next', first ?? null)
        point('front', node)
        settle()
        return say(3, first ? `${key} is smaller than ${first.key}, so ${job} goes in front of everyone.` : `The queue is empty, so ${job} is first.`, { done: node })
      }
      let cur = first
      at.cur = cur
      say(4, `Start at the front, with ${cur.tag}. Its priority is ${cur.key}, and ${cur.key} is not more than ${key}, so ${job} goes somewhere behind it.`, { look: cur, move: node })
      while (cur.next && cur.next.key <= key) {
        at.cur = cur = follow(cur)!
        say(6, `${upper(cur.tag!)} has priority ${cur.key}. ${cur.key === key ? 'That is a tie, and whoever came first stays in front.' : `${cur.key} is smaller than ${key}, so it stays in front.`} Move on.`, { look: cur, move: node })
      }
      const next = cur.next!
      link(node, 'next', next)
      say(7, next ? `The next one, ${next.tag}, has priority ${next.key}, which is less urgent. Point ${job} at it.` : `${upper(cur.tag!)} is the last node, so point ${job} at null.`, { look: cur, move: node })
      link(cur, 'next', node)
      settle()
      say(8, `Point ${cur.tag} at ${job}. The queue is still in order.`, { done: node })
    },
    remove() {
      say(10, 'Remove the most urgent job.')
      const node = at.front
      if (!node) return say(11, 'front is null, so the queue is empty and there is nothing to remove. This is called underflow.')
      say(12, `The queue is kept in order, so the most urgent job is at the front: ${node.tag}, with priority ${node.key}.`, { move: node })
      point('front', node.next!)
      lift(node)
      say(13, node.next ? `Point front at the next node, ${node.next.tag}.` : 'There is no next node, so front becomes null. The queue is empty now.', { move: node })
      drop(node)
      say(14, `The answer is ${node.tag}. No searching was needed.`)
    },
    peek() {
      say(16, 'Look at the most urgent job without removing it.')
      if (!at.front) return say(17, 'front is null, so the queue is empty and there is nothing to look at.')
      say(18, `${upper(at.front.tag!)} is at the front, with priority ${at.front.key}. The queue stays as it is.`, { done: at.front })
    },
  }, ['insert'], 'The queue is empty. Insert a job with a priority from 1 to 9 to begin.')
}

const topic: Topic<OpsInput, Chain> = {
  slug: 'priority-queue',
  title: 'Priority queue',
  input: slotInput,
  ops: {
    word: 'queue',
    asks: 'Priority',
    top: 9,
    actions: [{ op: 'insert', label: 'Insert', takes: 'key', adds: true }, { op: 'remove', label: 'Remove first' }, { op: 'peek', label: 'Peek', looks: true }],
  },
  start: { ops: fill('insert', 5, 2, 8, 2, 6) },
  legend: [['look', 'Being checked'], ['move', 'Going in or coming out'], ['done', 'Result']],
  pseudo: [
    'insert(job, priority)',
    '  node = new Node(job, priority)',
    '  if front = null or priority < front.priority',
    '    node.next = front, front = node, return',
    '  cur = front',
    '  while cur.next != null and cur.next.priority <= priority',
    '    cur = cur.next',
    '  node.next = cur.next',
    '  cur.next = node',
    '',
    'remove()',
    '  if front = null, return underflow',
    '  job = front.job',
    '  front = front.next',
    '  return job',
    '',
    'peek()',
    '  if front = null, return underflow',
    '  return front.job',
  ],
  run,
  draw: drawList,
}
export default topic
