import type { OpsInput, Topic } from '../../engine/types.ts'
import type { Chain, Node } from '../../engine/links.ts'
import { codeFor, drawList, listInput, listLegend, listOps, listStart, runList, search, searchCode, tooFar, underflow } from '../../engine/lists.ts'

const code = {
  first: [
    'insertFirst(key)',
    '  node = new Node(key)',
    '  if head = null',
    '    head = node, tail = node, return',
    '  node.next = head',
    '  head.prev = node',
    '  head = node',
  ],
  last: [
    'insertLast(key)',
    '  node = new Node(key)',
    '  if head = null',
    '    head = node, tail = node, return',
    '  node.prev = tail',
    '  tail.next = node',
    '  tail = node',
  ],
  at: [
    'insertAt(key, p)',
    '  if p > size, return',
    '  if p = 0, insertFirst(key), return',
    '  if p = size, insertLast(key), return',
    '  cur = head',
    '  repeat p times, cur = cur.next',
    '  node = new Node(key)',
    '  node.prev = cur.prev, node.next = cur',
    '  cur.prev.next = node, cur.prev = node',
  ],
  deleteFirst: [
    'deleteFirst()',
    '  if head = null, return',
    '  if head = tail',
    '    head = null, tail = null, return',
    '  head = head.next',
    '  head.prev = null',
  ],
  deleteLast: [
    'deleteLast()',
    '  if head = null, return',
    '  if head = tail',
    '    head = null, tail = null, return',
    '  tail = tail.prev',
    '  tail.next = null',
  ],
  delete: [
    'delete(key)',
    '  cur = head',
    '  while cur != null and cur.key != key',
    '    cur = cur.next',
    '  if cur = null, return',
    '  if cur = head, deleteFirst(), return',
    '  if cur = tail, deleteLast(), return',
    '  cur.prev.next = cur.next',
    '  cur.next.prev = cur.prev',
  ],
  search: searchCode,
}

const run = ({ ops }: OpsInput) => runList(ops, { doubly: true }, ['head', 'tail'], l => {
  const { row, at, say, make, link, point, follow, settle, lift, drop } = l

  /** Adds a node at one end. The two ends are mirror images. */
  function insertEnd(key: number, end: 'head' | 'tail', [create, only, own, old, move]: number[]) {
    const front = end === 'head'
    const node = make(key, front ? 0 : row.length)
    say(create, `Make a new node that holds ${key}.`, { move: node })
    const near = at[end]
    // The side of the new node that faces out of the list ends in null.
    node[front ? 'prev' : 'next'] = null
    if (!near) {
      node[front ? 'next' : 'prev'] = null
      point('head', node)
      point('tail', node)
      settle()
      return say(only, `The list is empty, so head and tail both point at ${key}.`, { done: node })
    }
    link(node, front ? 'next' : 'prev', near)
    say(own, `${end} already points at the ${front ? 'first' : 'last'} node, ${near.key}. Set the ${front ? 'next' : 'previous'} link of ${key} to it.`, { look: near, move: node })
    link(near, front ? 'prev' : 'next', node)
    say(old, `Set the ${front ? 'previous' : 'next'} link of ${near.key} to ${key}.`, { look: near, move: node })
    point(end, node)
    settle()
    say(move, `Point ${end} at ${key}. No walking was needed.`, { done: node })
  }
  function gone(node: Node, line: number) {
    drop(node)
    say(line, `Nothing points at ${node.key} any more, so its memory is freed.`)
  }
  function deleteEnd(end: 'head' | 'tail', [empty, only, move, cut]: number[]) {
    const front = end === 'head'
    const node = at[end]
    if (!node) return say(empty, underflow)
    lift(node)
    if (at.head === at.tail) {
      point('head', null)
      point('tail', null)
      say(only, `${node.key} is the only node, so head and tail both become null.`, { move: node })
      return gone(node, only)
    }
    const near = follow(node, front ? 'next' : 'prev')!
    point(end, near)
    say(move, `Point ${end} at ${near.key}, the ${front ? 'second' : 'second last'} node. ${front ? '' : 'The previous link of the last node leads straight to it.'}`.trim(), { move: node, look: near })
    link(near, front ? 'prev' : 'next', null)
    say(cut, `Set the ${front ? 'previous' : 'next'} link of ${near.key} to null.`, { move: node, look: near })
    gone(node, cut)
  }

  return {
    first(key) {
      say(0, `Insert ${key} at the front.`)
      insertEnd(key, 'head', [1, 3, 4, 5, 6])
    },
    last(key) {
      say(0, `Insert ${key} at the end.`)
      insertEnd(key, 'tail', [1, 3, 4, 5, 6])
    },
    at(key, p) {
      say(0, `Insert ${key} at position ${p}. Positions start at 0.`)
      if (p > row.length) return say(1, tooFar(row.length, p))
      if (!p || p === row.length) return insertEnd(key, p ? 'tail' : 'head', Array(5).fill(p ? 3 : 2))
      let cur = at.head!
      at.cur = cur
      say(4, `Start at the first node, ${cur.key}.`, { look: cur })
      for (let i = 1; i <= p; i++) {
        at.cur = cur = follow(cur)!
        say(5, `Follow the next link to ${cur.key}, at position ${i}.`, { look: cur })
      }
      const before = cur.prev!
      const node = make(key, p)
      say(6, `Make a new node that holds ${key}. It goes between ${before.key} and ${cur.key}.`, { look: cur, move: node })
      link(node, 'prev', before)
      link(node, 'next', cur)
      say(7, `Set both links of ${key} first: back to ${before.key} and on to ${cur.key}.`, { look: cur, move: node })
      link(before, 'next', node)
      link(cur, 'prev', node)
      settle()
      say(8, `Now ${before.key} and ${cur.key} both point at ${key}. Four links changed.`, { done: node })
    },
    deleteFirst() {
      say(0, 'Delete the first node.')
      deleteEnd('head', [1, 3, 4, 5])
    },
    deleteLast() {
      say(0, 'Delete the last node.')
      deleteEnd('tail', [1, 3, 4, 5])
    },
    delete(key) {
      let cur: Node | null = at.head!
      say(0, `Delete the first node that holds ${key}.`)
      if (!cur) return say(4, underflow)
      at.cur = cur
      say(1, `Start at the first node, ${cur.key}.`, { look: cur })
      while (cur && cur.key !== key) {
        const was: Node = cur
        at.cur = cur = follow(cur)
        say(3, cur ? `${was.key} is not ${key}. Move on to ${cur.key}.` : `${was.key} is not ${key}, and it is the last node.`, { look: cur })
      }
      if (!cur) return say(4, `${key} is not in the list, so nothing changes.`)
      say(2, `Found ${key}. Its own links lead to both neighbours, so there is no need to remember the node before it.`, { move: cur })
      if (cur === at.head) return deleteEnd('head', [5, 5, 5, 5])
      if (cur === at.tail) return deleteEnd('tail', [6, 6, 6, 6])
      const [before, after] = [cur.prev!, cur.next!]
      lift(cur)
      link(before, 'next', after)
      say(7, `Point ${before.key} forward to ${after.key}, past ${key}.`, { move: cur })
      link(after, 'prev', before)
      say(8, `Point ${after.key} back to ${before.key}, past ${key}.`, { move: cur })
      gone(cur, 8)
    },
    search: key => search(l, key),
  }
})

const topic: Topic<OpsInput, Chain> = {
  slug: 'doubly-linked-list',
  title: 'Doubly linked list',
  input: listInput,
  ops: listOps,
  start: listStart,
  legend: listLegend,
  pseudo: codeFor(code),
  run,
  draw: drawList,
}
export default topic
