import type { Box, Shape, Tone, Topic } from '../../engine/types.ts'
import { signed } from '../../engine/boards.ts'
import { plural, recorder } from '../../engine/record.ts'
import { drawSigned, type SignedBars, signedText } from '../../engine/signed.ts'

interface State extends SignedBars { /** The best sum that ends at each place. */ here: number[]; at: number }

function run(a: number[]) {
  const here = [a[0]]
  let [start, at, over] = [0, 0, false]
  let best = { from: 0, to: 0, sum: a[0] }
  const { step, counts, frames } = recorder(['Additions'], (): State => ({
    bars: a.map((v, i): { v: number; tone: Tone } => ({ v, tone: over ? (i >= best.from && i <= best.to ? 'done' : 'dim') : i === at ? 'look' : i >= start && i < at ? 'focus' : i < start ? 'dim' : 'idle' })),
    span: [best.from, best.to], here: [...here], at: over ? -1 : at,
  }))
  step(1, `Find the neighbours in this list with the largest sum. Start with ${signed(a[0])} alone. It is the best run so far, and the green line marks it.`)
  for (let i = 1; i < a.length; i++) {
    const before = here[i - 1]
    at = i
    if (before < 0) {
      start = i
      here.push(a[i])
      step(3, `The run so far adds up to ${signed(before)}. A sum below zero can only pull the next one down. Drop it and start afresh with ${signed(a[i])}.`)
    } else {
      here.push(before + a[i])
      counts.Additions++
      step(4, `The run so far adds up to ${before}, which helps or at least does no harm. Add ${signed(a[i])}: the sum is now ${signed(here[i])}.`)
    }
    if (here[i] > best.sum) {
      const old = best.sum
      best = { from: start, to: i, sum: here[i] }
      step(5, `${signed(here[i])} is more than the best sum so far, ${signed(old)}. Remember this run: places ${start} to ${i}.`.replace(`places ${i} to ${i}`, `only place ${i}`))
    }
  }
  over = true
  step(6, `The best run goes from place ${best.from} to place ${best.to}, and its sum is ${signed(best.sum)}. One walk through ${plural(a.length, 'number')} was enough.`)
  return frames
}

function draw(s: State, box: Box): Shape[] {
  const { shapes, x, pitch, base } = drawSigned(s, box, 52)
  const y = base + 22
  return [
    ...shapes,
    ...s.bars.map((_, i): Shape => ({
      id: `h:${i}`, kind: 'box', x: x(i), y, w: pitch - 3, h: 21, r: 4, width: 1, hollow: i >= s.here.length, tone: i >= s.here.length ? 'line' : i === s.at ? 'look' : 'dim',
      text: i < s.here.length ? signed(s.here[i]) : '', size: Math.min(14, (pitch - 4) / (Math.max(2, ...s.here.map(v => signed(v).length)) * 0.58)),
    })),
    { id: 'h:name', kind: 'text', x: box.w / 2, y: y + 20, tone: 'soft', text: 'best sum of a run that ends here', size: 12.5 },
  ]
}

const topic: Topic<number[], State> = {
  slug: 'maximum-subarray-kadane',
  title: 'Kadane',
  input: { kind: 'text', min: 2, max: 16, phoneMax: 10 },
  text: signedText,
  start: [-2, 1, -3, 4, -1, 2, 1, -5, 4],
  legend: [['look', 'New number'], ['focus', 'Run so far'], ['done', 'Best run'], ['dim', 'Dropped']],
  pseudo: [
    'kadane(a)',
    '  here = a[0], best = a[0]',
    '  for i = 1 to n - 1',
    '    if here < 0, start afresh: here = 0',
    '    here = here + a[i]',
    '    if here > best, best = here',
    '  return best',
  ],
  tall: true,
  run,
  draw,
}
export default topic
