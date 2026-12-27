import type { Topic } from '../../engine/types.ts'
import { names } from '../../engine/network.ts'
import { plural, recorder } from '../../engine/record.ts'
import { chess, drawSquares, field, squareAt, type Squares } from '../../engine/squares.ts'

export interface Tour { n: number; from: [row: number, col: number] }
const jumps = [[-2, 1], [-1, 2], [1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1]]

type Field = [number, number]
/** Each move goes to the field with the fewest ways on. Where two are equal, the first in `order` wins. Returns null if the knight gets stuck. */
function walk(n: number, from: Field, order: number[][]) {
  const path = [from]
  const seen = new Set([String(from)])
  const free = ([r, c]: Field) => order.map(([dr, dc]): Field => [r + dr, c + dc]).filter(([a, b]) => a >= 0 && a < n && b >= 0 && b < n && !seen.has(String([a, b])))
  const choices: { at: Field; ways: number }[][] = []
  while (path.length < n * n) {
    const list = free(path.at(-1)!).map(at => ({ at, ways: free(at).length })).sort((p, q) => p.ways - q.ways)
    if (!list.length) return null
    choices.push(list)
    path.push(list[0].at)
    seen.add(String(list[0].at))
  }
  return { path, choices }
}
/** Among 16 orders there is always one that never gets stuck, for every field of the boards from 5 to 8. The tests try them all. */
export function tour({ n, from }: Tour) {
  for (let k = 0; k < 16; k++) {
    const order = [...jumps.slice(k % 8), ...jumps.slice(0, k % 8)]
    const way = walk(n, from, k < 8 ? order : order.reverse())
    if (way) return way
  }
  return null
}

function run(input: Tour) {
  const { n, from } = input
  const { path, choices } = tour(input)!
  let k = 0
  let over = false
  const { step, counts, frames } = recorder(['Moves'], (): Squares => {
    const been = new Map(path.slice(0, k + 1).map((p, i) => [String(p), i + 1]))
    const open = new Set((choices[k] ?? []).map(o => String(o.at)))
    return {
      named: true,
      path: path.slice(0, k + 1),
      rows: [],
      cells: Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => {
        const at = `${r},${c}`
        const i = been.get(at)
        if (!over && i === k + 1) return { text: '♞', tone: 'look' }
        return { text: i ? String(i) : undefined, tone: over ? 'done' : i ? 'focus' : open.has(at) ? 'move' : chess(r, c) }
      })),
    }
  })
  step(0, `A knight moves two fields in one direction and one to the side. Starting at ${field(...from)}, it should visit all ${n * n} fields exactly once.`)
  for (const [first, ...others] of choices) {
    const here = field(...path[k++])
    counts.Moves++
    step(5, `Go from ${here} to ${field(...first.at)}${k === n * n - 1 ? ', the last free field.' : others.length ? `. It has ${plural(first.ways, 'way')} on, the fewest. ${others.length > 3 ? `The others have ${others[0].ways}${others[0].ways < others.at(-1)!.ways ? ` to ${others.at(-1)!.ways}` : ''}.` : `${names(others.map(q => `${field(...q.at)} has ${q.ways}`))}.`}` : `, the only field in reach. From there, ${plural(first.ways, 'way')} ${first.ways === 1 ? 'goes' : 'go'} on.`}`)
  }
  over = true
  step(1, `The knight visited all ${n * n} fields with ${plural(counts.Moves, 'move')}, and never got stuck. Without the rule of the fewest ways on, it would often have to go back thousands of times.`)
  return frames
}

const topic: Topic<Tour, Squares> = {
  slug: 'knights-tour',
  title: "Knight's tour",
  input: { kind: 'text', min: 5, max: 8, phoneMax: 8 },
  text: {
    fields: ['Size of the board', 'Start field'],
    samples: [['5', 'A1'], ['6', 'C3'], ['8', 'A1'], ['5', 'C3'], ['7', 'D4'], ['8', 'E4']],
    read([size, start], max) {
      const n = /^\s*\d\s*$/.test(size) ? Number(size) : 0
      if (n < 5 || n > max) return `Choose a size from 5 to ${max}. On smaller boards there is no such tour.`
      const m = /^\s*([A-H])\s*([1-8])\s*$/i.exec(start)
      const [r, c] = m ? [Number(m[2]) - 1, m[1].toUpperCase().charCodeAt(0) - 65] : [9, 9]
      if (r >= n || c >= n) return `Write the start field as a letter and a number, from A1 to ${field(n - 1, n - 1)}.`
      return n % 2 && (r + c) % 2 ? `From ${field(r, c)} no tour can exist. This board has one more field of the other colour, and the knight changes the colour with each move.` : { n, from: [r, c] }
    },
    show: ({ n, from }) => [String(n), field(...from)],
  },
  start: { n: 5, from: [0, 0] },
  legend: [['look', 'The knight'], ['move', 'In reach'], ['focus', 'Visited'], ['done', 'Complete tour']],
  pseudo: [
    'tour(field)',
    '  if all fields are visited, return true',
    '  next = free fields a knight can reach',
    '  sort next by their ways on, fewest first',
    '  for each field f in next',
    '    go to f',
    '    if tour(f), return true',
    '    go back',
    '  return false',
  ],
  tall: true,
  run,
  draw: drawSquares,
  tap({ n }, state, box, x, y) {
    const hit = squareAt(state, box, x, y)
    return hit && !(n % 2 && (hit[0] + hit[1]) % 2) ? { n, from: hit } : null
  },
  tapHint: 'Tap a field to start there.',
}
export default topic
