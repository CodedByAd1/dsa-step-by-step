import type { Tone, Topic } from '../../engine/types.ts'
import { type Board, type Boards, drawBoards } from '../../engine/boards.ts'
import { plural, recorder } from '../../engine/record.ts'

const ORDERS = ['By row', 'By column'] as const
export interface Find { rows: number; cols: number; i: number; j: number; base: number; size: number; order: typeof ORDERS[number] }

function run({ rows, cols, i, j, base, size, order }: Find) {
  const byRow = order === ORDERS[0]
  const letter = (r: number, c: number) => String.fromCharCode(65 + r * cols + c)
  /** The cells in the order in which memory holds them. */
  const memory = Array.from({ length: rows * cols }, (_, k) => (byRow ? [Math.floor(k / cols), k % cols] : [k % rows, Math.floor(k / rows)]))
  let stored = 0
  let fresh = [0, 0]
  let skipped = 0
  let inside = 0
  let found = false
  const at = byRow ? i * cols + j : j * rows + i
  const tone = (k: number): Tone => (found && k === at ? 'done' : k >= fresh[0] && k < fresh[1] ? 'look' : k < skipped ? 'focus' : k < skipped + inside ? 'move' : 'dim')
  const { step, counts, frames } = recorder(['Multiplications', 'Additions'], (): Boards => {
    const matrix: Board = {
      id: 'm', title: `A has ${plural(rows, 'row')} and ${plural(cols, 'column')}`,
      rows: Array.from({ length: rows }, (_, r) => String(r)), cols: Array.from({ length: cols }, (_, c) => String(c)),
      cells: Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => {
        const k = memory.findIndex(p => p[0] === r && p[1] === c)
        return { text: letter(r, c), tone: r === i && c === j && !stored ? 'move' : tone(k) }
      })),
    }
    const strip = (per: number): Board[][] => Array.from({ length: Math.ceil(memory.length / per) }, (_, l) => [{
      id: `s${l}`, title: l ? undefined : 'memory, with the address above each cell',
      cols: memory.slice(l * per, l * per + per).map((_, k) => String(base + (l * per + k) * size)),
      cells: [memory.slice(l * per, l * per + per).map(([r, c], k) => (l * per + k < stored ? { text: letter(r, c), tone: tone(l * per + k) } : { text: '', open: true }))],
    }])
    return { ways: [24, 15, 12, 10, 8].map(per => [[matrix], ...strip(per)]) }
  })
  const line = byRow ? 'row' : 'column'
  const [lines, long, first, second] = byRow ? [rows, cols, i, j] : [cols, rows, j, i]
  step(0, `Memory is one long line of cells, but this array has rows and columns. Where does A[${i}][${j}] end up?`)
  for (let k = 0; k < lines; k++) {
    fresh = [stored, stored + long]
    stored += long
    step(1, `Store ${line} ${k}${k ? `, right after ${line} ${k - 1}` : ` first. It starts at address ${base}`}. Each value takes ${plural(size, 'byte')}.`)
  }
  fresh = [0, 0]
  skipped = first * long
  counts.Multiplications++
  step(2, `To reach ${line} ${first}, skip the ${plural(first, line)} before it. Each has ${plural(long, 'value')}: ${first} × ${long} = ${skipped} values to skip.`)
  inside = second
  counts.Additions++
  step(3, `Inside ${line} ${first}, skip ${second} more. So ${skipped} + ${second} = ${plural(at, 'value')} come before A[${i}][${j}].`)
  found = true
  counts.Multiplications++
  counts.Additions++
  step(4, `Each value takes ${plural(size, 'byte')}, so the address is ${base} + ${at} × ${size} = ${base + at * size}. No searching was needed. This is why reading any place in an array is equally fast.`)
  return frames
}

const pair = (text: string) => (/^\s*\d{1,4}[\s,]+\d{1,4}\s*$/.test(text) ? text.trim().split(/[\s,]+/).map(Number) : null)

const topic: Topic<Find, Boards> = {
  slug: 'multidimensional-arrays-and-address-calculation',
  title: 'Address calculation',
  input: { kind: 'text', min: 1, max: 24, phoneMax: 16 },
  text: {
    fields: ['Rows, columns', 'Find A[row, column]', 'First address, bytes', ['Stored', [...ORDERS]]],
    samples: [['3 4', '2 1', '200 4', 'By column'], ['4 4', '3 3', '1000 2', 'By row'], ['2 5', '1 0', '500 8', 'By row'], ['4 6', '2 3', '100 4', 'By row'], ['4 6', '2 3', '100 4', 'By column']],
    read([shape, find, place, order], max) {
      const [s, f, p] = [pair(shape), pair(find), pair(place)]
      if (!s) return 'Give two numbers for the rows and columns, such as 3 4.'
      if (s[0] < 1 || s[1] < 1 || s[0] > 6 || s[1] > 8 || s[0] * s[1] > max) return `Use up to 6 rows and 8 columns, with ${max} cells or fewer in all.`
      if (!f || f[0] >= s[0] || f[1] >= s[1]) return `Rows go from 0 to ${s[0] - 1} and columns from 0 to ${s[1] - 1}. Give one of each, such as 1 ${Math.min(2, s[1] - 1)}.`.replace('such as 1', `such as ${Math.min(1, s[0] - 1)}`)
      if (!p || p[1] < 1 || p[1] > 16) return 'Give the first address and the bytes for one value (1 to 16), such as 200 4.'
      return { rows: s[0], cols: s[1], i: f[0], j: f[1], base: p[0], size: p[1], order: order as Find['order'] }
    },
    show: ({ rows, cols, i, j, base, size, order }) => [`${rows} ${cols}`, `${i} ${j}`, `${base} ${size}`, order],
  },
  start: { rows: 3, cols: 4, i: 1, j: 2, base: 200, size: 4, order: 'By row' },
  legend: [['look', 'Being stored'], ['focus', 'Skipped first'], ['move', 'Skipped next'], ['done', 'The one we want']],
  pseudo: ({ order }) => order === ORDERS[0] ? [
    'address of A[i][j], stored row by row',
    '  store one row after the other',
    '  before = i * columns',
    '  before = before + j',
    '  return first + before * bytes',
  ] : [
    'address of A[i][j], stored by column',
    '  store one column after the other',
    '  before = j * rows',
    '  before = before + i',
    '  return first + before * bytes',
  ],
  tall: true,
  run,
  draw: drawBoards,
}
export default topic
