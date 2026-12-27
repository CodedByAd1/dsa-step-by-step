import type { Topic } from '../../engine/types.ts'
import { drawTape, type Letters, lettersText, type Tape } from '../../engine/tape.ts'
import { plural, recorder } from '../../engine/record.ts'

function run({ text }: Letters) {
  const plan = text.match(/(.)\1*/g)!.map(r => `${r.length}${r[0]}`)
  const out: string[] = []
  let [from, at, over] = [0, 0, false]
  const { step, counts, frames } = recorder(['Bits written'], (): Tape => ({
    rows: [
      { name: 'text', plan: [...text], cells: [...text].map((c, i) => ({ text: c, tone: over || i < from ? 'dim' : i === at ? 'look' : i < at ? 'focus' : 'idle' })) },
      { name: 'written so far', plan, cells: out.map((t, i) => ({ text: t, tone: over ? 'done' : i === out.length - 1 && at === from ? 'move' : 'idle' })) },
    ],
  }))
  step(1, `Many texts hold the same letter several times in a row. Such a row is called a run. Begin a run with ${text[0]} and count 1.`)
  for (let i = 1; i <= text.length; i++) {
    const [c, n] = [text[from], i - from]
    if (text[i] === c) {
      at = i
      step(3, `The next letter is ${c} again. The run now has ${n + 1}.`)
      continue
    }
    out.push(`${n}${c}`)
    counts['Bits written'] += 16
    from = at = i
    step(5, `${i < text.length ? `Now comes ${text[i]}, so the run of ${c} is over.` : 'The text ends here.'} Write ${n}${c}: the letter ${c}, ${plural(n, 'time')}.`)
  }
  over = true
  const [before, after] = [text.length * 8, counts['Bits written']]
  step(6, `A count and a letter take 8 bits each, so ${plural(out.length, 'run')} need ${after} bits. The text itself needs ${before}. ${after < before ? 'That is shorter.' : after === before ? 'That is no gain.' : 'It got longer, because the runs are too short.'}`)
  return frames
}

const topic: Topic<Letters, Tape> = {
  slug: 'run-length-encoding',
  title: 'Run-length encoding',
  input: { kind: 'text', min: 2, max: 24, phoneMax: 14, pairMax: 14 },
  text: lettersText,
  start: { text: 'AAAAABBBCCDA' },
  legend: [['look', 'Being read'], ['focus', 'The run so far'], ['move', 'Just written'], ['done', 'Result']],
  pseudo: [
    'encode(text)',
    '  letter = text[0], count = 1',
    '  for each next letter c',
    '    if c = letter, count = count + 1',
    '    else',
    '      write count and letter, begin a new run',
    '  write the last run',
  ],
  run,
  draw: drawTape,
}
export default topic
