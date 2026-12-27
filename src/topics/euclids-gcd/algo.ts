import type { Box, Shape, Tone, Topic } from '../../engine/types.ts'
import { recorder } from '../../engine/record.ts'

export type Pair = [a: number, b: number]
/** Some squares in a row. They start at x, y and go to the right, or down. */
interface Squares { x: number; y: number; side: number; times: number; down: boolean; tone: Tone }
interface State { w: number; h: number; cuts: Squares[]; rest: { x: number; y: number; w: number; h: number } | null; /** The answer, once it is known. */ tile: number; lines: { text: string; tone: Tone }[] }

function run([p, q]: Pair) {
  const [w, h] = [Math.max(p, q), Math.min(p, q)]
  const cuts: Squares[] = []
  const lines: State['lines'] = []
  let rest: State['rest'] = { x: 0, y: 0, w, h }
  let tile = 0
  const { step, counts, frames } = recorder(['Divisions'], (): State => ({ w, h, cuts: cuts.map(c => ({ ...c })), rest: rest && { ...rest }, tile, lines: lines.map(l => ({ ...l })) }))
  step(0, `Find the largest number that divides both ${p} and ${q}. Think of a floor of ${w} by ${h}. We look for the largest square tile that covers it without cutting.`)
  let [a, b] = [p, q]
  while (b) {
    const [times, r] = [Math.floor(a / b), a % b]
    counts.Divisions++
    for (const c of cuts) c.tone = 'idle'
    for (const l of lines) l.tone = 'dim'
    lines.push({ text: `${a} = ${times} × ${b} + ${r}`, tone: 'look' })
    if (times) {
      const area: { x: number; y: number; w: number; h: number } = rest!
      const down: boolean = area.h > area.w
      cuts.push({ x: area.x, y: area.y, side: b, times, down, tone: 'look' })
      rest = !r ? null : down ? { ...area, y: area.y + times * b, h: r } : { ...area, x: area.x + times * b, w: r }
      step(2, `Divide ${a} by ${b}. ${times === 1 ? 'One square' : `${times} squares`} of side ${b} ${times === 1 ? 'fits' : 'fit'}, and ${r ? `a strip of width ${r} is left` : 'nothing is left'}.`)
    } else step(2, `Divide ${a} by ${b}. It fits 0 times, and ${a} is left. This first round only swaps the two numbers.`)
    if (r) step(3, times ? `Whatever divides ${a} and ${b} also divides the rest, ${r}. So the answer for ${b} and ${r} is the same. Go on with these smaller numbers.` : `Go on with ${b} and ${r}.`)
    ;[a, b] = [b, r]
  }
  tile = a
  for (const c of cuts) c.tone = c.side === a ? 'done' : 'idle'
  step(4, `The rest is 0, so ${a} is the greatest common divisor. ${a === 1 ? `Only 1 divides both, so ${p} and ${q} have no common factor.` : `Tiles of ${a} by ${a} cover the whole floor: ${w / a} along one side and ${h / a} along the other.`} It took ${counts.Divisions} ${counts.Divisions === 1 ? 'division' : 'divisions'}.`)
  return frames
}

function draw(s: State, box: Box): Shape[] {
  const beside = box.w > box.h * 1.6
  const side = beside ? Math.min(230, box.w * 0.34) : box.w
  const row = 22
  const foot = beside ? 0 : Math.min(4 * row + 4, box.h * 0.38)
  const area = { w: (beside ? box.w - side : box.w) - 16, h: box.h - foot - 30 }
  const scale = Math.min(area.w / s.w, area.h / s.h)
  // A floor that is very long and thin would vanish, so it never gets thinner than this.
  const tall = Math.max(3, s.h * scale)
  const [x0, y0] = [8 + (area.w - s.w * scale) / 2, 22 + (area.h - tall) / 2]
  const high = tall / s.h
  const part = (id: string, x: number, y: number, w: number, h: number, tone: Tone, text = ''): Shape => {
    const [pw, ph] = [Math.max(1, w * scale - 1.5), Math.max(1, h * high - 1.5)]
    const size = Math.min(18, ph * 0.6, pw / (Math.max(2, text.length) * 0.6))
    return { id, kind: 'box', x: x0 + (x + w / 2) * scale, y: y0 + (y + h / 2) * high, w: pw, h: ph, r: Math.min(3, pw / 6, ph / 6), tone, text: size >= 8 ? text : '', size }
  }
  const out: Shape[] = [
    { id: 'size', kind: 'text', x: 8 + area.w / 2, y: 10, tone: 'soft', text: `a floor of ${s.w} by ${s.h}`, size: 12.5 },
    { id: 'floor', kind: 'box', x: x0 + (s.w * scale) / 2, y: y0 + tall / 2, w: s.w * scale + 3, h: tall + 3, r: 2, tone: 'line', hollow: true, width: 2 },
  ]
  if (s.tile && (s.w / s.tile) * (s.h / s.tile) <= 240 && s.tile * Math.min(scale, high) >= 5) {
    for (let r = 0; r < s.h / s.tile; r++) for (let c = 0; c < s.w / s.tile; c++) out.push(part(`tile:${r},${c}`, c * s.tile, r * s.tile, s.tile, s.tile, 'done', String(s.tile)))
  } else {
    s.cuts.forEach((c, i) => {
      // Too many tiny squares would only make a grey cloud.
      if (c.side * scale < 4 || c.times > 60) return out.push(part(`cut:${i}`, c.x, c.y, c.down ? c.side : c.side * c.times, c.down ? c.side * c.times : c.side, c.tone))
      for (let k = 0; k < c.times; k++) out.push(part(`cut:${i}:${k}`, c.x + (c.down ? 0 : k * c.side), c.y + (c.down ? k * c.side : 0), c.side, c.side, c.tone, String(c.side)))
    })
    if (s.rest) out.push(part('rest', s.rest.x, s.rest.y, s.rest.w, s.rest.h, 'dim'))
  }
  const room = Math.floor((beside ? box.h - 8 : foot - 4) / row)
  const from = Math.max(0, s.lines.length - room)
  const top = beside ? (box.h - Math.min(room, Math.max(5, s.lines.length)) * row) / 2 : box.h - foot + 2
  s.lines.slice(from).forEach((l, i) => out.push({ id: `line:${from + i}`, kind: 'box', x: box.w - side / 2, y: top + (i + 0.5) * row, w: Math.min(side - 16, 220), h: row - 3, r: 4, tone: l.tone, text: l.text, size: 13 }))
  return out
}

const topic: Topic<Pair, State> = {
  slug: 'euclids-gcd',
  title: 'Euclid’s GCD',
  input: { kind: 'text', min: 1, max: 999, phoneMax: 999 },
  text: {
    fields: ['First number', 'Second number'],
    samples: [['105', '45'], ['18', '48'], ['89', '55'], ['35', '12'], ['60', '15'], ['987', '610']],
    read(texts, max) {
      const pair = texts.map(t => (/^\s*\d{1,3}\s*$/.test(t) ? Number(t) : 0))
      return pair.some(v => v < 1 || v > max) ? `Use two whole numbers from 1 to ${max}.` : (pair as Pair)
    },
    show: pair => pair.map(String),
  },
  start: [48, 18],
  legend: [['look', 'Squares cut now'], ['idle', 'Cut before'], ['dim', 'Left over'], ['done', 'Answer']],
  pseudo: [
    'gcd(a, b)',
    '  while b is not 0',
    '    r = a mod b (the rest of a / b)',
    '    a = b, b = r',
    '  return a',
  ],
  tall: true,
  run,
  draw,
}
export default topic
