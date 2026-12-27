import { among, type Ask, asking, drawRanges, places, type Ranges } from '../../engine/ranges.ts'
import { plural, recorder } from '../../engine/record.ts'
import type { SpanNode } from '../../engine/spantree.ts'
import type { Tone, Topic } from '../../engine/types.ts'

function run({ list, what, a, b }: Ask) {
  const n = list.length
  const now = [...list]
  const size = Math.ceil(Math.sqrt(n))
  const boxes: (SpanNode & { v: number })[] = []
  for (let lo = 1; lo <= n; lo += size) boxes.push({ lo, hi: Math.min(n, lo + size - 1), row: 0, v: 0, text: '', tone: 'idle' })
  const block = (i: number) => boxes[Math.floor((i - 1) / size)]
  const lit = new Map<number, Tone>()
  let want: Ranges['want']
  const { step, counts, frames } = recorder(what === 'Ask' ? ['Values read', 'Sum'] : what === 'Build' ? ['Blocks filled'] : ['Values written'], (): Ranges => ({
    list: now.map((v, i) => ({ id: String(i), text: String(v), tone: lit.get(i + 1) ?? 'idle' })), boxes: boxes.map(x => ({ ...x })), rows: 1, want,
  }))
  const write = (x: SpanNode & { v: number }, v: number) => { x.v = v; x.text = String(v) }
  const values = (x: SpanNode) => now.slice(x.lo - 1, x.hi)
  if (what === 'Build') {
    step(0, `Cut the ${n} numbers into blocks of ${size}, because the square root of ${n} is ${Number.isInteger(Math.sqrt(n)) ? size : `about ${Math.sqrt(n).toFixed(1)}`}. Each block gets its own sum.`)
    for (const x of boxes) {
      boxes.forEach(y => { y.tone = 'idle' })
      lit.clear()
      for (let i = x.lo; i <= x.hi; i++) lit.set(i, 'look')
      write(x, values(x).reduce((p, q) => p + q, 0))
      x.tone = 'move'
      counts['Blocks filled']++
      step(2, `${places(x.lo, x.hi)}: ${x.hi > x.lo ? `${values(x).join(' + ')} = ${x.v}` : `only ${x.v}`}. Write it above the block.`)
    }
    lit.clear()
    boxes.forEach(x => { x.tone = 'idle' })
    step(2, `Ready: ${plural(boxes.length, 'block')} with ${boxes.length === 1 ? 'its' : 'their'} sums. A long range can now be added up block by block.`)
    return frames
  }
  boxes.forEach(x => write(x, values(x).reduce((p, q) => p + q, 0)))
  if (what === 'Change') {
    const more = b - now[a - 1]
    step(0, `Place ${a} changes from ${now[a - 1]} to ${b}. That is ${more < 0 ? `${-more} less` : `${more} more`}.`)
    now[a - 1] = b
    lit.set(a, 'move')
    counts['Values written']++
    step(1, `Write ${b} into place ${a}.`)
    const x = block(a)
    write(x, x.v + more)
    x.tone = 'move'
    counts['Values written']++
    step(2, `The sum of its block goes ${more < 0 ? 'down' : 'up'} by ${Math.abs(more)}, to ${x.v}. All other blocks stay as they are, so 2 values were written.`)
    return frames
  }
  want = [a, b]
  step(0, `Find the sum of ${among(a, b)}. Whole blocks can be taken at once, and only the ends have to be read one by one.`)
  for (let i = a; i <= b;) {
    const x = block(i)
    counts['Values read']++
    if (i === x.lo && x.hi <= b) {
      x.tone = 'done'
      counts.Sum += x.v
      step(4, `${places(x.lo, x.hi)} are a whole block${x.hi === x.lo ? ' of one' : ''}. Add its sum, ${x.v}. That makes ${counts.Sum}.`.replace(/^(Place \d+) are/, '$1 is'))
      i = x.hi + 1
    } else {
      lit.set(i, 'done')
      counts.Sum += now[i - 1]
      step(6, `Place ${i} belongs to a block that is only partly inside. Add its number alone, ${now[i - 1]}. That makes ${counts.Sum}.`)
      i++
    }
  }
  step(7, `The sum of ${among(a, b)} is ${counts.Sum}. ${plural(counts['Values read'], 'value')} had to be read for ${plural(b - a + 1, 'number')}.`)
  return frames
}

const topic: Topic<Ask, Ranges> = {
  slug: 'square-root-decomposition',
  title: 'Square root blocks',
  ...asking,
  start: { list: [5, 8, 6, 3, 2, 7, 2, 6, 4], what: 'Ask', a: 2, b: 8 },
  legend: [['look', 'Being read'], ['move', 'Being written'], ['done', 'Added']],
  pseudo: ({ what }) => what === 'Build' ? [
    'build(a, n)',
    '  size = square root of n, rounded up',
    '  for each block, add up its numbers',
  ] : what === 'Change' ? [
    'change(place, value)',
    '  a[place] = value',
    '  add the difference to the sum of its block',
  ] : [
    'sum(from, to)',
    '  i = from, sum = 0',
    '  while i <= to',
    '    if a whole block begins at i, inside',
    '      add its sum, i = i + size',
    '    else',
    '      add a[i], i = i + 1',
    '  return sum',
  ],
  run,
  draw: (s, box) => drawRanges(s, box),
}
export default topic
