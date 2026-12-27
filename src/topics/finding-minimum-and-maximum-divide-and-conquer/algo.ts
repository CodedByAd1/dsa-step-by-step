import type { Box, Shape, Tone, Topic } from '../../engine/types.ts'
import { type BarsState, drawBars, plan } from '../../engine/bars.ts'
import { clamp, plural } from '../../engine/record.ts'
import { between, type Item, sorter, START } from '../../engine/sorter.ts'

/** One call of the method, drawn as a box under its part of the list. */
interface Call { lo: number; hi: number; depth: number; text: string; tone: Tone }
interface PartsState extends BarsState { calls: Call[] }

function run(values: number[]) {
  const calls: Call[] = []
  const k = sorter(values, 1, ['Comparisons'], () => ({ calls: calls.map(c => ({ ...c })) }))
  const { a, s } = k

  function solve(lo: number, hi: number, depth: number): [Item, Item] {
    const call: Call = { lo, hi, depth, text: '', tone: 'look' }
    calls.push(call)
    s.part = between(lo, hi)
    const answer = (min: Item, max: Item): [Item, Item] => {
      call.text = `${min.v}, ${max.v}`
      call.tone = depth ? 'idle' : 'done'
      return [min, max]
    }
    if (lo === hi) {
      const out = answer(a[lo], a[lo])
      k.step(1, `Only ${a[lo].v} is in this part, so it is the smallest and the largest at once.`, { look: [a[lo]] })
      return out
    }
    if (hi === lo + 1) {
      const [x, y] = [a[lo], a[hi]]
      const out = x.v <= y.v ? answer(x, y) : answer(y, x)
      k.compare(2, `Two numbers are left, so one comparison is enough: ${out[0].v} is the smaller and ${out[1].v} is the larger.${x.v === y.v ? ' They are equal.' : ''}`, x, y)
      return out
    }
    const mid = Math.floor((lo + hi) / 2)
    k.step(3, `This part has ${hi - lo + 1} numbers. Cut it into a left half of ${mid - lo + 1} and a right half of ${hi - mid}.`)
    const [min1, max1] = solve(lo, mid, depth + 1)
    const [min2, max2] = solve(mid + 1, hi, depth + 1)
    s.part = between(lo, hi)
    call.tone = 'look'
    const min = min2.v < min1.v ? min2 : min1
    const max = max2.v > max1.v ? max2 : max1
    k.compare(6, `Compare the smallest of both halves, ${min1.v} and ${min2.v}. Keep ${min.v}.`, min1, min2)
    const out = answer(min, max)
    k.compare(7, `Compare the largest of both halves, ${max1.v} and ${max2.v}. Keep ${max.v}. So this part has ${min.v}, ${max.v}.`, max1, max2)
    return out
  }

  k.step(0, `Find the smallest and the largest of ${plural(a.length, 'number')}. Cut the list in halves until each part is tiny.`)
  const [min, max] = solve(0, a.length - 1, 0)
  s.part = () => false
  s.done.add(min).add(max)
  k.step(8, `The smallest number is ${min.v} and the largest is ${max.v}. It took ${plural(k.counts.Comparisons, 'comparison')}. Looking for them one after the other takes ${2 * (a.length - 1)}.`)
  return k.frames
}

function draw(s: PartsState, box: Box) {
  const n = s.bars.length
  const levels = Math.ceil(Math.log2(n)) + 1
  const row = Math.min(26, (box.h * 0.52) / levels)
  const foot = row * levels + 8
  const out: Shape[] = drawBars(s, box, foot)
  const { pitch, x, base } = plan(n, box, 1, foot, 0)
  for (const c of s.calls) {
    const w = (c.hi - c.lo + 1) * pitch - 4
    out.push({
      id: `call:${c.lo}:${c.hi}`, kind: 'box', x: (x(c.lo) + x(c.hi)) / 2, y: base(0) + 8 + (c.depth + 0.5) * row, w, h: row - 3, r: 4,
      tone: c.text ? c.tone : 'line', hollow: !c.text, width: 1.5, text: c.text, size: clamp(Math.min(row * 0.62, w / (Math.max(4, c.text.length) * 0.56)), 7, 15),
    })
  }
  return out
}

const topic: Topic<number[], PartsState> = {
  slug: 'finding-minimum-and-maximum-divide-and-conquer',
  title: 'Minimum and maximum: divide and conquer',
  input: { kind: 'numbers', min: 2, max: 32, phoneMax: 16 },
  start: START,
  legend: [['look', 'Being compared'], ['idle', 'Smallest, largest of a part'], ['done', 'Answer']],
  pseudo: [
    'minMax(a, low, high)',
    '  if low = high, return a[low], a[low]',
    '  if there are two, compare them and return',
    '  mid = (low + high) / 2, rounded down',
    '  min1, max1 = minMax(a, low, mid)',
    '  min2, max2 = minMax(a, mid + 1, high)',
    '  min = the smaller of min1 and min2',
    '  max = the larger of max1 and max2',
    '  return min, max',
  ],
  tall: true,
  run,
  draw,
}
export default topic
