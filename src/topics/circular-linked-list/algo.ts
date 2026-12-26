import type { OpsInput, Topic } from '../../engine/types.ts'
import type { Chain, Node } from '../../engine/links.ts'
import { codeFor, drawList, listInput, listLegend, listOps, listStart, runList, tooFar, underflow } from '../../engine/lists.ts'

const code = {
  first: [
    'insertFirst(key)',
    '  node = new Node(key)',
    '  if tail = null',
    '    node.next = node, tail = node, return',
    '  node.next = tail.next',
    '  tail.next = node',
  ],
  last: [
    'insertLast(key)',
    '  node = new Node(key)',
    '  if tail = null',
    '    node.next = node, tail = node, return',
    '  node.next = tail.next',
    '  tail.next = node',
    '  tail = node',
  ],
  at: [
    'insertAt(key, p)',
    '  if p > size, return',
    '  if p = 0, insertFirst(key), return',
    '  cur = tail.next',
    '  repeat p - 1 times, cur = cur.next',
    '  node = new Node(key)',
    '  node.next = cur.next',
    '  cur.next = node',
    '  if cur = tail, tail = node',
  ],
  deleteFirst: [
    'deleteFirst()',
    '  if tail = null, return',
    '  if tail.next = tail, tail = null, return',
    '  tail.next = tail.next.next',
  ],
  deleteLast: [
    'deleteLast()',
    '  if tail = null, return',
    '  if tail.next = tail, tail = null, return',
    '  cur = tail.next',
    '  while cur.next != tail',
    '    cur = cur.next',
    '  cur.next = tail.next',
    '  tail = cur',
  ],
  delete: [
    'delete(key)',
    '  if tail = null, return',
    '  prev = tail, cur = tail.next',
    '  while cur.key != key',
    '    if cur = tail, return',
    '    prev = cur, cur = cur.next',
    '  if cur = prev, tail = null, return',
    '  prev.next = cur.next',
    '  if cur = tail, tail = prev',
  ],
  search: [
    'search(key)',
    '  if tail = null, return not found',
    '  cur = tail.next, p = 0',
    '  while cur.key != key',
    '    if cur = tail, return not found',
    '    cur = cur.next, p = p + 1',
    '  return p',
  ],
}

const run = ({ ops }: OpsInput) => runList(ops, { circular: true }, ['tail'], l => {
  const { row, at, say, make, link, point, follow, settle, lift, drop } = l

  /** Both ends start the same way, because a new node always goes between the last node and the first. */
  function insertEnd(key: number, last: boolean, [create, only, own, join, move]: number[]) {
    const node = make(key, last ? row.length : 0)
    say(create, `Make a new node that holds ${key}.`, { move: node })
    const tail = at.tail
    if (!tail) {
      link(node, 'next', node)
      point('tail', node)
      settle()
      return say(only, `The list is empty, so ${key} points at itself, and tail points at ${key}.`, { done: node })
    }
    const first = tail.next!
    link(node, 'next', first)
    say(own, `The last node, ${tail.key}, points at the first node, ${first.key}. Point ${key} at ${first.key} too.`, { look: first, move: node })
    link(tail, 'next', node)
    if (!last) {
      settle()
      return say(join, `Point the last node, ${tail.key}, at ${key}. That makes ${key} the first node.`, { done: node })
    }
    say(join, `Point the old last node, ${tail.key}, at ${key}.`, { look: tail, move: node })
    point('tail', node)
    settle()
    say(move, `Point tail at ${key}. It is the last node now, and it points back at ${first.key}.`, { done: node })
  }
  function gone(node: Node, line: number) {
    drop(node)
    say(line, `Nothing points at ${node.key} any more, so its memory is freed.`)
  }
  function clear(node: Node, line: number) {
    lift(node)
    point('tail', null)
    say(line, `${node.key} is the only node, so tail becomes null.`, { move: node })
    gone(node, line)
  }

  return {
    first(key) {
      say(0, `Insert ${key} at the front.`)
      insertEnd(key, false, [1, 3, 4, 5])
    },
    last(key) {
      say(0, `Insert ${key} at the end.`)
      insertEnd(key, true, [1, 3, 4, 5, 6])
    },
    at(key, p) {
      say(0, `Insert ${key} at position ${p}. Positions start at 0.`)
      if (p > row.length) return say(1, tooFar(row.length, p))
      if (!p) return insertEnd(key, false, [2, 2, 2, 2])
      let cur = follow(at.tail!)!
      at.cur = cur
      say(3, `The last node points at the first one, ${cur.key}. Start there.`, { look: cur })
      for (let i = 1; i < p; i++) {
        at.cur = cur = follow(cur)!
        say(4, `Follow the link to ${cur.key}, at position ${i}.`, { look: cur })
      }
      const node = make(key, p)
      say(5, `Make a new node that holds ${key}.`, { look: cur, move: node })
      const next = cur.next!
      link(node, 'next', next)
      say(6, `Point ${key} at ${next.key}, the node after ${cur.key}.`, { look: cur, move: node })
      link(cur, 'next', node)
      settle()
      if (cur !== at.tail) return say(7, `Point ${cur.key} at ${key}. The circle is closed again.`, { done: node })
      say(7, `Point ${cur.key} at ${key}. The circle is closed again.`, { move: node })
      point('tail', node)
      say(8, `${cur.key} was the last node, so point tail at ${key}.`, { done: node })
    },
    deleteFirst() {
      const tail = at.tail
      say(0, 'Delete the first node.')
      if (!tail) return say(1, underflow)
      const node = tail.next!
      if (node === tail) return clear(node, 2)
      lift(node)
      link(tail, 'next', node.next!)
      say(3, `Point the last node, ${tail.key}, at the second node, ${node.next!.key}. It is first now.`, { move: node })
      gone(node, 3)
    },
    deleteLast() {
      const tail = at.tail
      say(0, 'Delete the last node.')
      if (!tail) return say(1, underflow)
      if (tail.next === tail) return clear(tail, 2)
      let cur = follow(tail)!
      at.cur = cur
      say(3, `Start at the first node, ${cur.key}. We need the node just before the last one.`, { look: cur })
      while (cur.next !== tail) {
        at.cur = cur = follow(cur)!
        say(5, `That node does not point at the last one, ${tail.key}. Move on to ${cur.key}.`, { look: cur })
      }
      say(4, `${cur.key} points at the last node, ${tail.key}.`, { look: cur })
      lift(tail)
      link(cur, 'next', tail.next!)
      say(6, `Point ${cur.key} at the first node, ${tail.next!.key}. The circle now skips ${tail.key}.`, { look: cur, move: tail })
      point('tail', cur)
      say(7, `Point tail at ${cur.key}.`, { look: cur, move: tail })
      gone(tail, 7)
    },
    delete(key) {
      const tail = at.tail
      say(0, `Delete the first node that holds ${key}.`)
      if (!tail) return say(1, underflow)
      let prev = tail
      let cur = follow(tail)!
      at.prev = prev
      at.cur = cur
      say(2, `Start at the first node, ${cur.key}. The node before it is the last node, ${prev.key}.`, { look: cur })
      while (cur.key !== key) {
        if (cur === tail) return say(4, `${cur.key} is not ${key}, and we are back at the last node. ${key} is not in the list.`)
        at.prev = prev = cur
        at.cur = cur = follow(cur)!
        say(5, `${prev.key} is not ${key}. Move on to ${cur.key}.`, { look: cur })
      }
      say(3, `Found ${key}.`, { move: cur })
      if (cur === prev) return clear(cur, 6)
      lift(cur)
      link(prev, 'next', cur.next!)
      say(7, `Point ${prev.key} at ${cur.next!.key}, so the circle skips ${key}.`, { move: cur })
      if (cur === tail) {
        point('tail', prev)
        say(8, `${key} was the last node, so point tail at ${prev.key}.`, { move: cur })
      }
      gone(cur, cur === tail ? 8 : 7)
    },
    search(key) {
      const tail = at.tail
      say(0, `Search for ${key}.`)
      if (!tail) return say(1, `The list is empty, so ${key} is not in it.`)
      let cur = follow(tail)!
      at.cur = cur
      say(2, `The last node points at the first one, ${cur.key}. Start there.`, { look: cur })
      for (let p = 0; ; p++) {
        if (cur.key === key) return say(6, `Found ${key} at position ${p}.`, { done: cur })
        if (cur === tail) return say(4, `${cur.key} is not ${key}. This is the last node, so we have been all the way round. ${key} is not in the list.`)
        const was = cur
        at.cur = cur = follow(cur)!
        say(5, `${was.key} is not ${key}. Follow its link to ${cur.key}.`, { look: cur })
      }
    },
  }
})

const topic: Topic<OpsInput, Chain> = {
  slug: 'circular-linked-list',
  title: 'Circular linked list',
  input: listInput,
  ops: listOps,
  start: listStart,
  legend: listLegend,
  pseudo: codeFor(code),
  run,
  draw: drawList,
}
export default topic
