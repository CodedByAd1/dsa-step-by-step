import type { Topic } from '../../engine/types.ts'
import { plural } from '../../engine/record.ts'
import { drawSearch, type Search, searcher } from '../../engine/search.ts'

/** The 16 places from left to right and top to bottom. 0 is the gap. */
export type Tiles = number[]
interface Spot { id: number; tiles: Tiles; moves: number; cost: number; came: number }
const home = (t: Tiles, i: number) => t[i] === i + 1
export const wrong = (t: Tiles) => t.filter((v, i) => v && !home(t, i)).length
const sides: [string, number, number][] = [['up', -1, 0], ['right', 0, 1], ['down', 1, 0], ['left', 0, -1]]
/** The boards after one move. A tile moves into the gap. */
export function moves(t: Tiles) {
  const gap = t.indexOf(0)
  return sides.flatMap(([, dr, dc]) => {
    const [r, c] = [Math.floor(gap / 4) + dr, (gap % 4) + dc]
    if (r < 0 || r > 3 || c < 0 || c > 3) return []
    const from = r * 4 + c
    const next = t.slice()
    next[gap] = t[from]
    next[from] = 0
    return [{ tile: t[from], tiles: next }]
  })
}
/** Half of all boards can never be solved. Each swap of two tiles changes the side, and so does each step of the gap. */
export function solvable(t: Tiles) {
  let swaps = 0
  t.forEach((v, i) => t.slice(i + 1).forEach(w => { if (v && w && v > w) swaps++ }))
  return (swaps + Math.floor(t.indexOf(0) / 4)) % 2 === 1
}

/** Splits open boards until the goal appears. Tells how many were split, or stops when there are too many. */
function solve(start: Tiles, most: number, on: { split?(q: Spot, open: Spot[]): void; made?(kid: Spot, q: Spot, tile: number): number } = {}) {
  let open: Spot[] = [{ id: 0, tiles: start, moves: 0, cost: wrong(start), came: 0 }]
  const seen = new Set([start.join()])
  for (let split = 0; split < most; split++) {
    const q = open.reduce((a, b) => (b.cost < a.cost || (b.cost === a.cost && b.moves > a.moves) ? b : a))
    on.split?.(q, open)
    open = open.filter(x => x !== q)
    for (const { tile, tiles } of moves(q.tiles)) {
      if (seen.has(tiles.join())) continue
      seen.add(tiles.join())
      const kid: Spot = { id: 0, tiles, moves: q.moves + 1, cost: q.moves + 1 + wrong(tiles), came: tile }
      kid.id = on.made?.(kid, q, tile) ?? 0
      if (!wrong(tiles)) return kid
      open.push(kid)
    }
  }
  return null
}

function run(start: Tiles) {
  let shown = start
  let came = 0
  const s = searcher(['Tree nodes', 'Boards split'], () => [
    { id: 'board', title: `${plural(wrong(shown), 'tile')} not in place`, cells: [0, 1, 2, 3].map(r => shown.slice(r * 4, r * 4 + 4).map((v, c) => (v ? { text: String(v), tone: v === came ? 'move' as const : home(shown, r * 4 + c) ? 'done' as const : 'idle' as const } : { text: '', open: true }))) },
  ])
  const { step, counts, add, light, nodes } = s
  const root = add('', -1, 'idle', String(wrong(start)))
  counts['Tree nodes']++
  step(0, `Slide tiles into the gap until they stand in order from 1 to 15, with the gap at the end. ${plural(wrong(start), 'tile')} ${wrong(start) === 1 ? 'is' : 'are'} not in place, so at least ${plural(wrong(start), 'move')} ${wrong(start) === 1 ? 'is' : 'are'} needed.`)
  if (!wrong(start)) {
    root.tone = 'done'
    step(5, 'Every tile is in place already.')
    return s.end()
  }
  const end = solve(start, Infinity, {
    split(q, open) {
      for (const n of nodes) if (n.tone === 'look') n.tone = 'dim'
      nodes[q.id].tone = 'look'
      light(q.id)
      shown = q.tiles
      came = 0
      counts['Boards split']++
      step(3, `${open.length > 1 ? `Of the ${open.length} open boards, take the one with the smallest cost, ${q.cost}.` : `One board is open. Its cost is ${q.cost}.`} Slide each tile next to the gap in turn${q.came ? `, but not ${q.came}, which just moved` : ''}.`)
    },
    made(kid, q, tile) {
      const node = add(String(tile), q.id, 'move', String(kid.cost))
      counts['Tree nodes']++
      light(node.id)
      shown = kid.tiles
      came = tile
      const left = wrong(kid.tiles)
      if (left) step(6, `Slide ${tile}. That makes ${plural(kid.moves, 'move')}, and ${plural(left, 'tile')} ${left === 1 ? 'is' : 'are'} not in place. So its cost is ${kid.moves} + ${left} = ${kid.cost}.`)
      node.tone = left ? 'idle' : 'done'
      return node.id
    },
  })!
  const way: number[] = []
  for (let i = end.id; i > 0; i = nodes[i].parent) {
    way.unshift(Number(nodes[i].text))
    nodes[i].tone = 'done'
  }
  came = 0
  step(5, `Slide ${way.at(-1)}, and every tile is in place. The ${plural(way.length, 'move')}: ${way.join(', ')}. No open board has a smaller cost, so there is no shorter way.`)
  return s.end()
}

const topic: Topic<Tiles, Search> = {
  slug: '15-puzzle',
  title: '15-puzzle',
  input: { kind: 'text', min: 1, max: 16, phoneMax: 8 },
  text: {
    fields: ['Four rows, 0 is the gap'],
    samples: [
      ['1 2 3 4 / 5 6 0 8 / 9 10 7 11 / 13 14 15 12'], ['1 2 3 4 / 5 0 7 8 / 9 6 10 12 / 13 14 11 15'], ['1 2 0 4 / 5 6 3 7 / 9 10 11 8 / 13 14 15 12'],
      ['0 2 3 4 / 1 5 7 8 / 9 6 10 11 / 13 14 15 12'], ['1 2 3 4 / 5 10 6 8 / 9 0 7 12 / 13 14 11 15'], ['1 2 3 4 / 6 7 0 8 / 5 9 10 12 / 13 14 11 15'],
    ],
    read([text], max) {
      const t = text.split(/[\s,/]+/).filter(Boolean)
      if (t.length !== 16) return `Enter 16 numbers, four in each row. You have ${t.length}.`
      if (new Set(t.map(Number)).size < 16 || t.some(v => !/^\d{1,2}$/.test(v) || Number(v) > 15)) return 'Use each number from 0 to 15 once. 0 is the gap.'
      const tiles = t.map(Number)
      if (!solvable(tiles)) return 'This board can never be solved. That is true for half of all boards. Swap any two tiles.'
      return wrong(tiles) && !solve(tiles, max) ? 'This board needs a tree that is too large to show. Start with one that is closer to the goal.' : tiles
    },
    show: t => [[0, 4, 8, 12].map(i => t.slice(i, i + 4).join(' ')).join(' / ')],
  },
  start: [1, 2, 3, 4, 5, 6, 0, 8, 9, 10, 7, 11, 13, 14, 15, 12],
  legend: [['idle', 'Open'], ['look', 'Being split'], ['move', 'Tile that moved'], ['dim', 'Finished'], ['done', 'Way, or in place']],
  pseudo: [
    'solve(board)',
    '  open = {board}',
    '  repeat',
    '    q = open board with the smallest cost',
    '    for each tile next to the gap',
    '      if sliding it solves the board, stop',
    '      cost = moves + tiles not in place',
    '      add the new board to open',
  ],
  tall: true,
  run,
  draw: drawSearch,
}
export default topic
