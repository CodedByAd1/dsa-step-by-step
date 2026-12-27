import type { Tone, Topic } from '../../engine/types.ts'
import { drawTape, type Letters, lettersText, type Tape } from '../../engine/tape.ts'
import { plural, recorder } from '../../engine/record.ts'

/** How far back a copy may begin. */
const WINDOW = 15
type Token = [back: number, length: number, next: string]
const show = ([back, length, next]: Token) => `(${back},${length},${next})`

/** The longest copy for the text from place i. One letter must be left over, to end the token. */
function longest(text: string, i: number) {
  let best = { back: 0, length: 0 }
  const tried: { from: number; length: number }[] = []
  for (let from = i - 1; from >= Math.max(0, i - WINDOW); from--) {
    let length = 0
    while (i + length < text.length - 1 && text[from + length] === text[i + length]) length++
    if (length) tried.push({ from, length })
    if (length > best.length) best = { back: i - from, length }
  }
  return { ...best, tried }
}

function run({ text }: Letters) {
  const plan: string[] = []
  for (let i = 0; i < text.length;) {
    const { back, length } = longest(text, i)
    plan.push(show([back, length, text[i + length]]))
    i += length + 1
  }
  const out: string[] = []
  let [at, copy, size, fresh, over] = [0, -1, 0, false, false]
  const tone = (k: number): Tone => {
    if (over) return 'dim'
    if (k >= at && k < at + size) return 'look'
    if (copy >= 0 && k >= copy && k < copy + size) return 'focus'
    return k === at ? 'look' : k < at ? 'dim' : 'idle'
  }
  const { step, counts, frames } = recorder(['Bits written'], (): Tape => ({
    rows: [
      { name: 'text', plan: [...text], cells: [...text].map((c, k) => ({ text: c, tone: tone(k) })) },
      { name: '(steps back, letters to copy, next)', plan, cells: out.map((t, k) => ({ text: t, tone: over ? 'done' : fresh && k === out.length - 1 ? 'move' : 'idle' })) },
    ],
  }))
  step(0, 'Texts repeat themselves. If the next letters were already there, do not write them again. Only say how far to go back and how many to copy.')
  while (at < text.length) {
    const { back, length, tried } = longest(text, at)
    if (!length) {
      size = 0
      copy = -1
      fresh = false
      const why = at === 0 ? 'Nothing comes before it, so there is nothing to copy.' : at === text.length - 1 ? 'It is the last letter, and it ends the final token.' : 'It was not there before.'
      out.push(show([0, 0, text[at]]))
      counts['Bits written'] += 16
      fresh = true
      step(4, `The next letter is ${text[at]}. ${why} Write (0,0,${text[at]}): go back 0, copy 0, then ${text[at]}.`)
      at++
      continue
    }
    fresh = false
    // Only the tries that are better than all before them are shown.
    let most = 0
    for (const t of tried) {
      if (t.length <= most) continue
      const better = most > 0
      most = t.length
      copy = t.from
      size = t.length
      step(3, `${text.slice(at, at + size)} is already there, ${plural(at - copy, 'step')} back. ${better ? 'This is longer than the last find.' : `So ${plural(size, 'letter')} can be copied.`}${copy + size > at ? ' The copy may even run into itself.' : ''}`)
    }
    copy = at - back
    size = length
    const next = text[at + length]
    out.push(show([back, length, next]))
    counts['Bits written'] += 16
    fresh = true
    step(4, `Write ${show([back, length, next])}: go ${back} back, copy ${text.slice(at, at + length)}, then add the letter ${next}. That covers ${length + 1} letters at once.`)
    at += length + 1
    size = 0
    copy = -1
  }
  over = true
  fresh = false
  const [before, after] = [text.length * 8, counts['Bits written']]
  step(6, `One token takes 4 + 4 + 8 = 16 bits, so ${plural(out.length, 'token')} need ${after}. The text needs ${before}. ${after < before ? 'That is shorter.' : 'There is no gain here. Longer texts repeat more.'}`)
  return frames
}

const topic: Topic<Letters, Tape> = {
  slug: 'lz77',
  title: 'LZ77',
  input: { kind: 'text', min: 2, max: 24, phoneMax: 14, pairMax: 14 },
  text: lettersText,
  start: { text: 'BANANABANANA' },
  legend: [['look', 'Being written now'], ['focus', 'The same letters before'], ['move', 'New token'], ['done', 'Result']],
  pseudo: [
    'lz77(text)',
    '  i = 0',
    '  while i < length of the text',
    '    find the longest copy before place i',
    '    write (steps back, length, next letter)',
    '    i = i + length + 1',
    '  return the tokens',
  ],
  run,
  draw: drawTape,
}
export default topic
