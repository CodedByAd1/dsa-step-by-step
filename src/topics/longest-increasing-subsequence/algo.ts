import type { Box, Shape, Tone, Topic } from '../../engine/types.ts'
import { type BarsState, drawBars, plan } from '../../engine/bars.ts'
import { plural, recorder } from '../../engine/record.ts'

interface State extends BarsState { long: { v: number | null; tone: Tone }[] }
const FOOT = 48

function run(a: number[]) {
  const long: (number | null)[] = a.map(() => null)
  const before = a.map(() => -1)
  let tones: Record<number, Tone> = {}
  let now = -1
  const kept = new Set<number>()
  let over = false
  const { step, counts, frames } = recorder(['Comparisons'], (): State => {
    const tone = (i: number): Tone => tones[i] ?? (kept.has(i) ? 'done' : over || (now >= 0 && i > now) ? 'dim' : 'idle')
    return { lanes: 1, marks: [], spans: [], bars: a.map((v, id) => ({ id, v, slot: id, lane: 0, tone: tone(id) })), long: long.map((v, i) => ({ v, tone: tone(i) })) }
  })
  step(0, 'Pick numbers from left to right so that each one is larger than the one before. You may skip numbers. How many can you pick?')
  a.forEach((v, i) => {
    now = i
    const smaller = a.flatMap((w, j) => (j < i && w < v ? [j] : []))
    counts.Comparisons += i
    const best = smaller.length ? smaller.reduce((p, q) => (long[q]! > long[p]! ? q : p)) : -1
    before[i] = best
    long[i] = best < 0 ? 1 : long[best]! + 1
    tones = { ...Object.fromEntries(smaller.map(j => [j, 'focus'])), ...(best >= 0 && { [best]: 'move' }), [i]: 'look' }
    step(best < 0 ? 2 : 5, best < 0 ? `${i ? `No number before ${v} is smaller` : `${v} is the first number`}, so the longest run that ends at ${v} is ${v} alone. Its length is 1.`
      : `${smaller.length === 1 ? `One number before ${v} is smaller` : `${smaller.length} numbers before ${v} are smaller`}. The longest run among them ends at ${a[best]} and has length ${long[best]}. Add ${v}: length ${long[i]}.`)
  })
  const most = Math.max(...(long as number[]))
  let i = long.indexOf(most)
  over = true
  now = -1
  tones = { [i]: 'look' }
  step(6, `The largest length is ${most}. It belongs to the run that ends at ${a[i]}. Go back from there.`)
  const run: number[] = []
  tones = {}
  for (; i >= 0; i = before[i]) {
    kept.add(i)
    run.unshift(a[i])
    if (before[i] >= 0) step(6, `Keep ${a[i]}. It was added after ${a[before[i]]}, so go there.`)
  }
  step(6, `The longest increasing subsequence is ${run.join(', ')}, with ${plural(most, 'number')}.`)
  return frames
}

function draw(s: State, box: Box): Shape[] {
  const n = s.bars.length
  const { pitch, x, base } = plan(n, box, 1, FOOT, 0)
  const y = base(0) + 17
  return [
    ...drawBars(s, box, FOOT),
    ...s.long.map((l, i): Shape => ({ id: `l:${i}`, kind: 'box', x: x(i), y, w: pitch * 0.8, h: 21, r: 4, tone: l.v ? l.tone : 'line', hollow: !l.v, width: 1, text: l.v ? String(l.v) : '', size: Math.min(14, pitch * 0.55) })),
    { id: 'long', kind: 'text', x: box.w / 2, y: y + 21, tone: 'soft', text: 'longest run that ends at this number', size: 12.5 },
  ]
}

const topic: Topic<number[], State> = {
  slug: 'longest-increasing-subsequence',
  title: 'Longest increasing subsequence',
  input: { kind: 'numbers', min: 2, max: 24, phoneMax: 14 },
  start: [10, 22, 9, 33, 21, 50, 41, 60, 80, 55],
  legend: [['look', 'Its turn now'], ['focus', 'Smaller, and before it'], ['move', 'Best one to follow'], ['done', 'In the answer']],
  pseudo: [
    'longestIncreasing(a)',
    '  for i = 0 to n - 1',
    '    length[i] = 1',
    '    for each j before i',
    '      if a[j] < a[i]',
    '        raise length[i] to length[j] + 1',
    '  go back from the largest length',
  ],
  run,
  draw,
}
export default topic
