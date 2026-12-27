import type { Topic } from '../../engine/types.ts'
import { names } from '../../engine/network.ts'
import { plural, recorder } from '../../engine/record.ts'
import { chess, drawSquares, field, type Squares } from '../../engine/squares.ts'
import { letter } from '../../engine/table.ts'

function run({ n }: { n: number }) {
  /** The column of the queen in each row. */
  const queens: number[] = []
  let failed: number[] = []
  let row = 0
  let over = false
  const attacked = (r: number, c: number) => queens.some((q, i) => i < r && (q === c || Math.abs(q - c) === r - i))
  const { step, counts, frames } = recorder(['Fields tried', 'Queens taken back'], (): Squares => ({
    named: true,
    cells: Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => {
      if (queens[r] === c) return { text: '♛', tone: over ? 'done' : r === queens.length - 1 ? 'look' : 'focus' }
      if (r === row && failed.includes(c)) return { tone: 'red' }
      return { tone: chess(r, c), text: r >= queens.length && attacked(r, c) ? '×' : undefined }
    })),
    rows: [{ name: 'Queens so far', items: queens.map((c, r) => ({ id: `q${r}`, text: field(r, c), tone: over ? 'done' : 'focus' })), room: n, chars: 2 }],
  }))
  step(0, `Put ${plural(n, 'queen')} on a board with ${n} rows, so that none attacks another. A queen attacks along her row, her column and both diagonals.`)
  let from = 0
  while (row < n) {
    let c = from
    const skipped: string[] = []
    while (c < n && attacked(row, c)) skipped.push(letter(c++))
    counts['Fields tried'] += skipped.length + (c < n ? 1 : 0)
    if (c < n) {
      queens.push(c)
      step(5, `Row ${row + 1}: ${skipped.length ? `${names(skipped)} ${skipped.length > 1 ? 'are' : 'is'} attacked. ` : ''}${field(row, c)} is safe, so put a queen there.`)
      row++
      from = 0
      failed = []
      continue
    }
    if (!row) break
    const why = failed.length ? `Row ${row + 1} has no other safe field.` : `Every field in row ${row + 1} is attacked.`
    row--
    const old = queens.pop()!
    counts['Queens taken back']++
    // Every field to the left of it was attacked, or failed before.
    failed = Array.from({ length: old + 1 }, (_, k) => k).filter(k => !attacked(row, k))
    from = old + 1
    step(7, `${why} So ${field(row, old)} was wrong. Go back, take that queen away and look further right in row ${row + 1}.`)
  }
  over = row === n
  row = -1
  if (over) step(1, `All ${plural(n, 'queen')} stand safely: ${names(queens.map((c, r) => field(r, c)))}. ${counts['Queens taken back'] ? `${plural(counts['Queens taken back'], 'queen')} had to be taken back on the way.` : 'No queen had to be taken back.'}`)
  else step(8, `Every field of row 1 was tried. ${plural(n, 'queen')} cannot stand safely on a board with ${n} rows.`)
  return frames
}

const topic: Topic<{ n: number }, Squares> = {
  slug: 'n-queens',
  title: 'N-Queens',
  input: { kind: 'text', min: 1, max: 8, phoneMax: 8 },
  text: {
    fields: ['Size of the board'],
    samples: [['4'], ['5'], ['6'], ['7'], ['8'], ['3']],
    read: ([text], max) => (/^\s*\d\s*$/.test(text) && Number(text) >= 1 && Number(text) <= max ? { n: Number(text) } : `Choose a size from 1 to ${max}.`),
    show: ({ n }) => [String(n)],
  },
  start: { n: 4 },
  legend: [['look', 'New queen'], ['focus', 'Queen'], ['red', 'Did not work'], ['done', 'Solved']],
  pseudo: [
    'place(row)',
    '  if row = n, solved',
    '  for each column c',
    '    // is it attacked by a queen above?',
    '    if (row, c) is safe',
    '      put a queen on (row, c)',
    '      if place(row + 1), return true',
    '      take the queen away',
    '  return false // go back one row',
  ],
  tall: true,
  run,
  draw: drawSquares,
}
export default topic
