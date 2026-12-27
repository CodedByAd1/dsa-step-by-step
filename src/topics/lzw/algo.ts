import type { Topic } from '../../engine/types.ts'
import { drawTape, type Letters, lettersText, type Tape } from '../../engine/tape.ts'
import { plural, recorder } from '../../engine/record.ts'

const codeOf = (c: string) => c.charCodeAt(0) - 64

function run({ text }: Letters) {
  // Run once without pictures, to know how much room the two rows need.
  const book = new Map<string, number>()
  const code = (s: string) => (s.length === 1 ? codeOf(s) : book.get(s))
  const codes: string[] = []
  const words: string[] = []
  let word = text[0]
  for (const c of [...text.slice(1), '']) {
    if (c && code(word + c)) word += c
    else {
      codes.push(String(code(word)))
      if (c) {
        book.set(word + c, 27 + book.size)
        words.push(`${26 + book.size} ${word + c}`)
      }
      word = c
    }
  }
  book.clear()

  let [from, at, sent, over] = [0, 0, false, false]
  const out: string[] = []
  const known: string[] = []
  const { step, counts, frames } = recorder(['Bits written'], (): Tape => ({
    rows: [
      { name: 'text', plan: [...text], cells: [...text].map((c, i) => ({ text: c, tone: over || i < from ? 'dim' : i === at ? 'look' : i < at ? 'focus' : 'idle' })) },
      { name: 'written so far', plan: codes, cells: out.map((t, i) => ({ text: t, tone: over ? 'done' : sent && i === out.length - 1 ? 'move' : 'idle' })) },
      { name: 'dictionary, after 1 A to 26 Z', plan: words, extra: true, cells: known.map((t, i) => ({ text: t, tone: sent && i === known.length - 1 ? 'move' : 'dim' })) },
    ],
  }))
  step(1, `Both sides know a dictionary with a number for each letter: 1 is A, 2 is B, and so on to 26. New words get the numbers from 27. Begin with the word ${text[0]}.`)
  while (from < text.length) {
    const cur = text.slice(from, at + 1)
    const next = text[at + 1]
    sent = false
    if (next && code(cur + next)) {
      at++
      step(4, `${cur + next} is in the dictionary, with the number ${code(cur + next)}. Make the word longer before writing anything.`)
      continue
    }
    out.push(String(code(cur)))
    counts['Bits written'] += 8
    sent = true
    if (next) {
      book.set(cur + next, 27 + book.size)
      known.push(`${26 + book.size} ${cur + next}`)
      from = at = at + 1
      step(6, `${cur + next} is not in the dictionary yet. Write ${out.at(-1)} for ${cur}, and add ${cur + next} as number ${26 + book.size}. Go on with ${next}.`)
    } else {
      from = text.length
      step(7, `The text ends here. Write ${out.at(-1)} for the last word, ${cur}.`)
    }
  }
  over = true
  sent = false
  const [before, after] = [text.length * 8, counts['Bits written']]
  step(8, `${plural(out.length, 'number')} of 8 bits make ${after} bits, against ${before} for the text. The dictionary is not sent: the reader builds the same one from the numbers.`)
  return frames
}

const topic: Topic<Letters, Tape> = {
  slug: 'lzw',
  title: 'LZW',
  input: { kind: 'text', min: 2, max: 24, phoneMax: 14, pairMax: 14 },
  text: lettersText,
  start: { text: 'BANANABANANA' },
  legend: [['look', 'Last letter of the word'], ['focus', 'The word so far'], ['move', 'New'], ['done', 'Result']],
  pseudo: [
    'lzw(text)',
    '  word = first letter',
    '  for each next letter c',
    '    if word + c is in the dictionary',
    '      word = word + c',
    '    else',
    '      write number, add word + c, word = c',
    '  write the number of the last word',
    '  return the numbers',
  ],
  tall: true,
  run,
  draw: drawTape,
}
export default topic
