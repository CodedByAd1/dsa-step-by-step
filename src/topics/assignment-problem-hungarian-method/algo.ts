import type { Box, Shape, Tone, Topic } from '../../engine/types.ts'
import { drawGrid } from '../../engine/network.ts'
import { plural, recorder } from '../../engine/record.ts'

type Table = number[][]
interface State { cost: Table; now: Table; rows: number[]; cols: number[]; chosen: number[]; look: [number, number][]; line: { row?: number; col?: number }; over: boolean }

/** As many zeros as possible, no two in one row or column. `row[c]` is the row whose zero in column c is used. */
function zeros(t: Table) {
  const row = t.map(() => -1)
  const place = (r: number, seen: Set<number>): boolean => t[r].some((v, c) => {
    if (v || seen.has(c)) return false
    seen.add(c)
    if (row[c] >= 0 && !place(row[c], seen)) return false
    row[c] = r
    return true
  })
  t.forEach((_, r) => place(r, new Set()))
  return row
}

/** The fewest rows and columns that hold every zero. */
function cover(t: Table, row: number[]) {
  // Follow the zeros from every row without one. Rows not reached and columns reached hold all zeros.
  const rows = new Set(t.map((_, r) => r).filter(r => !row.includes(r)))
  const cols = new Set<number>()
  for (const r of rows) t[r].forEach((v, c) => {
    if (v || cols.has(c)) return
    cols.add(c)
    rows.add(row[c])
  })
  return { rows: t.map((_, r) => r).filter(r => !rows.has(r)), cols: [...cols].sort() }
}

function run(cost: Table) {
  const n = cost.length
  const now = cost.map(r => r.slice())
  let s: Omit<State, 'cost' | 'now'> = { rows: [], cols: [], chosen: [], look: [], line: {}, over: false }
  const { step, counts, frames } = recorder(['Rounds'], (): State => ({ cost, now: now.map(r => r.slice()), ...s }))
  const show = (next: Partial<typeof s>) => { s = { rows: [], cols: [], chosen: [], look: [], line: {}, over: false, ...next } }
  const worker = (r: number) => String.fromCharCode(65 + r)

  step(0, `${n} workers, ${worker(0)} to ${worker(n - 1)}, and ${n} jobs, 1 to ${n}. Each number is what a worker asks for a job. Everybody gets one job. Which choice costs least?`)
  now.forEach((row, r) => {
    const least = Math.min(...row)
    const c = row.indexOf(least)
    now[r] = row.map(v => v - least)
    show({ line: { row: r }, look: [[r, c]] })
    step(1, least ? `The smallest number in row ${worker(r)} is ${least}. Subtract it from the whole row. ${worker(r)} must take one of these jobs anyway, so the best choice stays the same.` : `Row ${worker(r)} already has a 0, so nothing changes.`)
  })
  for (let c = 0; c < n; c++) {
    const least = Math.min(...now.map(r => r[c]))
    const r = now.findIndex(row => row[c] === least)
    now.forEach(row => { row[c] -= least })
    show({ line: { col: c }, look: [[r, c]] })
    step(2, least ? `The smallest number in column ${c + 1} is ${least}. Subtract it from the whole column.` : `Column ${c + 1} already has a 0, so nothing changes.`)
  }
  for (;;) {
    counts.Rounds++
    const row = zeros(now)
    const lines = cover(now, row)
    show(lines)
    const count = lines.rows.length + lines.cols.length
    const which = [...lines.rows.map(r => `row ${worker(r)}`), ...lines.cols.map(c => `column ${c + 1}`)].join(', ')
    step(4, `Cover every 0 with as few lines as possible. ${plural(count, 'line')} ${count === 1 ? 'is' : 'are'} enough: ${which}. ${count === n ? `That is as many as there are workers, so each worker can get a 0.` : `We need ${n}, so there are not enough zeros yet.`}`)
    if (count === n) {
      show({ chosen: now.map((_, r) => row.indexOf(r)) })
      break
    }
    const open = now.flatMap((r, i) => r.flatMap((v, c) => (lines.rows.includes(i) || lines.cols.includes(c) ? [] : [{ v, i, c }])))
    const least = open.reduce((p, q) => (q.v < p.v ? q : p))
    now.forEach((r, i) => r.forEach((v, c) => { r[c] = v + ((lines.rows.includes(i) ? 1 : 0) + (lines.cols.includes(c) ? 1 : 0) - 1) * least.v }))
    show({ ...lines, look: [[least.i, least.c]] })
    step(6, `The smallest number without a line was ${least.v}. Subtract ${least.v} from every number without a line, and add it where two lines cross. This makes a new 0 at ${worker(least.i)}, job ${least.c + 1}.`)
  }
  step(8, `Choose zeros so that no two are in the same row or column: ${s.chosen.map((c, r) => `${worker(r)} gets job ${c + 1}`).join(', ')}.`)
  show({ chosen: s.chosen, over: true })
  const prices = s.chosen.map((c, r) => cost[r][c])
  step(9, `Look up the real costs: ${prices.join(' + ')} = ${prices.reduce((p, q) => p + q, 0)}. No other choice is cheaper.`)
  return frames
}

function draw(s: State, box: Box): Shape[] {
  const n = s.cost.length
  const names = { rows: s.cost.map((_, r) => String.fromCharCode(65 + r)), cols: s.cost.map((_, c) => String(c + 1)) }
  const tone = (r: number, c: number): Tone => {
    if (s.chosen[r] === c) return 'done'
    if (s.look.some(([a, b]) => a === r && b === c)) return 'move'
    const lines = (s.rows.includes(r) ? 1 : 0) + (s.cols.includes(c) ? 1 : 0)
    if (lines) return lines === 2 ? 'ink' : 'focus'
    return s.line.row === r || s.line.col === c ? 'look' : 'dim'
  }
  const w = Math.min(box.w / 2, (n + 1) * 46 + 40)
  const x = box.w / 2 - w
  const left = drawGrid({ ...names, name: 'costs', cells: s.cost.map((row, r) => row.map((v, c) => ({ text: String(v), tone: s.over && s.chosen[r] === c ? 'done' : 'dim' }))) }, { x, y: 0, w: w - 5, h: box.h })
  const right = drawGrid({ ...names, name: 'working table', cells: s.now.map((row, r) => row.map((v, c) => ({ text: String(v), tone: tone(r, c) }))) }, { x: box.w / 2 + 5, y: 0, w: w - 5, h: box.h })
  return [...left.map(p => ({ ...p, id: `c${p.id}` })), ...right]
}

const topic: Topic<Table, State> = {
  slug: 'assignment-problem-hungarian-method',
  title: 'Hungarian method',
  input: { kind: 'text', min: 2, max: 6, phoneMax: 5 },
  text: {
    fields: ['Costs, with a / between the workers'],
    samples: [['9 2 7 8 / 6 4 3 7 / 5 8 1 8 / 7 6 9 4'], ['4 1 3 / 2 0 5 / 3 2 2'], ['8 4 7 / 5 2 3 / 9 4 8'], ['10 5 13 15 / 3 9 18 13 / 10 7 2 2 / 7 11 9 7'], ['7 6 2 9 4 / 6 2 7 5 3 / 5 6 9 8 4 / 8 3 5 7 9 / 4 5 6 8 2'], ['2 4 6 8 3 7 / 5 1 9 4 6 2 / 3 7 2 6 8 5 / 9 3 5 1 7 4 / 6 8 4 7 2 9 / 4 5 8 3 6 1']],
    read(texts, max) {
      const table = texts[0].split('/').map(r => r.trim().split(/[\s,]+/).filter(Boolean))
      const n = table.length
      if (n < 2 || n > max) return `Enter 2 to ${max} workers, with a / between them. You have ${n}.`
      const wrong = table.flat().find(v => !/^\d{1,2}$/.test(v))
      if (wrong !== undefined) return `“${wrong.slice(0, 12)}” will not work. Use whole numbers from 0 to 99.`
      const row = table.findIndex(r => r.length !== n)
      if (row >= 0) return `Worker ${String.fromCharCode(65 + row)} has ${plural(table[row].length, 'cost')}. With ${n} workers, each one needs ${n}, one for each job.`
      return table.map(r => r.map(Number))
    },
    show: t => [t.map(r => r.join(' ')).join(' / ')],
  },
  start: [[8, 4, 7], [5, 2, 3], [9, 4, 8]],
  legend: [['look', 'Row or column being reduced'], ['focus', 'Under a line'], ['ink', 'Where two lines cross'], ['move', 'Smallest number'], ['done', 'Chosen']],
  pseudo: [
    'hungarian(cost)',
    '  subtract its smallest number in each row',
    '  and then in each column',
    '  repeat',
    '    cover all zeros with the fewest lines',
    '    if there are n lines, stop',
    '    subtract the smallest open number',
    '    add it where two lines cross',
    '  choose n zeros, no two in line',
    '  add up the real costs',
  ],
  tall: true,
  run,
  draw,
}
export default topic
