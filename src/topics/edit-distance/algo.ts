import type { Tone, Topic } from '../../engine/types.ts'
import type { Item } from '../../engine/cells.ts'
import { plural, recorder } from '../../engine/record.ts'
import { drawSheet, type Sheet } from '../../engine/table.ts'

export interface Pair { x: string; y: string }

function run({ x, y }: Pair) {
  const [m, n] = [x.length, y.length]
  const T: (number | null)[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(null))
  let tones: Record<string, Tone> = {}
  const path: Record<string, Tone> = {}
  let at: [number, number] | undefined
  /** The letters below each other, from the last pair to the first. */
  const top: Item[] = []
  const under: Item[] = []
  const { step, counts, frames } = recorder(['Cells filled'], (): Sheet => ({
    grid: {
      name: 'fewest changes from row to column', at, most: [44, 36], rows: ['–', ...x], cols: ['–', ...y],
      cells: T.map((row, i) => row.map((v, j) => (v === null ? { text: '', open: true } : { text: String(v), tone: tones[`${i},${j}`] ?? path[`${i},${j}`] ?? 'dim' }))),
    },
    rows: [{ name: 'First word', items: top.slice().reverse(), room: Math.max(m, n) + 1 }, { name: 'Second word', items: under.slice().reverse(), room: Math.max(m, n) + 1 }],
  }))
  step(0, `How many changes turn ${x} into ${y}? One change adds a letter, removes a letter, or replaces a letter by another one.`)
  for (let i = 0; i <= m; i++) T[i][0] = i
  for (let j = 0; j <= n; j++) T[0][j] = j
  counts['Cells filled'] += m + n + 1
  step(1, `The first row starts with no letters, so each letter of ${y} must be added. The first column ends with no letters, so each letter of ${x} must be removed.`)
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
    const [a, b] = [x[i - 1], y[j - 1]]
    const [corner, up, left] = [T[i - 1][j - 1]!, T[i - 1][j]!, T[i][j - 1]!]
    at = [i, j]
    counts['Cells filled']++
    if (a === b) {
      T[i][j] = corner
      tones = { [`${i},${j}`]: 'look', [`${i - 1},${j - 1}`]: 'focus' }
      step(5, `Both letters are ${a}, so nothing has to change here. Copy the diagonal cell: ${corner}.`)
    } else {
      T[i][j] = 1 + Math.min(corner, up, left)
      tones = { [`${i},${j}`]: 'look', [`${i - 1},${j - 1}`]: 'focus', [`${i - 1},${j}`]: 'focus', [`${i},${j - 1}`]: 'focus' }
      step(7, `${a} and ${b} differ. Replace ${a} (diagonal ${corner}), remove ${a} (above ${up}) or add ${b} (left ${left}). Take the smallest and add 1: ${T[i][j]}.`)
    }
  }
  let [i, j] = [m, n]
  const done: string[] = []
  at = undefined
  tones = { [`${m},${n}`]: 'look' }
  step(8, `The last cell says ${plural(T[m][n]!, 'change')}. Walk back to the first cell to see which ones.`)
  while (i || j) {
    const k = top.length
    const pair = (a: string, b: string, tone: Tone) => {
      top.push({ id: `x${k}`, text: a, tone })
      under.push({ id: `y${k}`, text: b, tone })
    }
    path[`${i},${j}`] = 'done'
    tones = {}
    const v = T[i][j]!
    const [a, b] = [x[i - 1], y[j - 1]]
    if (i && j && (a === b || v === T[i - 1][j - 1]! + 1)) {
      const same = a === b
      pair(a, b, same ? 'done' : 'look')
      if (!same) done.unshift(`replace ${a} by ${b}`)
      step(8, same ? `Both letters are ${a}. Keep it, and move diagonally.` : `This ${v} came from the diagonal, so replace ${a} by ${b}.`)
      i--
      j--
    } else if (i && v === T[i - 1][j]! + 1) {
      pair(a, '–', 'red')
      done.unshift(`remove ${a}`)
      step(8, `This ${v} came from above, so remove ${a}.`)
      i--
    } else {
      pair('–', b, 'move')
      done.unshift(`add ${b}`)
      step(8, `This ${v} came from the left, so add ${b}.`)
      j--
    }
  }
  path['0,0'] = 'done'
  step(8, done.length ? `${x} becomes ${y} with ${plural(done.length, 'change')}: ${done.join(', ')}.` : 'The words are the same, so no change is needed.')
  return frames
}

const topic: Topic<Pair, Sheet> = {
  slug: 'edit-distance',
  title: 'Edit distance',
  input: { kind: 'text', min: 1, max: 10, phoneMax: 7 },
  text: {
    fields: ['First word', 'Second word'],
    samples: [['CAT', 'CUT'], ['SUNDAY', 'SATURDAY'], ['RAIPUR', 'RAIPR'], ['HORSE', 'ROSE'], ['FOOD', 'MONEY'], ['ALGORITHM', 'LOGARITHM']],
    read(texts, max) {
      const [x, y] = texts.map(t => t.trim().toUpperCase())
      return [x, y].every(s => /^[A-Z0-9]+$/.test(s) && s.length <= max) ? { x, y } : `Use 1 to ${max} letters or digits in each word.`
    },
    show: ({ x, y }) => [x, y],
  },
  start: { x: 'KITTEN', y: 'SITTING' },
  legend: [['look', 'Now, or replaced'], ['focus', 'Made from'], ['done', 'Kept'], ['red', 'Removed'], ['move', 'Added']],
  pseudo: [
    'editDistance(x, y)',
    '  T[i][0] = i and T[0][j] = j',
    '  for each letter x[i]',
    '    for each letter y[j]',
    '      if x[i] = y[j]',
    '        T[i][j] = T[i-1][j-1]',
    '      else T[i][j] = 1 + the smallest of',
    '        diagonal, above and left',
    '  walk back from the last cell',
  ],
  tall: true,
  run,
  draw: drawSheet,
}
export default topic
