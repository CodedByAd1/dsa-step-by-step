import type { Topic } from '../../engine/types.ts'
import { parseNumbers } from '../../engine/parse.ts'
import { numbers, pickInt } from '../../engine/random.ts'
import { among, drawRanges, places, type Ranges } from '../../engine/ranges.ts'
import { plural, recorder } from '../../engine/record.ts'
import type { SpanNode } from '../../engine/spantree.ts'

/** Adds a number to a whole range, and then asks for the sum of another one. Places count from 1. */
export interface Lazy { list: number[]; add: [from: number, to: number, more: number]; ask: [from: number, to: number] }
interface Node extends SpanNode { sum: number; wait: number }

function run({ list, add: [from, to, more], ask: [a, b] }: Lazy) {
  const nodes: Node[] = []
  const find = (lo: number, hi: number) => nodes.find(x => x.lo === lo && x.hi === hi)!
  const plan = (lo: number, hi: number, row: number): Node => {
    const x: Node = { lo, hi, row, sum: 0, wait: 0, text: '', tone: 'idle' }
    nodes.push(x)
    if (lo === hi) x.sum = list[lo - 1]
    else x.sum = plan(lo, Math.floor((lo + hi) / 2), row + 1).sum + plan(Math.floor((lo + hi) / 2) + 1, hi, row + 1).sum
    return x
  }
  plan(1, list.length, 0)
  const rows = Math.max(...nodes.map(x => x.row)) + 1
  let want: Ranges['want'] = [from, to]
  const { step, counts, frames } = recorder(['Nodes visited', 'Handed down'], (): Ranges => ({
    boxes: nodes.map(x => ({ lo: x.lo, hi: x.hi, row: x.row, text: String(x.sum), tone: x.tone, tag: x.wait ? `+${x.wait}` : undefined })), rows, want,
    list: list.map((_, i) => {
      const late = nodes.some(x => x.wait && x.lo <= i + 1 && i + 1 <= x.hi)
      return { id: String(i), text: String(find(i + 1, i + 1).sum), tone: late ? 'dim' : 'idle' }
    }),
  }))
  const calm = () => nodes.forEach(x => { x.tone = 'idle' })
  const halves = (x: Node) => { const mid = Math.floor((x.lo + x.hi) / 2); return [find(x.lo, mid), find(mid + 1, x.hi)] }
  const give = (x: Node, more: number) => {
    x.sum += more * (x.hi - x.lo + 1)
    if (x.lo < x.hi) x.wait += more
  }
  const push = (x: Node) => {
    if (!x.wait) return
    const owed = x.wait
    const kids = halves(x)
    kids.forEach(k => { give(k, owed); k.tone = 'move' })
    x.wait = 0
    x.tone = 'look'
    counts['Handed down']++
    step(8, `${places(x.lo, x.hi)} still owe +${owed} to their halves, and now we need them. Hand it down, and no further than one level.`)
    kids.forEach(k => { k.tone = 'idle' })
  }
  step(0, `Add ${more} to each of places ${from} to ${to}. The tree of sums is already built. We do not want to touch every single number.`)
  const add = (x: Node) => {
    if (x.hi < from || to < x.lo) return
    counts['Nodes visited']++
    if (from <= x.lo && x.hi <= to) {
      const size = x.hi - x.lo + 1
      const old = x.sum
      give(x, more)
      x.tone = 'done'
      step(2, `${places(x.lo, x.hi)}: completely inside. ${size > 1 ? `${size} numbers grow by ${more}, so the sum is ${old} + ${size} × ${more} = ${x.sum}. Pin a note +${more} to the node, and stop here.` : `${old} + ${more} = ${x.sum}.`}`)
      return
    }
    x.tone = 'look'
    step(3, `${places(x.lo, x.hi)}: only partly inside, so go on to the halves.`)
    push(x)
    halves(x).forEach(add)
    const [l, r] = halves(x)
    x.sum = l.sum + r.sum
    x.tone = 'move'
    step(5, `Back at places ${x.lo} to ${x.hi}: the new sum is ${l.sum} + ${r.sum} = ${x.sum}.`)
    x.tone = 'focus'
  }
  add(nodes[0])
  calm()
  const waiting = nodes.filter(x => x.wait).length
  want = [a, b]
  step(9, `Now ask for the sum of ${among(a, b)}. ${waiting ? `${plural(waiting, 'note').replace(/^1 note/, 'One note')} still wait${waiting > 1 ? '' : 's'}, so the pale numbers below are not up to date.` : 'No note is waiting.'}`)
  let total = 0
  const ask = (x: Node) => {
    if (x.hi < a || b < x.lo) return
    counts['Nodes visited']++
    if (a <= x.lo && x.hi <= b) {
      total += x.sum
      x.tone = 'done'
      step(11, `${places(x.lo, x.hi)}: completely inside, and its sum is up to date. Take ${x.sum}. That makes ${total}.`)
      return
    }
    x.tone = 'look'
    step(12, `${places(x.lo, x.hi)}: only partly inside. ${x.wait ? 'But there is a note on this node.' : 'Ask the halves that touch the range.'}`)
    push(x)
    x.tone = 'focus'
    halves(x).forEach(ask)
  }
  ask(nodes[0])
  const left = nodes.filter(x => x.wait).length
  step(13, `The sum of ${among(a, b)} is ${total}. ${left ? `${left > 1 ? `${left} notes are` : 'One note is'} still waiting. Perhaps nobody will ever ask for ${left > 1 ? 'them' : 'it'}, and then that work is saved.` : 'No note is left.'}`)
  return frames
}

const topic: Topic<Lazy, Ranges> = {
  slug: 'segment-tree-range-update-with-lazy-propagation',
  title: 'Lazy segment tree',
  input: { kind: 'text', min: 2, max: 16, phoneMax: 10 },
  text: {
    fields: ['Your numbers', 'Add: from to number', 'Then sum: from to'],
    samples: [['5 8 6 3 2 7 2 6', '1 6 3', '3 3'], ['5 8 6 3 2 7 2 6', '1 8 5', '2 5'], ['4 4 4 4 4 4', '2 5 10', '1 6'], ['12 40 7 31 25 18 9 60 33 4', '3 10 2', '6 6'], ['1 2 3 4 5 6 7 8 9 8 7 6 5 4 3 2', '1 12 4', '6 10']],
    read([text, add, ask], max) {
      const list = parseNumbers(text, 2, max)
      if (typeof list === 'string') return list
      const n = list.length
      const [p, q] = [add, ask].map(t => (/^[\d\s,]+$/.test(t) ? t.trim().split(/[\s,]+/).map(Number) : []))
      const range = (r: number[]) => r[0] >= 1 && r[0] <= r[1] && r[1] <= n
      if (p.length !== 3 || !range(p) || p[2] < 1 || p[2] > 99) return `Write the range and the number to add like this: 1 ${Math.min(n, 6)} 3. That adds 3 to places 1 to ${Math.min(n, 6)}.`
      if (q.length !== 2 || !range(q)) return `Write the range to add up like this: 1 ${n}. Places go from 1 to ${n}.`
      return { list, add: [p[0], p[1], p[2]], ask: [q[0], q[1]] }
    },
    show: ({ list, add, ask }) => [list.join(' '), add.join(' '), ask.join(' ')],
    make(n) {
      const pair = (): [number, number] => { const a = pickInt(1, n - 1); return [a, pickInt(a + 1, n)] }
      return { list: numbers(n, 'random'), add: [...pair(), pickInt(1, 9)], ask: pair() }
    },
    size: ({ list }) => list.length,
  },
  start: { list: [5, 8, 6, 3, 2, 7, 2, 6], add: [1, 6, 3], ask: [3, 3] },
  legend: [['look', 'Being read'], ['move', 'Written, or a note'], ['done', 'Used'], ['dim', 'Not up to date']],
  pseudo: [
    'add(node, from, to, more)',
    '  if node is outside, return',
    '  if inside: sum += size * more, pin a note',
    '  else push(node)',
    '    add(both halves, from, to, more)',
    '    sum = left half + right half',
    'push(node)',
    '  // hand the note down one level',
    '  add the note to both halves, remove it',
    'ask(node, from, to)',
    '  if node is outside, return 0',
    '  if node is inside, return its sum',
    '  push(node)',
    '  return ask(left half) + ask(right half)',
  ],
  tall: true,
  run,
  draw: (s, box) => drawRanges(s, box, 'middle'),
}
export default topic
