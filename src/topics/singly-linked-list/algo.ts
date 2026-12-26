import type { OpsInput, Topic } from '../../engine/types.ts'
import type { Chain, Node } from '../../engine/links.ts'
import { codeFor, drawList, listInput, listLegend, listOps, listStart, runList, search, searchCode, tooFar, underflow } from '../../engine/lists.ts'
import { plural } from '../../engine/record.ts'

const code = {
  first: [
    'insertFirst(key)',
    '  node = new Node(key)',
    '  node.next = head',
    '  head = node',
  ],
  last: [
    'insertLast(key)',
    '  node = new Node(key)',
    '  if head = null, head = node, return',
    '  cur = head',
    '  while cur.next != null',
    '    cur = cur.next',
    '  cur.next = node',
  ],
  at: [
    'insertAt(key, p)',
    '  if p > size, return',
    '  if p = 0, insertFirst(key), return',
    '  cur = head',
    '  repeat p - 1 times, cur = cur.next',
    '  node = new Node(key)',
    '  node.next = cur.next',
    '  cur.next = node',
  ],
  deleteFirst: [
    'deleteFirst()',
    '  if head = null, return',
    '  head = head.next',
  ],
  deleteLast: [
    'deleteLast()',
    '  if head = null, return',
    '  if head.next = null, head = null, return',
    '  cur = head',
    '  while cur.next.next != null',
    '    cur = cur.next',
    '  cur.next = null',
  ],
  delete: [
    'delete(key)',
    '  prev = null, cur = head',
    '  while cur != null and cur.key != key',
    '    prev = cur, cur = cur.next',
    '  if cur = null, return',
    '  if prev = null, head = cur.next',
    '  else prev.next = cur.next',
  ],
  search: searchCode,
}

const run = ({ ops }: OpsInput) => runList(ops, {}, ['head'], l => {
  const { row, at, say, make, link, point, follow, settle, lift, drop } = l

  function insertFirst(key: number, [create, join, move]: number[]) {
    const node = make(key, 0)
    say(create, `Make a new node that holds ${key}.`, { move: node })
    const old = at.head!
    link(node, 'next', old)
    say(join, old ? `Point ${key} at ${old.key}, the first node so far.` : `The list is empty, so ${key} points at null.`, { move: node })
    point('head', node)
    settle()
    say(move, `Point head at ${key}. It is first now, and no other node had to change.`, { done: node })
  }
  function remove(node: Node, line: number, note: string) {
    lift(node)
    say(line, note, { move: node })
    drop(node)
    say(line, `Nothing points at ${node.key} any more, so its memory is freed.`)
  }

  return {
    first(key) {
      say(0, `Insert ${key} at the front.`)
      insertFirst(key, [1, 2, 3])
    },
    last(key) {
      say(0, `Insert ${key} at the end.`)
      const node = make(key, row.length)
      node.next = null
      say(1, `Make a new node that holds ${key}. It points at null, because nothing will come after it.`, { move: node })
      let cur = at.head!
      if (!cur) {
        point('head', node)
        settle()
        return say(2, `The list is empty, so point head at ${key}.`, { done: node })
      }
      at.cur = cur
      say(3, `Only head is known, so start at the first node, ${cur.key}.`, { look: cur, move: node })
      while (cur.next) {
        const was = cur
        at.cur = cur = follow(cur)!
        say(5, `${was.key} points at ${cur.key}, so ${was.key} is not the last node. Move on.`, { look: cur, move: node })
      }
      say(4, `${cur.key} points at null, so it is the last node.`, { look: cur, move: node })
      link(cur, 'next', node)
      settle()
      say(6, `Point ${cur.key} at ${key}. Finding the end took ${plural(l.work.followed, 'link')}.`, { done: node })
    },
    at(key, p) {
      say(0, `Insert ${key} at position ${p}. Positions start at 0.`)
      if (p > row.length) return say(1, tooFar(row.length, p))
      if (!p) return insertFirst(key, [2, 2, 2])
      let cur = at.head!
      at.cur = cur
      say(3, `Start at the first node, ${cur.key}. We need the node just before position ${p}.`, { look: cur })
      for (let i = 1; i < p; i++) {
        at.cur = cur = follow(cur)!
        say(4, `Follow the link to ${cur.key}, at position ${i}.`, { look: cur })
      }
      const node = make(key, p)
      say(5, `Make a new node that holds ${key}.`, { look: cur, move: node })
      const next = cur.next!
      link(node, 'next', next)
      say(6, `First point ${key} at ${next ? next.key : 'null'}. Doing this second would lose the rest of the list.`, { look: cur, move: node })
      link(cur, 'next', node)
      settle()
      say(7, `Then point ${cur.key} at ${key}. Two links changed, and no node had to move in memory.`, { done: node })
    },
    deleteFirst() {
      const node = at.head
      say(0, 'Delete the first node.')
      if (!node) return say(1, underflow)
      point('head', node.next!)
      remove(node, 2, node.next ? `Point head at the second node, ${node.next.key}.` : `${node.key} is the only node, so head becomes null.`)
    },
    deleteLast() {
      let cur = at.head!
      say(0, 'Delete the last node.')
      if (!cur) return say(1, underflow)
      if (!cur.next) {
        point('head', null)
        return remove(cur, 2, `${cur.key} is the only node, so head becomes null.`)
      }
      at.cur = cur
      say(3, `Start at the first node, ${cur.key}. We need the node just before the last one.`, { look: cur })
      while (cur.next!.next) {
        at.cur = cur = follow(cur)!
        say(5, `The node after next is not null yet. Move on to ${cur.key}.`, { look: cur })
      }
      const node = cur.next!
      say(4, `${cur.key} is the node just before the last one, ${node.key}.`, { look: cur })
      link(cur, 'next', null)
      remove(node, 6, `Point ${cur.key} at null, so the list ends there.`)
    },
    delete(key) {
      let prev: Node | null = null
      let cur: Node | null = at.head!
      say(0, `Delete the first node that holds ${key}.`)
      if (!cur) return say(4, underflow)
      at.cur = cur
      say(1, `Start at the first node, ${cur.key}.`, { look: cur })
      while (cur && cur.key !== key) {
        at.prev = prev = cur
        at.cur = cur = follow(cur)
        say(3, cur ? `${prev.key} is not ${key}. Remember it as prev, and move on to ${cur.key}.` : `${prev.key} is not ${key}, and it is the last node.`, { look: cur })
      }
      if (!cur) return say(4, `${key} is not in the list, so nothing changes.`)
      say(2, `Found ${key}.`, { move: cur })
      const next = cur.next!
      const to = next ? next.key : 'null'
      if (prev) link(prev, 'next', next)
      else point('head', next)
      remove(cur, prev ? 6 : 5, prev ? `Point ${prev.key} at ${to}, so the list skips ${key}.` : `${key} is the first node, so point head at ${to}.`)
    },
    search: key => search(l, key),
  }
})

const topic: Topic<OpsInput, Chain> = {
  slug: 'singly-linked-list',
  title: 'Singly linked list',
  input: listInput,
  ops: listOps,
  start: listStart,
  legend: listLegend,
  pseudo: codeFor(code),
  run,
  draw: drawList,
}
export default topic
