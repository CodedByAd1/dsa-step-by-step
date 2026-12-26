import type { OpsInput, Topic } from '../../engine/types.ts'
import type { Chain, Node } from '../../engine/links.ts'
import { codeFor, drawList, listInput, listLegend, listOps, listStart, runList, tooFar, underflow } from '../../engine/lists.ts'

const unlink = [
  '',
  'unlink(node)',
  '  if node.next = node, head = null, return',
  '  node.prev.next = node.next',
  '  node.next.prev = node.prev',
  '  if node = head, head = node.next',
]
const insertEnd = (name: string) => [
  `${name}(key)`,
  '  node = new Node(key)',
  '  if head = null, link node to itself',
  '    head = node, return',
  '  last = head.prev',
  '  node.prev = last, node.next = head',
  '  last.next = node, head.prev = node',
]
const code = {
  first: [...insertEnd('insertFirst'), '  head = node'],
  last: insertEnd('insertLast'),
  at: [
    'insertAt(key, p)',
    '  if p > size, return',
    '  if p = 0, insertFirst(key), return',
    '  cur = head',
    '  repeat p times, cur = cur.next',
    '  node = new Node(key)',
    '  node.prev = cur.prev, node.next = cur',
    '  cur.prev.next = node, cur.prev = node',
  ],
  deleteFirst: ['deleteFirst()', '  if head = null, return', '  unlink(head)', ...unlink],
  deleteLast: ['deleteLast()', '  if head = null, return', '  unlink(head.prev)', ...unlink],
  delete: [
    'delete(key)',
    '  if head = null, return',
    '  cur = head',
    '  while cur.key != key',
    '    cur = cur.next',
    '    if cur = head, return',
    '  unlink(cur)',
    ...unlink,
  ],
  search: [
    'search(key)',
    '  if head = null, return not found',
    '  cur = head, p = 0',
    '  while cur.key != key',
    '    cur = cur.next, p = p + 1',
    '    if cur = head, return not found',
    '  return p',
  ],
}

const run = ({ ops }: OpsInput) => runList(ops, { doubly: true, circular: true }, ['head'], l => {
  const { row, at, say, make, link, point, follow, settle, lift, drop } = l

  /** Puts a node between two neighbours. */
  function between(node: Node, before: Node, after: Node, own: number) {
    link(node, 'prev', before)
    link(node, 'next', after)
    say(own, `Set both links of ${node.key}: back to ${before.key} and on to ${after.key}.`, { move: node })
    link(before, 'next', node)
    link(after, 'prev', node)
  }
  function insertEnd(key: number, first: boolean, [create, only, find, own, others, move]: number[]) {
    const node = make(key, first ? 0 : row.length)
    say(create, `Make a new node that holds ${key}.`, { move: node })
    const head = at.head
    if (!head) {
      link(node, 'prev', node)
      link(node, 'next', node)
      point('head', node)
      settle()
      return say(only, `The list is empty, so ${key} points at itself in both directions, and head points at ${key}.`, { done: node })
    }
    const last = follow(head, 'prev')!
    say(find, `The first node, ${head.key}, points back at the last node, ${last.key}. ${key} goes between them.`, { look: last, move: node })
    between(node, last, head, own)
    settle()
    if (!first) return say(others, `Now ${last.key} and ${head.key} both point at ${key}. It is the last node.`, { done: node })
    say(others, `Now ${last.key} and ${head.key} both point at ${key}.`, { move: node })
    point('head', node)
    say(move, `Point head at ${key}. That makes it the first node.`, { done: node })
  }
  /** `base` is the line where unlink starts. */
  function unlink(node: Node, base: number) {
    lift(node)
    if (node.next === node) {
      point('head', null)
      say(base + 1, `${node.key} is the only node, so head becomes null.`, { move: node })
      drop(node)
      return say(base + 1, `Nothing points at ${node.key} any more, so its memory is freed.`)
    }
    const [before, after] = [node.prev!, node.next!]
    link(before, 'next', after)
    say(base + 2, `Point ${before.key} forward to ${after.key}, past ${node.key}.`, { move: node })
    link(after, 'prev', before)
    say(base + 3, `Point ${after.key} back to ${before.key}, past ${node.key}.`, { move: node })
    const line = node === at.head ? base + 4 : base + 3
    if (node === at.head) {
      point('head', after)
      say(line, `${node.key} was the first node, so point head at ${after.key}.`, { move: node })
    }
    drop(node)
    say(line, `Nothing points at ${node.key} any more, so its memory is freed.`)
  }

  return {
    first(key) {
      say(0, `Insert ${key} at the front.`)
      insertEnd(key, true, [1, 3, 4, 5, 6, 7])
    },
    last(key) {
      say(0, `Insert ${key} at the end.`)
      insertEnd(key, false, [1, 3, 4, 5, 6])
    },
    at(key, p) {
      say(0, `Insert ${key} at position ${p}. Positions start at 0.`)
      if (p > row.length) return say(1, tooFar(row.length, p))
      if (!p) return insertEnd(key, true, [2, 2, 2, 2, 2, 2])
      let cur = at.head!
      at.cur = cur
      say(3, `Start at the first node, ${cur.key}.`, { look: cur })
      for (let i = 1; i <= p; i++) {
        at.cur = cur = follow(cur)!
        say(4, i === row.length ? `Follow the next link of the last node. It leads back to ${cur.key}, so ${key} will go at the end.` : `Follow the next link to ${cur.key}, at position ${i}.`, { look: cur })
      }
      const before = cur.prev!
      const node = make(key, p)
      say(5, `Make a new node that holds ${key}. It goes between ${before.key} and ${cur.key}.`, { look: cur, move: node })
      between(node, before, cur, 6)
      settle()
      say(7, `Now ${before.key} and ${cur.key} both point at ${key}. Four links changed.`, { done: node })
    },
    deleteFirst() {
      say(0, 'Delete the first node.')
      if (!at.head) return say(1, underflow)
      say(2, `head points at the first node, ${at.head.key}. Unlink it.`, { move: at.head })
      unlink(at.head, 4)
    },
    deleteLast() {
      say(0, 'Delete the last node.')
      if (!at.head) return say(1, underflow)
      const last = follow(at.head, 'prev')!
      say(2, `The first node, ${at.head.key}, points back at the last node, ${last.key}. Unlink it. No walking was needed.`, { move: last })
      unlink(last, 4)
    },
    delete(key) {
      let cur = at.head!
      say(0, `Delete the first node that holds ${key}.`)
      if (!cur) return say(1, underflow)
      at.cur = cur
      say(2, `Start at the first node, ${cur.key}.`, { look: cur })
      while (cur.key !== key) {
        const was = cur
        at.cur = cur = follow(cur)!
        if (cur === at.head) return say(5, `${was.key} is not ${key}, and its link leads back to head. ${key} is not in the list.`)
        say(4, `${was.key} is not ${key}. Move on to ${cur.key}.`, { look: cur })
      }
      say(6, `Found ${key}. Its own links lead to both neighbours.`, { move: cur })
      unlink(cur, 8)
    },
    search(key) {
      let cur = at.head!
      say(0, `Search for ${key}.`)
      if (!cur) return say(1, `The list is empty, so ${key} is not in it.`)
      at.cur = cur
      say(2, `Start at the first node, ${cur.key}.`, { look: cur })
      for (let p = 0; ; p++) {
        if (cur.key === key) return say(6, `Found ${key} at position ${p}.`, { done: cur })
        const was = cur
        at.cur = cur = follow(cur)!
        if (cur === at.head) return say(5, `${was.key} is not ${key}, and its link leads back to head. ${key} is not in the list.`)
        say(4, `${was.key} is not ${key}. Follow its next link to ${cur.key}.`, { look: cur })
      }
    },
  }
})

const topic: Topic<OpsInput, Chain> = {
  slug: 'circular-doubly-linked-list',
  title: 'Circular doubly linked list',
  input: listInput,
  ops: listOps,
  start: listStart,
  legend: listLegend,
  pseudo: codeFor(code),
  run,
  draw: drawList,
}
export default topic
