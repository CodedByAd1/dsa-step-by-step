import type { Topic } from '../../engine/types.ts'
import { names } from '../../engine/network.ts'
import { plural, recorder } from '../../engine/record.ts'
import { drawSquares, rowsOf, type Squares } from '../../engine/squares.ts'

/** 0 is an empty field. */
export type Grid = number[][]
export const blockOf = (n: number): [number, number] => (n === 4 ? [2, 2] : n === 6 ? [2, 3] : [3, 3])
/** The digits that fit into a field: not in its row, its column or its block. */
export function fitting(g: Grid, r: number, c: number) {
  const n = g.length
  const [h, w] = blockOf(n)
  const taken = new Set<number>()
  for (let i = 0; i < n; i++) taken.add(g[r][i]).add(g[i][c]).add(g[Math.floor(r / h) * h + Math.floor(i / w)][Math.floor(c / w) * w + (i % w)])
  return Array.from({ length: n }, (_, i) => i + 1).filter(d => !taken.has(d))
}
/** The empty field with the fewest digits to choose from. */
function choose(g: Grid) {
  let best: { r: number; c: number; fit: number[] } | null = null
  for (const [r, row] of g.entries()) for (const [c, v] of row.entries()) if (!v) {
    const fit = fitting(g, r, c)
    if (!best || fit.length < best.fit.length) best = { r, c, fit }
  }
  return best
}

function run(start: Grid) {
  const g = start.map(r => r.slice())
  const n = g.length
  let at: [number, number] | null = null
  let bad = false
  let fit: number[] = []
  let over = false
  /** Fields that were filled by a guess. */
  const guessed = new Set<string>()
  const { step, counts, frames } = recorder(['Filled in', 'Taken back'], (): Squares => ({
    block: blockOf(n),
    cells: g.map((row, r) => row.map((v, c) => ({
      text: v ? String(v) : undefined,
      tone: at && at[0] === r && at[1] === c ? (bad ? 'red' : 'look') : start[r][c] ? 'idle' : v ? (over ? 'done' : guessed.has(`${r},${c}`) ? 'move' : 'focus') : 'dim',
    }))),
    rows: [{ name: 'Digits that fit here', items: fit.map(d => ({ id: `d${d}`, text: String(d), tone: 'idle' })), room: n }],
  }))
  const empty = g.flat().filter(v => !v).length
  step(0, `Fill the ${plural(empty, 'empty field')}. Each row, each column and each block with thick lines must have every digit from 1 to ${n} once.`)
  const name = (r: number, c: number) => `row ${r + 1}, column ${c + 1}`
  const solve = (): boolean => {
    const next = choose(g)
    if (!next) return true
    const { r, c } = next
    at = [r, c]
    bad = !next.fit.length
    fit = next.fit
    if (bad) {
      step(8, `No digit fits into ${name(r, c)}: all ${n} are in its row, its column or its block. So an earlier guess was wrong.`)
      return false
    }
    for (const [i, d] of next.fit.entries()) {
      at = [r, c]
      bad = false
      fit = next.fit
      g[r][c] = d
      counts['Filled in']++
      if (next.fit.length > 1) guessed.add(`${r},${c}`)
      const rest = next.fit.slice(i + 1)
      step(5, next.fit.length === 1 ? `Only ${d} fits into ${name(r, c)}. All other digits are in its row, its column or its block.`
        : i ? `Now try ${d} in ${name(r, c)}.${rest.length ? '' : ' It is the last one left for this field.'}`
          : `No field has only one digit left. ${names(next.fit.map(String))} fit into ${name(r, c)}. Guess ${d}, and remember this place.`)
      if (solve()) return true
      g[r][c] = 0
      guessed.delete(`${r},${c}`)
      counts['Taken back']++
      if (next.fit.length > 1) {
        at = [r, c]
        bad = true
        fit = next.fit
        step(7, `${d} in ${name(r, c)} was wrong. Take it away, and everything that was filled in after it.`)
      }
    }
    return false
  }
  over = solve()
  at = null
  fit = []
  if (over) step(2, `Solved. Every row, column and block has each digit once. ${counts['Taken back'] ? `${plural(counts['Taken back'], 'digit')} had to be taken back.` : 'No digit had to be taken back.'}`)
  else step(8, `Every guess was tried and none worked, so this puzzle has no solution.`)
  return frames
}

const topic: Topic<Grid, Squares> = {
  slug: 'sudoku',
  title: 'Sudoku',
  input: { kind: 'text', min: 4, max: 9, phoneMax: 9 },
  text: {
    fields: ['Rows from top to bottom, . is empty'],
    samples: [
      ['..3. / .... / ..42 / .21.'], ['1... / ..3. / .4.. / ...2'], ['53..7.... / 6..195... / .98....6. / 8...6...3 / 4..8.3..1 / 7...2...6 / .6....28. / ...419..5 / ....8..79'],
      ['1..... / ...2.. / .3..5. / ..4... / 5...6. / ..1..4'], ['..9748... / 7........ / .2.1.9... / ..7...24. / .64.1.59. / .98...3.. / ...8.3.2. / ........6 / ...2759..'],
      ['.2.. / ...1 / 3... / ..4.'],
    ],
    read([text], max) {
      const rows = rowsOf(text).map(r => r.replace(/\s+/g, '').replace(/0/g, '.'))
      const n = rows.length
      if (![4, 6, 9].includes(n) || n > max) return `Write 4, 6 or 9 rows with a / between them. You have ${n}.`
      const odd = rows.findIndex(r => r.length !== n || !/^[.\d]+$/.test(r) || [...r].some(x => Number(x) > n))
      if (odd >= 0) return `Row ${odd + 1} needs ${n} signs: digits from 1 to ${n}, and . for an empty field.`
      const g = rows.map(r => [...r].map(x => Number(x) || 0))
      for (const [r, row] of g.entries()) for (const [c, v] of row.entries()) if (v) {
        g[r][c] = 0
        const ok = fitting(g, r, c).includes(v)
        g[r][c] = v
        if (!ok) return `The ${v} in row ${r + 1}, column ${c + 1} comes twice in its row, its column or its block.`
      }
      return long(g) ? 'Solving this one takes too many steps to show. Fill in a few more digits.' : g
    },
    show: g => [g.map(r => r.map(v => v || '.').join('')).join(' / ')],
  },
  start: [[0, 0, 3, 0], [0, 0, 0, 0], [0, 0, 4, 2], [0, 2, 1, 0]],
  legend: [['idle', 'Given'], ['look', 'Current field'], ['focus', 'Sure'], ['move', 'Guess'], ['red', 'Wrong']],
  pseudo: [
    'solve()',
    '  find the empty field with fewest digits',
    '  if there is none, return true',
    '  for each digit d that fits',
    '    // not in its row, column or block',
    '    write d into the field',
    '    if solve(), return true',
    '    erase d again',
    '  return false',
  ],
  tall: true,
  run,
  draw: drawSquares,
}

/** Too many digits have to be tried. */
function long(start: Grid) {
  const g = start.map(r => r.slice())
  let left = 300
  const solve = (): boolean => {
    const next = choose(g)
    if (!next) return true
    for (const d of next.fit) {
      if (--left < 0) return true
      g[next.r][next.c] = d
      if (solve()) return true
      g[next.r][next.c] = 0
    }
    return false
  }
  solve()
  return left < 0
}
export default topic
