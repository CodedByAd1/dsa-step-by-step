import type { Topic } from '../../engine/types.ts'
import { drawChain, type Cell, type Chain, type Link } from '../../engine/links.ts'
import { recorder } from '../../engine/record.ts'

function run(values: number[]) {
  const n = values.length
  let turned = 0
  let marks: Record<number, Cell['tone']> = {}
  let at: Record<string, number> = { head: 0 }
  let hot = -1
  // Place 0 is the null that prev starts at, and the last place is the null at the end of the list.
  const key = (i: number) => (i < 0 || i >= n ? 'null' : String(values[i]))
  const rec = recorder(['Links changed'], (): Chain => {
    const name = (i: number) => Object.keys(at).filter(k => at[k] === i).join(', ') || undefined
    const cells: Cell[] = [
      { id: 'left', slot: 0, text: 'null', none: true, tone: 'soft', name: name(-1) },
      ...values.map((v, i): Cell => ({ id: String(i), slot: i + 1, text: String(v), tone: marks[i] ?? (i < turned ? 'done' : 'idle'), flip: i < turned, name: name(i) })),
      { id: 'right', slot: n + 1, text: 'null', none: true, tone: 'soft', name: name(n) },
    ]
    const id = (i: number) => (i < 0 ? 'left' : i >= n ? 'right' : String(i))
    const links = values.map((_, i): Link => ({ from: id(i), to: id(i < turned ? i - 1 : i + 1), tone: i === hot ? 'move' : 'soft' }))
    return { cells, links, room: [n + 2], parts: 1 }
  })

  rec.step(0, `Here is a list of ${n === 1 ? 'one node' : `${n} nodes`}. We turn each arrow round, one at a time, without moving any node.`)
  at = { prev: -1, cur: 0 }
  marks = { 0: 'look' }
  rec.step(1, `cur starts at the first node, ${key(0)}. prev starts at null, because nothing comes before it.`)
  for (let i = 0; i < n; i++) {
    at = { prev: i - 1, cur: i, next: i + 1 }
    marks = { [i]: 'look', [i + 1]: 'focus' }
    rec.step(3, i + 1 < n ? `Remember the next node, ${key(i + 1)}. Without this, turning the arrow would lose the rest of the list.` : 'The next node is null, so this is the last arrow to turn.')
    turned = i + 1
    hot = i
    marks = { [i]: 'move', [i + 1]: 'focus' }
    rec.counts['Links changed']++
    rec.step(4, `Turn the arrow of ${key(i)} round. It points at ${key(i - 1)} now.`)
    hot = -1
    at = { prev: i, cur: i + 1 }
    marks = { [i + 1]: 'look' }
    rec.step(6, `Move both on: prev to ${key(i)}, and cur to ${key(i + 1)}.`)
  }
  at = { head: n - 1 }
  marks = {}
  rec.step(7, `cur is null, so every arrow is turned. The new head is ${key(n - 1)}, and the list now reads ${values.slice().reverse().join(', ')}.`)
  return rec.frames
}

const topic: Topic<number[], Chain> = {
  slug: 'reversing-a-linked-list',
  title: 'Reversing a linked list',
  input: { kind: 'numbers', min: 1, max: 12, phoneMax: 8, plain: true },
  start: [42, 17, 68, 25, 91, 8],
  legend: [['look', 'cur'], ['focus', 'next'], ['move', 'Arrow just turned'], ['done', 'Already turned']],
  pseudo: [
    'reverse(head)',
    '  prev = null, cur = head',
    '  while cur != null',
    '    next = cur.next',
    '    cur.next = prev',
    '    prev = cur',
    '    cur = next',
    '  return prev',
  ],
  run,
  draw: (s, box) => drawChain(s, { x: 0, y: 0, ...box }),
}
export default topic
