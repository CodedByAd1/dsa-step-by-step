import type { Box, Shape, Tone, Topic } from '../../engine/types.ts'
import { drawGrid, type Grid } from '../../engine/network.ts'
import { parseNumbers } from '../../engine/parse.ts'
import { pickInt } from '../../engine/random.ts'
import { plural, recorder } from '../../engine/record.ts'
import { letter, span, split } from '../../engine/table.ts'
import { drawTree, type TreeDot } from '../../engine/tree.ts'

/** How often each key is searched for, and how often a search ends in each gap: before the first key, between two keys, and after the last. */
export interface Searches { hits: number[]; misses: number[] }
interface State { grid: Grid; dots: TreeDot[]; columns: number }

function run({ hits, misses }: Searches) {
  const n = hits.length
  /** T[i][j] is the cost for the keys from i up to, but not including, j. */
  const T: number[][] = Array.from({ length: n + 1 }, () => Array(n + 1).fill(Infinity))
  const root: number[][] = Array.from({ length: n + 1 }, () => Array(n + 1).fill(-1))
  let tones: Record<string, Tone> = {}
  let at: [number, number] | undefined
  let shown: [number, number, number] | null = null
  let over = false

  /** The best tree for the keys i to j - 1, with r on top if it is given. */
  const grow = (i: number, j: number, depth = 0, parent?: string, r = root[i][j]): TreeDot[] => (i >= j ? [] : [
    { id: letter(r), text: letter(r), tag: `${hits[r]} × ${depth + 1}`, order: r, depth, parent, tone: over ? 'done' : depth ? (r < shown![2] ? 'focus' : 'move') : 'look' },
    ...grow(i, r, depth + 1, letter(r)), ...grow(r + 1, j, depth + 1, letter(r)),
  ])
  const { step, counts, frames } = recorder(['Roots tried'], (): State => ({
    grid: {
      name: 'cheapest tree, from row to column', at, most: [58, 36],
      rows: hits.map((_, i) => letter(i)), cols: hits.map((_, i) => letter(i)),
      cells: hits.map((_, i) => hits.map((_, c) => {
        const v = T[i][c + 1]
        return c < i ? { text: '', tone: 'sheet' } : v === Infinity ? { text: '', open: true } : { text: String(v), tone: tones[`${i},${c}`] ?? 'dim', mark: letter(root[i][c + 1]) }
      })),
    },
    dots: shown ? grow(shown[0], shown[1], 0, undefined, shown[2]) : [],
    columns: n,
  }))

  const missing = misses.some(Boolean)
  step(0, `Keys ${span(0, n - 1)} are searched ${hits.join(', ')} times${missing ? `, and searches for missing keys end in the gaps ${misses.join(', ')} times` : ''}. A key on level 1 costs 1 look, on level 2 it costs 2. Which search tree needs the fewest looks?`)
  for (let i = 0; i <= n; i++) T[i][i] = 0
  for (let length = 1; length <= n; length++) for (let i = 0; i + length <= n; i++) {
    const j = i + length
    const total = hits.slice(i, j).reduce((a, b) => a + b, 0) + misses.slice(i, j + 1).reduce((a, b) => a + b, 0)
    at = [i, j - 1]
    for (let r = i; r < j; r++) {
      const cost = T[i][r] + T[r + 1][j] + total
      const old = T[i][j]
      counts['Roots tried']++
      if (cost < old) {
        T[i][j] = cost
        root[i][j] = r
      }
      shown = [i, j, r]
      tones = { [`${i},${j - 1}`]: 'look', ...(r > i && { [`${i},${r - 1}`]: 'focus' as const }), ...(r + 1 < j && { [`${r + 1},${j - 1}`]: 'move' as const }) }
      const line = cost < old ? 7 : 6
      if (length === 1) step(line, `Only ${letter(r)}: ${total} ${total === 1 ? 'search' : 'searches'}, one look each. The cost is ${cost}.`)
      else step(line, `Keys ${span(i, j - 1)} with ${letter(r)} on top. Left part ${T[i][r]}, right part ${T[r + 1][j]}, and all ${total} searches look at ${letter(r)}: ${T[i][r]} + ${T[r + 1][j]} + ${total} = ${cost}. ${old === Infinity ? 'Write it down.' : cost < old ? `Better than ${old}.` : `Not better than ${old}.`}`)
    }
  }
  over = true
  at = undefined
  shown = [0, n, root[0][n]]
  tones = { [`0,${n - 1}`]: 'done' }
  const all = [...hits, ...misses].reduce((a, b) => a + b, 0)
  step(8, `The best tree has ${letter(root[0][n])} on top. All ${all} searches together need ${plural(T[0][n], 'look')}, about ${(T[0][n] / all).toFixed(1)} each. The small letters in the table are the best roots.`)
  return frames
}

function draw(s: State, box: Box): Shape[] {
  const [table, tree] = split(box, s.grid, box.h * 0.48, 0.44)
  const levels = Math.max(2, ...s.dots.map(d => d.depth))
  return [...drawGrid(s.grid, table), ...drawTree(s.dots, { ...tree, h: tree.h - 8 }, { columns: s.columns, levels, largest: 16 })]
}

const topic: Topic<Searches, State> = {
  slug: 'optimal-binary-search-tree',
  title: 'Optimal binary search tree',
  input: { kind: 'text', min: 1, max: 7, phoneMax: 5 },
  text: {
    fields: ['Searches for each key', 'Misses per gap (optional)'],
    samples: [['34 8 50', ''], ['4 2 6 3', ''], ['3 3 1 1', '2 3 1 1 1'], ['1 2 4 8 16', ''], ['5 5 5 5 5 5 5', ''], ['15 10 5 10 20', '5 10 5 5 5 10']],
    read([keys, gaps], max) {
      const hits = parseNumbers(keys, 1, max)
      if (typeof hits === 'string') return hits
      const misses = gaps.trim() ? gaps.trim().split(/[\s,;]+/) : hits.concat(0).map(() => '0')
      if (misses.some(v => !/^\d{1,2}$/.test(v))) return 'For the misses, use whole numbers from 0 to 99, or leave the box empty.'
      if (misses.length !== hits.length + 1) return `${plural(hits.length, 'key')} ${hits.length === 1 ? 'has' : 'have'} ${hits.length + 1} gaps around ${hits.length === 1 ? 'it' : 'them'}, but there are ${misses.length} numbers for the misses.`
      return { hits, misses: misses.map(Number) }
    },
    show: ({ hits, misses }) => [hits.join(' '), misses.some(Boolean) ? misses.join(' ') : ''],
    make: n => ({ hits: Array.from({ length: n }, () => pickInt(1, 30)), misses: Array(n + 1).fill(0) }),
    size: ({ hits }) => hits.length,
  },
  start: { hits: [4, 2, 6, 3], misses: [0, 0, 0, 0, 0] },
  legend: [['look', 'Root being tried'], ['focus', 'Left part'], ['move', 'Right part'], ['done', 'Best tree']],
  pseudo: [
    'optimalTree(searches)',
    '  a part without keys costs 0',
    '  for length = 1 to n',
    '    for each run of keys i to j',
    '      total = all searches in i to j',
    '      for each root r from i to j',
    '        cost = left + right + total',
    '        if it is less, keep it and r',
    '  build the tree from the kept roots',
  ],
  tall: true,
  run,
  draw,
}
export default topic
