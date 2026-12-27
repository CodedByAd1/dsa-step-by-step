import type { Box, Shape, Tone, Topic } from '../../engine/types.ts'
import { plural, recorder } from '../../engine/record.ts'
import { type Letters, lettersText } from '../../engine/tape.ts'

interface State { rows: { start: number; text: string; rank: string; pair: string; tone: Tone; lit: number }[]; head: string; pairs: boolean; longest: number }

function run({ text }: Letters) {
  const n = text.length
  let order = [...text].map((_, i) => i)
  let rank: number[] = []
  let pairs: [number, number][] = []
  let [lit, look, over] = [0, 0, false]
  const same = (a: [number, number], b: [number, number]) => a[0] === b[0] && a[1] === b[1]
  const { step, counts, frames } = recorder(['Rounds', 'Different ranks'], (): State => {
    const often = (r: number) => rank.filter(v => v === r).length
    return {
      longest: n, pairs: pairs.length > 0, head: rank.length ? 'rank' : '',
      rows: order.map(start => ({
        start, text: text.slice(start), rank: rank.length ? String(rank[start]) : '', pair: pairs.length ? pairs[start].map(v => (v < 0 ? '−' : v)).join(', ') : '', lit: over ? 0 : lit + look,
        tone: over ? 'done' : !rank.length ? 'idle' : often(rank[start]) > 1 ? 'look' : 'done',
      })),
    }
  })
  step(1, `A suffix is what is left of the text from some place to its end. ${text} has ${n} of them. We want them in the order of a dictionary.`)
  lit = 1
  const first = [...new Set(text)].sort()
  rank = [...text].map(c => first.indexOf(c))
  order.sort((a, b) => rank[a] - rank[b] || a - b)
  counts.Rounds = 1
  counts['Different ranks'] = new Set(rank).size
  step(2, `Sort them by the first letter only. Equal letters get the same rank, so ${plural(new Set(rank).size, 'different rank')} for now. Yellow rows still share a rank.`)
  for (let k = 1; new Set(rank).size < n; k *= 2) {
    lit = k
    look = k
    pairs = order.map((_, i) => [rank[i], i + k < n ? rank[i + k] : -1])
    const tied = order.find((a, i) => i > 0 && rank[order[i - 1]] === rank[a])!
    const other = tied + k
    step(4, `The ${k > 1 ? `first ${k} letters are` : 'first letter is'} sorted. For the ${k > 1 ? `next ${k} letters` : 'second letter'}, look up the rank of the suffix that begins ${plural(k, 'place')} later. For suffix ${tied} that is ${other < n ? `suffix ${other} with rank ${rank[other]}` : 'nothing, written as −'}.`)
    order.sort((a, b) => pairs[a][0] - pairs[b][0] || pairs[a][1] - pairs[b][1] || a - b)
    const fresh = Array(n).fill(0)
    order.forEach((s, i) => { if (i) fresh[s] = fresh[order[i - 1]] + (same(pairs[s], pairs[order[i - 1]]) ? 0 : 1) })
    rank = fresh
    lit = 2 * k
    look = 0
    counts.Rounds++
    counts['Different ranks'] = new Set(rank).size
    step(5, `Sort by these pairs of numbers. Now the first ${2 * k} letters are in order. ${new Set(rank).size < n ? `There are ${new Set(rank).size} different ranks, so some rows are still equal.` : 'Every row has its own rank.'}`)
    pairs = []
  }
  over = true
  step(6, `Done. The suffix array is the list of the starting places: ${order.join(' ')}. Any word can now be found in it by binary search.`)
  return frames
}

function draw(s: State, box: Box): Shape[] {
  const n = s.rows.length
  const h = Math.min(28, (box.h - 26) / n)
  const u = Math.min(28, h * 1.25, (box.w - 132) / s.longest)
  const [number, pair] = [38, 50]
  const left = (box.w - (2 * number + s.longest * u + pair)) / 2
  const y = (i: number) => (box.h - n * h) / 2 + 9 + (i + 0.5) * h
  const size = Math.min(16, h * 0.64)
  const head = y(0) - h / 2 - 9
  const out: Shape[] = [
    { id: 'h:start', kind: 'text', x: left + number * 1.5, y: head, tone: 'soft', text: 'start', size: 12 },
    ...(s.head ? [{ id: 'h:rank', kind: 'text' as const, x: left + number / 2, y: head, tone: 'soft' as const, text: s.head, size: 12 }] : []),
    ...(s.pairs ? [{ id: 'h:pair', kind: 'text' as const, x: left + 2 * number + s.longest * u + pair / 2, y: head, tone: 'soft' as const, text: 'ranks', size: 12 }] : []),
  ]
  s.rows.forEach((r, i) => {
    if (r.rank) out.push({ id: `r:${r.start}`, kind: 'text', x: left + number / 2, y: y(i), tone: 'ink', text: r.rank, size })
    out.push({ id: `s:${r.start}`, kind: 'box', x: left + number * 1.5, y: y(i), w: number - 8, h: h - 2, r: 4, tone: r.tone, text: String(r.start), size })
    ;[...r.text].forEach((c, k) => out.push({ id: `c:${r.start},${k}`, kind: 'box', x: left + 2 * number + (k + 0.5) * u, y: y(i), w: u - 2, h: h - 2, r: 3, tone: k < r.lit ? 'focus' : 'dim', text: c, size: Math.min(size, u * 0.75) }))
    if (r.pair) out.push({ id: `p:${r.start}`, kind: 'text', x: left + 2 * number + s.longest * u + pair / 2, y: y(i), tone: 'ink', text: r.pair, size: Math.min(size, 14) })
  })
  return out
}

const topic: Topic<Letters, State> = {
  slug: 'suffix-array',
  title: 'Suffix array',
  input: { kind: 'text', min: 2, max: 11, phoneMax: 9 },
  text: { ...lettersText, samples: [['BANANA'], ['MISSISSIPPI'], ['ABABAB'], ['AAAAA'], ['RAIPUR'], ['CANCANCAN']] },
  start: { text: 'BANANA' },
  legend: [['focus', 'Letters used so far'], ['look', 'Rank still shared'], ['done', 'Rank of its own']],
  pseudo: [
    'suffixArray(text)',
    '  order = all starting places',
    '  sort them by one letter, give ranks',
    '  k = 1, while two ranks are equal',
    '    pair of i = rank[i], rank[i + k]',
    '    sort by the pairs, give new ranks, k = 2k',
    '  return order',
  ],
  tall: true,
  run,
  draw,
}
export default topic
