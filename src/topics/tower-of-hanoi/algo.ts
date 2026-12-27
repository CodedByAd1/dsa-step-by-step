import type { Box, Shape, Topic } from '../../engine/types.ts'
import { drawCalls } from '../../engine/calls.ts'
import type { Item } from '../../engine/cells.ts'
import { drawRows } from '../../engine/network.ts'
import { plural, recorder } from '../../engine/record.ts'

interface State { n: number; pegs: number[][]; /** This many of the smallest discs belong to the current call. */ part: number; moved: number; over: boolean; stack: Item[] }
const PEGS = 'ABC'

function run(n: number) {
  const pegs: number[][] = [Array.from({ length: n }, (_, i) => n - i), [], []]
  const stack: Item[] = []
  let [part, moved, over, made] = [0, 0, false, 0]
  const { step, counts, frames } = recorder(['Moves'], (): State => ({ n, pegs: pegs.map(p => [...p]), part, moved, over, stack: stack.map((c, i) => ({ ...c, tone: i === stack.length - 1 ? 'look' : 'focus' })) }))
  const discs = (k: number) => (k === 1 ? 'disc 1' : k === 2 ? 'discs 1 and 2' : `discs 1 to ${k}`)
  step(0, `Bring ${n === 1 ? 'the disc' : `all ${n} discs`} from peg A to peg C. Move one disc at a time, and never put a larger disc on a smaller one.`)
  const solve = (k: number, from: number, to: number, line: number) => {
    const spare = 3 - from - to
    stack.push({ id: String(made++), text: `${k}: ${PEGS[from]} to ${PEGS[to]}` })
    if (k > 1) {
      part = k
      moved = 0
      step(line, `The task now is ${discs(k)}, from ${PEGS[from]} to ${PEGS[to]}. Disc ${k} lies at the bottom, so ${discs(k - 1)} must go out of the way first, to ${PEGS[spare]}.`)
      solve(k - 1, from, spare, 2)
    }
    pegs[to].push(pegs[from].pop()!)
    counts.Moves++
    part = k
    moved = k
    step(3, `Move disc ${k} from ${PEGS[from]} to ${PEGS[to]}.${k > 1 ? ` Next, ${discs(k - 1)} ${k === 2 ? 'comes' : 'come'} from ${PEGS[spare]} and ${k === 2 ? 'goes' : 'go'} on top of it.` : ''}`)
    if (k > 1) solve(k - 1, spare, to, 4)
    stack.pop()
  }
  solve(n, 0, 2, 0)
  part = moved = 0
  over = true
  step(4, `Finished after ${plural(counts.Moves, 'move')}, and no shorter way exists. One more disc would take ${2 ** (n + 1) - 1}. With 64 discs and one move each second, it takes about 585 billion years.`)
  return frames
}

function draw(s: State, box: Box): Shape[] {
  const beside = box.w > box.h * 1.6
  const w = beside ? box.w - Math.min(190, box.w * 0.26) : box.w
  const rows = [{ name: 'calls, the newest on the right', items: s.stack, room: s.n, chars: 9 }]
  const foot = beside ? 0 : 22 + Math.ceil(s.n / Math.floor((box.w - 16) / 79)) * 27
  const base = box.h - foot - 26
  const pitch = (w - 12) / 3
  const high = Math.min(30, (base - 22) / s.n)
  const x = (p: number) => 6 + (p + 0.5) * pitch
  const out: Shape[] = []
  s.pegs.forEach((discs, p) => {
    out.push(
      { id: `pole:${p}`, kind: 'line', x: x(p), y: base, x2: x(p), y2: base - high * s.n - 12, tone: 'line', width: 6 },
      { id: `foot:${p}`, kind: 'line', x: x(p) - pitch * 0.46, y: base + 2, x2: x(p) + pitch * 0.46, y2: base + 2, tone: 'soft', width: 4 },
      { id: `name:${p}`, kind: 'text', x: x(p), y: base + 15, tone: 'ink', text: PEGS[p], size: 15 },
    )
    discs.forEach((d, i) => out.push({
      id: `disc:${d}`, kind: 'box', x: x(p), y: base - (i + 0.5) * high, w: pitch * (0.3 + (0.6 * d) / s.n), h: high - 3, r: Math.min(8, high / 3),
      tone: s.over ? 'done' : d === s.moved ? 'move' : d <= s.part && !s.moved ? 'look' : 'idle', text: String(d), size: Math.min(15, high * 0.62),
    }))
  })
  // The poles stand behind every disc.
  out.sort((a, b) => Number(a.kind === 'box') - Number(b.kind === 'box'))
  const side = box.w - w
  return [...out, ...(beside ? drawCalls(s.stack, s.n, { x: w, y: 0, w: side, h: box.h }) : drawRows(rows, { x: 0, y: box.h - foot, w: box.w, h: foot + 4 }))]
}

const topic: Topic<number, State> = {
  slug: 'tower-of-hanoi',
  title: 'Tower of Hanoi',
  input: { kind: 'text', min: 1, max: 6, phoneMax: 5 },
  text: {
    fields: ['Discs'],
    samples: [['2'], ['4'], ['5'], ['1'], ['6'], ['3']],
    read([text], max) {
      const n = /^\s*\d{1,2}\s*$/.test(text) ? Number(text) : 0
      return n < 1 || n > max ? `Choose from 1 to ${max} discs. Each extra disc doubles the number of moves.` : n
    },
    show: n => [String(n)],
  },
  start: 3,
  legend: [['look', 'Discs of this call'], ['move', 'Just moved'], ['focus', 'Call that waits'], ['done', 'Finished']],
  pseudo: [
    'hanoi(k, from, to, spare)',
    '  if k = 0, return',
    '  hanoi(k - 1, from, spare, to)',
    '  move disc k from "from" to "to"',
    '  hanoi(k - 1, spare, to, from)',
  ],
  tall: true,
  run,
  draw,
}
export default topic
