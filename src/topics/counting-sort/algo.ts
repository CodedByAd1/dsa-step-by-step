import type { Box, Shape, Tone, Topic } from '../../engine/types.ts'
import { type BarsState, drawBars } from '../../engine/bars.ts'
import { clamp, plural } from '../../engine/record.ts'
import { sorter } from '../../engine/sorter.ts'

interface CountState extends BarsState { tallies: { v: number; n: number; tone: Tone }[] }

function run(values: number[]) {
  const n = values.length
  const used = [...new Set(values)].sort((x, y) => x - y)
  const count = new Map(used.map(v => [v, 0]))
  let shown = false
  let open: number | undefined
  let before: number | undefined
  const k = sorter(values, 2, ['Comparisons', 'Writes', 'Count updates'], () => ({
    tallies: shown ? used.map(v => ({ v, n: count.get(v)!, tone: (v === open ? 'focus' : v === before ? 'look' : 'sheet') as Tone })) : [],
  }))
  const { a, rows, s, counts } = k
  const low = used[0]
  const high = used.at(-1)!
  s.spans = [{ id: 'list', text: 'list', from: 0, to: n - 1, lane: 0 }]

  k.step(0, `Here are ${n} numbers to sort. Counting sort never compares two of them. It counts how often each value appears.`)
  shown = true
  k.step(1, `The values run from ${low} to ${high}, so make ${plural(high - low + 1, 'count')}, all 0. ${high - low + 1 > used.length ? 'The picture shows only the ones this list uses.' : ''}`.trim())
  for (const b of a) {
    count.set(b.v, count.get(b.v)! + 1)
    counts['Count updates']++
    open = b.v
    const c = count.get(b.v)!
    k.step(3, c === 1 ? `Found ${b.v} for the first time. Its count is now 1.` : `Found ${b.v} again. Its count is now ${c}.`, { look: [b] })
  }
  for (let i = 1; i < used.length; i++) {
    const [p, v] = [used[i - 1], used[i]]
    const own = count.get(v)!
    count.set(v, own + count.get(p)!)
    counts['Count updates'] += v - p
    before = p
    open = v
    k.step(5, `Add the count before it: ${count.get(p)} + ${own} = ${count.get(v)}. So ${plural(count.get(v)!, 'number')} in the list ${count.get(v) === 1 ? 'is' : 'are'} less than or equal to ${v}.`)
  }
  before = undefined
  s.spans = [...s.spans, { id: 'out', text: 'sorted list', from: 0, to: n - 1, lane: 1 }]
  for (let i = n - 1; i >= 0; i--) {
    const b = a[i]
    const c = count.get(b.v)!
    count.set(b.v, c - 1)
    counts['Count updates']++
    counts.Writes++
    rows[0][i] = undefined
    rows[1][c - 1] = b
    s.done.add(b)
    open = b.v
    k.step(8, `The count for ${b.v} is ${c}, so this ${b.v} goes to position ${c}. Then take 1 off the count.`, { move: [b] })
  }
  open = undefined
  return k.finish(`Sorted without comparing any two numbers. It took ${plural(counts.Writes, 'write')} and ${plural(counts['Count updates'], 'count update')}.`)
}

function draw(s: CountState, box: Box) {
  const small = box.h < 220
  const strip = small ? 36 : 48
  const out: Shape[] = drawBars(small ? { ...s, spans: [] } : s, box, small ? 4 : 26, strip)
  const pitch = Math.min(56, (box.w - 16) / Math.max(1, s.tallies.length))
  const h = small ? 18 : 24
  const y = (box.h - strip) / 2 + h / 2 + 2
  const size = clamp(pitch * 0.5, 9, small ? 12 : 15)
  s.tallies.forEach((t, i) => {
    const x = (box.w - pitch * s.tallies.length) / 2 + (i + 0.5) * pitch
    if (t.tone === 'sheet') out.push({ id: `e:${t.v}`, kind: 'box', x, y, w: pitch - 3, h, r: 4, tone: 'line', hollow: true, width: 1.5 })
    out.push({ id: `c:${t.v}`, kind: 'box', x, y, w: pitch - 3, h, r: 4, tone: t.tone, text: String(t.n), size })
    out.push({ id: `cv:${t.v}`, kind: 'text', x, y: y + h / 2 + 8, tone: 'soft', text: String(t.v), size: Math.min(size, 13) })
  })
  return out
}

const topic: Topic<number[], CountState> = {
  slug: 'counting-sort',
  title: 'Counting sort',
  input: { kind: 'numbers', min: 2, max: 40, phoneMax: 20 },
  start: [14, 11, 17, 12, 14, 19, 11, 16, 14, 12, 18, 16],
  legend: [['look', 'Being counted'], ['focus', 'Count in use'], ['move', 'Just placed'], ['done', 'In its final place']],
  pseudo: [
    'countingSort(a)',
    '  count = a 0 for each value, low to high',
    '  for each v in a',
    '    count[v] = count[v] + 1',
    '  for each value after the lowest',
    '    add the count before it to its count',
    '  for each v in a, last to first',
    '    count[v] = count[v] - 1',
    '    out[count[v]] = v',
    '  return out',
  ],
  tall: true,
  run,
  draw,
}
export default topic
