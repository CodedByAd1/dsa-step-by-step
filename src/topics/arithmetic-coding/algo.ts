import type { Box, Shape, Tone, Topic } from '../../engine/types.ts'
import { type Letters, lettersText } from '../../engine/tape.ts'
import { names } from '../../engine/network.ts'
import { plural, recorder } from '../../engine/record.ts'

interface Level { low: number; high: number; parts: { text: string; from: number; to: number; tone: Tone }[] }
interface State { levels: Level[]; planned: number }

/** Enough digits to tell the two ends apart. */
const digits = (v: number, gap: number) => String(Number(v.toFixed(Math.min(9, Math.max(2, Math.ceil(-Math.log10(gap)) + 1)))))
/** The number between low and high with the fewest digits. */
export function shortest(low: number, high: number) {
  for (let d = 1; ; d++) {
    const v = Math.ceil(low * 10 ** d - 1e-7) / 10 ** d
    if (v < high - 1e-12) return v.toFixed(d)
  }
}

function run({ text }: Letters) {
  const letters = [...new Set(text)].sort()
  const n = text.length
  let sum = 0
  const share = letters.map(c => {
    const count = [...text].filter(x => x === c).length
    sum += count
    return { text: c, count, from: (sum - count) / n, to: sum / n }
  })
  const levels: Level[] = []
  const open = (low: number, high: number) => levels.push({ low, high, parts: share.map(({ text, from, to }) => ({ text, from, to, tone: 'idle' })) })
  const { step, counts, frames } = recorder(['Letters read'], (): State => ({ planned: n, levels: levels.map(l => ({ ...l, parts: l.parts.map(p => ({ ...p })) })) }))
  open(0, 1)
  step(1, `Write a whole word as one number between 0 and 1. Each letter gets a part of the line, as large as its share: ${names(share.map(s => `${s.text} ${s.count} of ${n}`))}.`)
  let [low, high] = [0, 1]
  ;[...text].forEach((c, i) => {
    const s = share.find(p => p.text === c)!
    const width = high - low
    levels[i].parts.forEach(p => { p.tone = p.text === c ? 'look' : 'dim' })
    ;[low, high] = [low + width * s.from, low + width * s.to]
    counts['Letters read']++
    if (i < n - 1) open(low, high)
    step(4, `Letter ${i + 1} is ${c}. Keep only its part, from ${digits(low, high - low)} to ${digits(high, high - low)}.${i < n - 1 ? ' Stretch it, and split it in the same way as before.' : ''}`)
    levels[i].parts.forEach(p => { if (p.text === c) p.tone = 'done' })
  })
  const value = shortest(low, high)
  step(5, `Every number from ${digits(low, high - low)} to just below ${digits(high, high - low)} now stands for ${text}. Send the shortest one, ${value}, and the length ${n}.`)
  step(5, `The reader has the same line. ${value} lies in the part of ${text[0]}, so ${text[0]} comes first. Inside that part it lies in ${text[1]}, and so on, until ${plural(n, 'letter')} are read.`)
  return frames
}

function draw({ levels, planned }: State, box: Box): Shape[] {
  const side = box.w > 500 ? 76 : 12
  const wide = box.w - 2 * side
  const pitch = Math.min(62, (box.h - 6) / planned)
  const h = Math.min(26, pitch * 0.5)
  const top = (box.h - pitch * planned) / 2 + (pitch - h) * 0.6
  const x = (t: number) => side + t * wide
  const out: Shape[] = []
  levels.forEach((l, k) => {
    const y = top + k * pitch + h / 2
    const size = Math.min(12, (pitch - h) * 0.8)
    const next = levels[k + 1]
    const chosen = l.parts.find(p => p.tone === 'look' || p.tone === 'done')
    if (next && chosen) {
      out.push({ id: `z:${k}:a`, kind: 'line', x: x(chosen.from), y: y + h / 2, x2: x(0), y2: y + pitch - h / 2, tone: 'line', width: 1.5 })
      out.push({ id: `z:${k}:b`, kind: 'line', x: x(chosen.to), y: y + h / 2, x2: x(1), y2: y + pitch - h / 2, tone: 'line', width: 1.5 })
    }
    for (const p of l.parts) {
      const w = (p.to - p.from) * wide
      out.push({ id: `p:${k}:${p.text}`, kind: 'box', x: x((p.from + p.to) / 2), y, w: w - 2, h, r: 4, tone: p.tone, text: p.text, size: Math.min(15, h * 0.7) })
    }
    const [a, b] = [digits(l.low, l.high - l.low), digits(l.high, l.high - l.low)]
    if (side > 20) {
      out.push({ id: `l:${k}`, kind: 'text', x: side - 6 - a.length * 3.1, y, tone: 'soft', text: a, size: 12 })
      out.push({ id: `h:${k}`, kind: 'text', x: box.w - side + 6 + b.length * 3.1, y, tone: 'soft', text: b, size: 12 })
    } else {
      out.push({ id: `l:${k}`, kind: 'text', x: side + a.length * size * 0.27, y: y - h / 2 - size * 0.6, tone: 'soft', text: a, size })
      out.push({ id: `h:${k}`, kind: 'text', x: box.w - side - b.length * size * 0.27, y: y - h / 2 - size * 0.6, tone: 'soft', text: b, size })
    }
  })
  return out
}

const topic: Topic<Letters, State> = {
  slug: 'arithmetic-coding',
  title: 'Arithmetic coding',
  input: { kind: 'text', min: 2, max: 8, phoneMax: 6 },
  text: {
    ...lettersText,
    samples: [['BANANA'], ['AABA'], ['ABBA'], ['PAPAYA'], ['NOON'], ['DADA']],
    read(texts, max) {
      const s = lettersText.read(texts, max)
      return typeof s === 'string' || new Set(s.text).size <= 5 ? s : `Use up to 5 different letters. You have ${new Set(s.text).size}.`
    },
  },
  start: { text: 'BANANA' },
  legend: [['look', 'Part of this letter'], ['done', 'Chosen before'], ['dim', 'Ruled out']],
  pseudo: [
    'encode(text)',
    '  give each letter a part of 0 to 1',
    '  low = 0, high = 1',
    '  for each letter c of the text',
    '    low, high = the part of c between them',
    '  return any number from low to below high',
  ],
  tall: true,
  run,
  draw,
}
export default topic
