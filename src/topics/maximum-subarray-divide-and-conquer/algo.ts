import type { Box, Shape, Tone, Topic } from '../../engine/types.ts'
import { signed } from '../../engine/boards.ts'
import { recorder } from '../../engine/record.ts'
import { drawSigned, type SignedBars, signedText } from '../../engine/signed.ts'
import { drawSpanTree, HEAD, rowFor, type SpanNode } from '../../engine/spantree.ts'

interface State extends SignedBars { parts: SpanNode[] }
interface Run { from: number; to: number; sum: number }

function run(a: number[]) {
  const parts: SpanNode[] = []
  let [lo, hi] = [0, a.length - 1]
  let tones: Record<number, Tone> = {}
  let span: [number, number] | null = null
  const paint = (r: Run, tone: Tone) => { for (let i = r.from; i <= r.to; i++) tones[i] = tone }
  const { step, counts, frames } = recorder(['Additions'], (): State => ({
    bars: a.map((v, i) => ({ v, tone: tones[i] ?? (i >= lo && i <= hi ? 'idle' : 'dim') })), span: span && [...span], parts: parts.map(p => ({ ...p })),
  }))
  step(0, `Find the neighbours in this list with the largest sum. Cut the list in halves. The best run is in the left half, in the right half, or it crosses the cut.`)
  /** The best run that starts at `start` and grows step by step to `end`. */
  const reach = (start: number, end: number): Run => {
    const d = end < start ? -1 : 1
    let sum = 0
    let best = -Infinity
    let far = start
    for (let i = start; i !== end + d; i += d) {
      sum += a[i]
      counts.Additions++
      if (sum > best) [best, far] = [sum, i]
    }
    return { from: Math.min(start, far), to: Math.max(start, far), sum: best }
  }
  const solve = (l: number, h: number, depth: number): Run => {
    const part: SpanNode = { lo: l, hi: h, row: depth, text: '', tone: 'look' }
    parts.push(part)
    ;[lo, hi, tones] = [l, h, {}]
    const answer = (r: Run) => {
      part.text = signed(r.sum)
      part.tone = 'idle'
      return r
    }
    if (l === h) {
      tones = { [l]: 'look' }
      const only = answer({ from: l, to: l, sum: a[l] })
      step(1, `Only ${signed(a[l])} is in this part, so the best sum here is ${signed(a[l])}.`)
      return only
    }
    const mid = Math.floor((l + h) / 2)
    step(2, `This part has ${h - l + 1} numbers. Cut it after place ${mid} and solve both halves first.`)
    const left = solve(l, mid, depth + 1)
    const right = solve(mid + 1, h, depth + 1)
    ;[lo, hi, tones] = [l, h, {}]
    part.tone = 'look'
    const [back, on] = [reach(mid, l), reach(mid + 1, h)]
    const cross: Run = { from: back.from, to: on.to, sum: back.sum + on.sum }
    counts.Additions++
    paint(back, 'look')
    paint(on, 'move')
    step(5, `Now the runs that cross the cut. From the cut to the left, the best sum is ${signed(back.sum)}. To the right it is ${signed(on.sum)}. Together: ${signed(cross.sum)}.`)
    const best = [left, right, cross].reduce((p, q) => (q.sum > p.sum ? q : p))
    tones = {}
    paint(best, 'focus')
    answer(best)
    step(6, `Left half: ${signed(left.sum)}. Right half: ${signed(right.sum)}. Across the cut: ${signed(cross.sum)}. The largest is ${signed(best.sum)}, so that is the answer for this part.`)
    return best
  }
  const best = solve(0, a.length - 1, 0)
  tones = {}
  ;[lo, hi] = [0, -1]
  paint(best, 'done')
  span = [best.from, best.to]
  parts[0].tone = 'done'
  step(6, `The best run goes from place ${best.from} to place ${best.to}, and its sum is ${signed(best.sum)}. It took ${counts.Additions} additions. Kadane’s method needs only ${a.length - 1}.`)
  return frames
}

function draw(s: State, box: Box): Shape[] {
  const levels = Math.ceil(Math.log2(s.bars.length)) + 1
  const row = rowFor(box.h * 0.6, levels)
  const { shapes, x, pitch, base } = drawSigned(s, box, row * levels + HEAD)
  return [...shapes, ...drawSpanTree(s.parts, { x, pitch, top: base, row })]
}

const topic: Topic<number[], State> = {
  slug: 'maximum-subarray-divide-and-conquer',
  title: 'Divide and conquer',
  input: { kind: 'text', min: 2, max: 16, phoneMax: 10 },
  text: signedText,
  start: [-2, 1, -3, 4, -1, 2, 1, -5, 4],
  legend: [['look', 'Left of the cut'], ['move', 'Right of the cut'], ['focus', 'Best of a part'], ['done', 'Answer']],
  pseudo: [
    'best(a, low, high)',
    '  if low = high, return a[low]',
    '  mid = (low + high) / 2, rounded down',
    '  left = best(a, low, mid)',
    '  right = best(a, mid + 1, high)',
    '  cross = best sum over the cut at mid',
    '  return the largest of the three',
  ],
  tall: true,
  run,
  draw,
}
export default topic
