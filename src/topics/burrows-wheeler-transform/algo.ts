import type { Tone, Topic } from '../../engine/types.ts'
import { type Board, type Boards, drawBoards } from '../../engine/boards.ts'
import { type Letters, lettersText } from '../../engine/tape.ts'
import { plural, recorder } from '../../engine/record.ts'

const groups = (s: string) => s.match(/(.)\1*/g)!.length

function run({ text }: Letters) {
  const s = `${text}$`
  const n = s.length
  let rows = [s]
  let phase: 'table' | 'back' = 'table'
  let tone: (r: number, c: number) => Tone | undefined = () => undefined
  let last = ''
  let [lit, from] = [-1, -1]
  let built = ''
  const { step, counts, frames } = recorder(['Groups in the text', 'Groups in the result'], (): Boards => {
    if (phase === 'table') {
      const table: Board = { id: 'table', cells: Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => (rows[r] ? { text: rows[r][c], tone: tone(r, c) } : { text: '', open: true }))) }
      return { ways: [[[table]]] }
    }
    const first = [...last].sort()
    const pair: Board = {
      id: 'pair', rows: ['first', 'last'], cols: first.map((_, i) => String(i)),
      cells: [first.map((c, i) => ({ text: c, tone: i === lit ? 'focus' as const : undefined })), [...last].map((c, i) => ({ text: c, tone: i === from ? 'look' as const : undefined }))],
    }
    const word: Board = { id: 'word', title: 'the text, from its end to its beginning', cells: [Array.from({ length: n - 1 }, (_, i) => (i >= n - 1 - built.length ? { text: built[i - (n - 1 - built.length)], tone: 'done' as const } : { text: '', open: true }))] }
    return { ways: [[[pair], [word]]] }
  })
  counts['Groups in the text'] = groups(text)
  tone = (_, c) => (c === n - 1 ? 'look' : undefined)
  step(1, `Put a $ behind ${text} to mark its end. It counts as smaller than every letter. This is the first row of a table.`)
  rows = Array.from({ length: n }, (_, k) => s.slice(k) + s.slice(0, k))
  tone = (r, c) => (s[(r + c) % n] === '$' ? 'look' : undefined)
  step(2, `Each new row takes the first letter of the row above and puts it at the end. That makes ${n} rows, all with the same letters.`)
  rows.sort()
  tone = (_, c) => (c === 0 ? 'focus' : undefined)
  step(3, 'Sort the rows like words in a dictionary. The first column is now in order, with $ on top.')
  tone = (_, c) => (c === n - 1 ? 'done' : undefined)
  last = rows.map(r => r[n - 1]).join('')
  counts['Groups in the result'] = groups(last)
  step(4, `Read the last column from top to bottom: ${last}. This is the result. It has ${plural(groups(last), 'group')} of equal letters, and the text had ${groups(text)}.`)
  phase = 'back'
  step(5, 'The last column is enough to get the text back. Sort its letters to get the first column. In each row, the last letter comes right before the first one in the text.')
  let r = 0
  const jump = (k: number) => {
    const c = last[k]
    const copies = [...last.slice(0, k)].filter(x => x === c).length
    return [...last].sort().indexOf(c) + copies
  }
  while (last[r] !== '$') {
    const c = last[r]
    built = c + built
    from = r
    lit = r
    const to = jump(r)
    step(7, `Row ${r} ends with ${c}, so ${c} comes before ${[...last].sort()[r] === '$' ? 'the end' : [...last].sort()[r]}. Next, find this same ${c} in the first column: it is in row ${to}.`)
    r = to
  }
  lit = -1
  from = r
  step(8, `Row ${r} ends with $, so the beginning is reached. The text is ${built}, exactly as before.`)
  return frames
}

const topic: Topic<Letters, Boards> = {
  slug: 'burrows-wheeler-transform',
  title: 'Burrows-Wheeler transform',
  input: { kind: 'text', min: 2, max: 10, phoneMax: 9 },
  text: { ...lettersText, samples: [['BANANA'], ['ABABAB'], ['CANCAN'], ['MISSISSI'], ['RAIPUR'], ['PAPAYA']] },
  start: { text: 'BANANA' },
  legend: [['look', 'End mark, or last letter'], ['focus', 'First letter'], ['done', 'Result']],
  pseudo: [
    'transform(text)',
    '  text = text + $',
    '  rows = every rotation of the text',
    '  sort the rows',
    '  return the last letter of every row',
    'restore(last)',
    '  first = sort(last), row = 0',
    '  put last[row] in front, find it in first',
    '  stop at $',
  ],
  tall: true,
  run,
  draw: drawBoards,
}
export default topic
