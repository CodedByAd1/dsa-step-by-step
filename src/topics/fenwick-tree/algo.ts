import { among, type Ask, asking, drawRanges, type Ranges } from '../../engine/ranges.ts'
import { plural, recorder } from '../../engine/record.ts'
import type { SpanNode } from '../../engine/spantree.ts'
import type { Topic } from '../../engine/types.ts'

const low = (i: number) => i & -i
const bits = (i: number) => i.toString(2)

function run({ list, what, a, b }: Ask) {
  const n = list.length
  const now = [...list]
  const t: number[] = Array(n + 1).fill(0)
  const rows = Math.floor(Math.log2(n)) + 1
  const boxes: SpanNode[] = list.map((_, k) => ({ lo: k + 2 - low(k + 1), hi: k + 1, row: rows - 1 - Math.log2(low(k + 1)), text: '', tone: 'idle' }))
  let want: Ranges['want']
  let lit = 0
  /** In a question, the numbers get the colour of the node that covers them. */
  const under = (place: number) => (want && boxes.find(x => x.tone !== 'idle' && x.lo <= place && place <= x.hi)?.tone) || 'idle'
  const { step, counts, frames } = recorder([what === 'Ask' ? 'Nodes read' : 'Nodes written'], (): Ranges => ({
    list: now.map((v, i) => ({ id: String(i), text: String(v), tone: i + 1 === lit ? 'look' : under(i + 1) })), boxes: boxes.map(x => ({ ...x })), rows, want,
  }))
  const calm = () => boxes.forEach(x => { x.tone = 'idle' })
  const write = (i: number, v: number) => { t[i] = v; boxes[i - 1].text = String(v) }
  const cover = (i: number) => among(i - low(i) + 1, i)
  if (what === 'Build') {
    step(0, `Node t[i] stands above place i. It holds the sum of the last few numbers up to place i. How many follows from i in binary.`)
    for (let i = 1; i <= n; i++) {
      calm()
      lit = i
      const had = t[i]
      write(i, had + now[i - 1])
      boxes[i - 1].tone = 'move'
      counts['Nodes written']++
      const up = i + low(i)
      if (up <= n) {
        t[up] += t[i]
        boxes[up - 1].tone = 'look'
        boxes[up - 1].text = String(t[up])
      }
      step(up <= n ? 4 : 2, `t[${i}] ${had ? `already has ${had}. With ${now[i - 1]} it is ${t[i]}` : `is ${now[i - 1]}`}. ${up <= n ? `It lies under t[${up}], so add ${t[i]} there too.` : 'No larger node lies above it.'}`)
    }
    calm()
    lit = 0
    step(4, `Ready. ${n} nodes for ${n} numbers, so it needs no more room than the list itself.`)
    return frames
  }
  for (let i = 1; i <= n; i++) {
    write(i, t[i] + now[i - 1])
    if (i + low(i) <= n) t[i + low(i)] += t[i]
  }
  if (what === 'Change') {
    const more = b - now[a - 1]
    step(0, `Place ${a} changes from ${now[a - 1]} to ${b}, so ${more < 0 ? `${-more} less` : `${more} more`}. Every node that stands above place ${a} must change by that.`)
    now[a - 1] = b
    lit = a
    for (let i = a; i <= n; i += low(i)) {
      boxes.forEach(x => { if (x.tone === 'move') x.tone = 'done' })
      const old = t[i]
      write(i, old + more)
      boxes[i - 1].tone = 'move'
      counts['Nodes written']++
      const up = i + low(i)
      step(3, `t[${i}] was ${old} and is ${t[i]} now. ${i} is ${bits(i)} in binary. Its last 1 stands for ${low(i)}, so go on at ${i} + ${low(i)} = ${up}${up > n ? ', behind the end' : ''}.`)
    }
    boxes.forEach(x => { if (x.tone === 'move') x.tone = 'done' })
    step(4, `Done. Only ${plural(counts['Nodes written'], 'node')} had to be changed.`)
    return frames
  }
  want = [a, b]
  step(0, `Find the sum of ${among(a, b)}: everything up to place ${b}, minus everything up to place ${a - 1}.`)
  const upTo = (end: number, tone: 'done' | 'red') => {
    let sum = 0
    for (let i = end; i > 0; i -= low(i)) {
      boxes[i - 1].tone = tone
      counts['Nodes read']++
      sum += t[i]
      const next = i - low(i)
      step(3, `Up to place ${end}: t[${i}] = ${t[i]} covers ${cover(i)}, so the sum is ${sum}. ${i} is ${bits(i)} in binary. Without its last 1 it is ${next}${next ? ', so go on there' : '. Stop'}.`)
    }
    return sum
  }
  const high = upTo(b, 'done')
  calm()
  const before = upTo(a - 1, 'red')
  step(5, `The sum of ${among(a, b)} is ${high} − ${before} = ${high - before}. ${counts['Nodes read']} of ${n} nodes were read.`)
  return frames
}

const topic: Topic<Ask, Ranges> = {
  slug: 'fenwick-tree',
  title: 'Fenwick tree',
  ...asking,
  start: { list: [5, 8, 6, 3, 2, 7, 2, 6], what: 'Ask', a: 3, b: 7 },
  legend: [['look', 'Being read'], ['move', 'Being written'], ['done', 'Added'], ['red', 'Taken away']],
  pseudo: ({ what }) => what === 'Build' ? [
    'build(a, n)',
    '  for i = 1 to n',
    '    t[i] = t[i] + a[i]',
    '    up = i + lastOne(i)',
    '    if up <= n, t[up] = t[up] + t[i]',
  ] : what === 'Change' ? [
    'add(place, more)',
    '  i = place',
    '  while i <= n',
    '    t[i] = t[i] + more',
    '    i = i + lastOne(i) // of i in binary',
  ] : [
    'sumUpTo(i)',
    '  sum = 0',
    '  while i > 0',
    '    sum = sum + t[i], i = i - lastOne(i)',
    'sum(from, to)',
    '  return sumUpTo(to) - sumUpTo(from - 1)',
  ],
  run,
  draw: (s, box) => drawRanges(s, box, 'last'),
}
export default topic
