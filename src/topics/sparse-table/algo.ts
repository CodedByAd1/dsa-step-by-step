import { among, type Ask, asking, places } from '../../engine/ranges.ts'
import { plural, recorder } from '../../engine/record.ts'
import { drawSheet, type Sheet } from '../../engine/table.ts'
import type { Tone, Topic } from '../../engine/types.ts'

function run({ list, what, a, b }: Ask) {
  const n = list.length
  const t: (number | null)[][] = []
  for (let len = 1; len <= n; len *= 2) t.push(Array(n - len + 1).fill(null))
  const fill = () => t.forEach((row, k) => row.forEach((_, i) => { row[i] = k ? Math.min(t[k - 1][i]!, t[k - 1][i + 2 ** (k - 1)]!) : list[i] }))
  const now = [...list]
  let lit: Record<string, Tone> = {}
  const { step, counts, frames } = recorder([what === 'Ask' ? 'Cells read' : 'Cells written'], (): Sheet => ({
    grid: {
      name: 'smallest number of each stretch',
      rows: t.map((_, k) => (k ? `${2 ** k} long` : 'numbers')), cols: now.map((_, i) => String(i + 1)), most: [52, 38],
      cells: t.map((row, k) => now.map((_, i) => (i < row.length ? { text: row[i] === null ? '' : String(row[i]), open: row[i] === null, tone: lit[`${k},${i + 1}`] ?? 'dim' } : { text: '', tone: 'sheet' as Tone }))),
    },
    rows: [],
  }))
  const smaller = (p: number, q: number) => (p === q ? `Both are ${p}` : `The smaller one of ${p} and ${q} is ${Math.min(p, q)}`)
  if (what === 'Build') {
    t[0] = [...list]
    counts['Cells written'] = n
    step(1, 'The first row holds the numbers themselves. Each row below covers stretches that are twice as long.')
    for (let k = 1; k < t.length; k++) {
      const half = 2 ** (k - 1)
      for (let i = 0; i < t[k].length; i++) {
        const [p, q] = [t[k - 1][i]!, t[k - 1][i + half]!]
        t[k][i] = Math.min(p, q)
        lit = { [`${k - 1},${i + 1}`]: 'look', [`${k - 1},${i + half + 1}`]: 'look', [`${k},${i + 1}`]: 'move' }
        counts['Cells written']++
        step(4, `${places(i + 1, i + 2 * half)} are two halves from the row above. ${smaller(p, q)}.`)
      }
    }
    lit = {}
    step(4, `Ready, with ${plural(counts['Cells written'], 'cell')}. Every stretch that is 1, 2, 4, 8 … long is now known.`)
    return frames
  }
  fill()
  if (what === 'Change') {
    step(0, `Place ${a} changes from ${now[a - 1]} to ${b}. Every cell whose stretch contains place ${a} must be checked again.`)
    list = now
    now[a - 1] = b
    t.forEach((row, k) => {
      const [first, last] = [Math.max(1, a - 2 ** k + 1), Math.min(a, row.length)]
      if (first > last) return
      for (let i = first; i <= last; i++) {
        row[i - 1] = k ? Math.min(t[k - 1][i - 1]!, t[k - 1][i - 1 + 2 ** (k - 1)]!) : b
        lit[`${k},${i}`] = 'move'
        counts['Cells written']++
      }
      step(3, k ? `Row “${2 ** k} long”: the stretches that begin at ${among(first, last)} contain place ${a}. Work ${first === last ? 'it' : 'them'} out again.` : `Write ${b} into the first row.`)
      for (const c in lit) lit[c] = 'done'
    })
    step(3, `${plural(counts['Cells written'], 'cell')} had to be written for one number. This is why a sparse table suits numbers that stay as they are.`)
    return frames
  }
  const k = Math.floor(Math.log2(b - a + 1))
  const len = 2 ** k
  for (let i = a; i <= b; i++) lit[`0,${i}`] = 'focus'
  step(0, `Find the smallest number in ${among(a, b)}. The range is ${b - a + 1} long. The table is already built.`)
  step(1, `The longest stretch that fits is ${len}${k ? ' = 2' + ['', '', ' × 2', ' × 2 × 2', ' × 2 × 2 × 2'][k] : ''}. So use the row “${k ? `${len} long` : 'numbers'}”.`.replace('is 2 = 2.', 'is 2.'))
  const second = b - len + 1
  lit[`${k},${a}`] = 'move'
  counts['Cells read']++
  step(2, `The first stretch begins at ${a}: ${among(a, a + len - 1)}. Its smallest number is ${t[k][a - 1]}.`)
  lit[`${k},${second}`] = 'move'
  counts['Cells read']++
  const twice = a + len - second
  step(3, `The second one ends at ${b}: ${among(second, b)}. Its smallest number is ${t[k][second - 1]}.${twice > 0 ? ` ${plural(twice, 'place')} ${twice > 1 ? 'are' : 'is'} covered twice, and that does no harm.` : ''}`)
  const best = Math.min(t[k][a - 1]!, t[k][second - 1]!)
  for (let i = a; i <= b; i++) lit[`0,${i}`] = now[i - 1] === best ? 'done' : 'focus'
  step(4, `The smallest number of ${among(a, b)} is ${best}. ${smaller(t[k][a - 1]!, t[k][second - 1]!)}. Two cells are always enough.`)
  return frames
}

const topic: Topic<Ask, Sheet> = {
  slug: 'sparse-table',
  title: 'Sparse table',
  ...asking,
  start: { list: [5, 8, 6, 3, 2, 7, 4, 6], what: 'Ask', a: 2, b: 7 },
  legend: [['focus', 'Asked for'], ['look', 'Being read'], ['move', 'Used, or written'], ['done', 'Smallest, or finished']],
  pseudo: ({ what }) => what === 'Build' ? [
    'build(a, n)',
    '  t[0] = a',
    '  for k = 1, 2, 3 ... while 2^k <= n',
    '    for each place i where 2^k numbers fit',
    '      t[k][i] = min(both halves in t[k - 1])',
  ] : what === 'Change' ? [
    'change(place, value)',
    '  t[0][place] = value',
    '  for each longer row k',
    '    renew all stretches with this place',
  ] : [
    'smallest(from, to)',
    '  k = largest with 2^k <= to - from + 1',
    '  x = t[k][from]',
    '  y = t[k][to - 2^k + 1]',
    '  return min(x, y)',
  ],
  run,
  draw: drawSheet,
}
export default topic
