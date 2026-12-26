import type { Box, Shape, Tone, Topic } from '../../engine/types.ts'
import { clamp, plural, recorder } from '../../engine/record.ts'

export interface Words { x: string; y: string }
interface Cell { v: number | null; from: '' | '↖' | '↑' | '←'; tone: Tone }
interface State { x: string; y: string; cells: Cell[][]; row: number; col: number; kept: string }

function run({ x, y }: Words) {
  const m = x.length
  const n = y.length
  const T: { v: number | null; from: Cell['from'] }[][] = Array.from({ length: m + 1 }, () => Array.from({ length: n + 1 }, () => ({ v: null, from: '' as const })))
  let tones: Record<string, Tone> = {}
  const path: Record<string, Tone> = {}
  let row = -1
  let col = -1
  let kept = ''

  const rec = recorder(['Letter comparisons', 'Cells filled'], (): State => ({
    x, y, row, col, kept,
    cells: T.map((r, i) => r.map((c, j) => ({ ...c, tone: tones[`${i},${j}`] ?? path[`${i},${j}`] ?? 'idle' }))),
  }))

  rec.step(0, `Find the longest run of letters that appears in both ${x} and ${y} in the same order. Gaps between the letters are allowed.`)
  for (let i = 0; i <= m; i++) T[i][0].v = 0
  for (let j = 0; j <= n; j++) T[0][j].v = 0
  rec.counts['Cells filled'] += m + n + 1
  rec.step(1, 'Fill the first row and column with 0, because an empty word shares no letters with anything.')

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      row = i
      col = j
      rec.counts['Letter comparisons']++
      rec.counts['Cells filled']++
      const [a, b] = [x[i - 1], y[j - 1]]
      const up = T[i - 1][j].v!
      const left = T[i][j - 1].v!
      if (a === b) {
        T[i][j] = { v: T[i - 1][j - 1].v! + 1, from: '↖' }
        tones = { [`${i},${j}`]: 'look', [`${i - 1},${j - 1}`]: 'focus' }
        rec.step(5, `Both letters are ${a}. Take the diagonal cell and add 1: ${T[i - 1][j - 1].v} + 1 = ${T[i][j].v}.`)
      } else {
        T[i][j] = up >= left ? { v: up, from: '↑' } : { v: left, from: '←' }
        tones = { [`${i},${j}`]: 'look', [`${i - 1},${j}`]: 'focus', [`${i},${j - 1}`]: 'focus' }
        rec.step(7, `${a} and ${b} are different. Copy the larger of the cell above (${up}) and the cell on the left (${left}): ${T[i][j].v}.`)
      }
    }
  }

  let i = m
  let j = n
  row = i
  col = j
  tones = { [`${i},${j}`]: 'look' }
  rec.step(9, `The bottom-right cell says the answer has ${plural(T[m][n].v!, 'letter')}. Follow the arrows back to find which ones.`)
  while (i > 0 && j > 0) {
    row = i
    col = j
    tones = { [`${i},${j}`]: 'look' }
    if (T[i][j].from === '↖') {
      kept = x[i - 1] + kept
      path[`${i},${j}`] = 'done'
      tones = {}
      rec.step(11, `Both letters are ${x[i - 1]}, so keep it and move diagonally. So far we have ${kept}.`)
      i--
      j--
    } else if (T[i][j].from === '↑') {
      rec.step(12, `${x[i - 1]} and ${y[j - 1]} are different. The cell above is at least as large, so move up.`)
      i--
    } else {
      rec.step(12, `${x[i - 1]} and ${y[j - 1]} are different. The cell on the left is larger, so move left.`)
      j--
    }
  }
  row = col = -1
  tones = {}
  rec.step(13, kept ? `The longest common subsequence is ${kept}, with ${plural(kept.length, 'letter')}.` : `${x} and ${y} share no letters, so the answer is empty.`)
  return rec.frames
}

function draw(s: State, box: Box): Shape[] {
  const rows = s.x.length + 2
  const cols = s.y.length + 2
  const foot = 44
  const cell = Math.min(54, (box.w - 16) / cols, (box.h - foot - 12) / rows)
  const left = (box.w - cell * cols) / 2
  const top = (box.h - foot - cell * rows) / 2
  const at = (i: number, j: number) => ({ x: left + (j + 1.5) * cell, y: top + (i + 1.5) * cell })
  const size = clamp(cell * 0.45, 10, 20)
  const out: Shape[] = []
  for (let i = 1; i <= s.x.length; i++) {
    out.push({ id: `x${i}`, kind: 'box', ...at(i, -1), w: cell - 6, h: cell - 6, r: 5, tone: s.row === i ? 'look' : 'sheet', text: s.x[i - 1], size })
  }
  for (let j = 1; j <= s.y.length; j++) {
    out.push({ id: `y${j}`, kind: 'box', ...at(-1, j), w: cell - 6, h: cell - 6, r: 5, tone: s.col === j ? 'look' : 'sheet', text: s.y[j - 1], size })
  }
  s.cells.forEach((r, i) => r.forEach((c, j) => {
    const p = at(i, j)
    const empty = c.v === null
    out.push({ id: `c${i},${j}`, kind: 'box', ...p, w: cell - 3, h: cell - 3, r: 3, tone: empty ? 'line' : c.tone, hollow: empty, width: 1, text: empty ? '' : String(c.v), size })
    if (c.from && cell >= 30) out.push({ id: `a${i},${j}`, kind: 'text', x: p.x - cell * 0.31, y: p.y - cell * 0.27, tone: c.tone === 'focus' || c.tone === 'done' ? 'sheet' : 'ink', text: c.from, size: cell * 0.26 })
  }))
  const y = box.h - 20
  out.push({ id: 'label', kind: 'text', x: left + cell * 1.4, y, tone: 'soft', text: 'Letters kept', size: 14 })
  // Letters are found from the last one back, so count from the end to keep each one steady.
  const slots = s.kept.length
  ;[...s.kept].forEach((ch, k) => out.push({ id: `k${slots - k}`, kind: 'box', x: left + cell * 1.4 + 66 + k * 30, y, w: 26, h: 28, r: 5, tone: 'done', text: ch, size: 15 }))
  return out
}

const topic: Topic<Words, State> = {
  slug: 'longest-common-subsequence',
  title: 'Longest common subsequence',
  input: { kind: 'text', min: 1, max: 12, phoneMax: 8 },
  text: {
    fields: ['First word', 'Second word'],
    samples: [['STONE', 'LONGEST'], ['RAIPUR', 'RAIL'], ['PLANET', 'PLATE'], ['STREAM', 'MASTER'], ['CODING', 'DOING'], ['GRAPH', 'GAP']],
    read(texts, max) {
      const [x, y] = texts.map(t => t.trim().toUpperCase())
      return [x, y].every(s => /^[A-Z0-9]+$/.test(s) && s.length <= max) ? { x, y } : `Use 1 to ${max} letters or digits in each word.`
    },
    show: ({ x, y }) => [x, y],
  },
  start: { x: 'STONE', y: 'LONGEST' },
  legend: [['look', 'Cell being worked out'], ['focus', 'Cells it is worked out from'], ['done', 'Letter kept in the answer']],
  pseudo: [
    'lcs(x, y)',
    '  fill row 0 and column 0 with 0',
    '  for each letter x[i]',
    '    for each letter y[j]',
    '      if x[i] = y[j]',
    '        T[i][j] = T[i-1][j-1] + 1',
    '      else',
    '        T[i][j] = max(T[i-1][j], T[i][j-1])',
    '',
    '  start at the bottom-right cell',
    '  while row and column are above 0',
    '    if letters match, keep it, go diagonal',
    '    else go to the larger of up and left',
    '  return the kept letters in order',
  ],
  tall: true,
  run,
  draw,
}
export default topic
