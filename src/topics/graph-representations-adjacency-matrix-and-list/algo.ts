import type { Box, Shape, Topic } from '../../engine/types.ts'
import { drawn, type GraphInput } from '../../engine/graphs.ts'
import { drawGrid, drawNet, film, type Net, network } from '../../engine/network.ts'
import { plural } from '../../engine/record.ts'

interface State extends Net { lists: string[][]; fresh: string[] }

function run(g: GraphInput) {
  const ids = g.nodes.map(n => n.id)
  const n = ids.length
  const matrix = ids.map(() => ids.map(() => 0))
  const lists = ids.map((): string[] => [])
  let now = -1
  /** Cells and list entries written in this step. */
  let cells: string[] = []
  let entries: string[] = []
  const { step, counts, frames } = film(g, ['Matrix cells', 'List entries'], () => ({
    node: id => ({ tone: now >= 0 && g.edges[now]?.includes(id) ? 'look' : 'idle' }),
    edge: (_a, _b, i) => (i === now ? 'look' : i < now ? 'done' : null),
    grid: { name: 'adjacency matrix', rows: ids, cols: ids, cells: matrix.map((row, r) => row.map((v, c) => ({ text: String(v), tone: cells.includes(`${r},${c}`) ? 'move' : v ? 'done' : 'dim' }))) },
  }))
  const extra: Pick<State, 'lists' | 'fresh'>[] = []
  const say = (line: number, note: string) => {
    step(line, note)
    extra.push({ lists: lists.map(l => l.slice()), fresh: entries.slice() })
  }
  counts['Matrix cells'] = n * n
  say(1, `Two ways to store the same graph. The matrix is a table with one row and one column for each of the ${n} nodes. Fill all ${n * n} cells with 0, which means “no edge”.`)
  say(2, 'The adjacency list keeps one list for each node. It will hold the neighbours of that node. At first every list is empty.')
  const put = (a: string, b: string) => {
    const [r, c] = [ids.indexOf(a), ids.indexOf(b)]
    return {
      cell() { matrix[r][c] = 1; cells.push(`${r},${c}`) },
      entry() { lists[r].push(b); entries.push(`${r},${lists[r].length - 1}`); counts['List entries']++ },
    }
  }
  g.edges.forEach(([a, b], i) => {
    now = i
    cells = []
    entries = []
    const both = g.directed ? [put(a, b)] : [put(a, b), put(b, a)]
    both.forEach(p => p.cell())
    say(4, `The edge ${a} to ${b}. Write 1 in row ${a}, column ${b}. ${g.directed ? `The edge goes one way, so row ${b}, column ${a} does not change.` : `The edge goes both ways, so also write 1 in row ${b}, column ${a}.`}`)
    cells = []
    both.forEach(p => p.entry())
    say(5, `Add ${b} to the list of ${a}${g.directed ? '.' : `, and ${a} to the list of ${b}.`}`)
  })
  now = g.edges.length
  cells = []
  entries = []
  say(6, `Done. The matrix uses ${n * n} cells, however few edges there are. The lists hold ${plural(counts['List entries'], 'entry').replace('entrys', 'entries')}, ${g.directed ? 'one' : 'two'} for each edge. To ask “is there an edge from ${ids[0]} to ${ids[1]}?”, the matrix needs one look. The list of ${ids[0]} has to be searched.`)
  return frames.map((f, i) => ({ ...f, state: { ...f.state, ...extra[i] } }))
}

function draw(s: State, box: Box): Shape[] {
  const n = s.nodes.length
  const wide = box.w > box.h * 1.6
  // Side by side on a wide picture. On a phone the lists go below the other two.
  const low = wide ? 0 : Math.min(box.h * 0.45, 20 + n * 21)
  const [w1, w2] = wide ? [box.w * 0.36, Math.min(box.w * 0.36, box.h * 1.05)] : [box.w * 0.45, box.w * 0.55]
  const top = box.h - low
  const area = wide ? { x: w1 + w2, y: 0, w: box.w - w1 - w2, h: box.h } : { x: 0, y: top, w: box.w, h: low }
  const pitch = Math.min(27, (area.h - 24) / n)
  const chip = Math.min(27, (area.w - 40) / Math.max(1, n - 1))
  const y0 = area.y + 20 + (wide ? (area.h - 24 - pitch * n) / 2 : 0)
  const x0 = area.x + (wide ? 14 : 70)
  return [
    ...drawNet(s, { x: 0, y: 0, w: w1, h: top }),
    ...drawGrid(s.grid!, { x: w1, y: 0, w: w2, h: top }),
    { id: 'lt', kind: 'text', x: x0 + 34, y: y0 - 8, tone: 'soft', text: 'adjacency list', size: 12.5 },
    ...s.lists.flatMap((list, r): Shape[] => {
      const y = y0 + (r + 0.5) * pitch
      return [
        { id: `l:${r}`, kind: 'text', x: x0, y, tone: 'ink', text: s.nodes[r].id, size: 14 },
        ...list.map((id, i): Shape => ({ id: `l:${r},${i}`, kind: 'box', x: x0 + 14 + (i + 0.5) * chip, y, w: chip - 3, h: pitch - 3, r: 4, tone: s.fresh.includes(`${r},${i}`) ? 'move' : 'idle', text: id, size: Math.min(13, pitch * 0.65) })),
      ]
    }),
  ]
}

const topic: Topic<GraphInput, State> = {
  ...network,
  slug: 'graph-representations-adjacency-matrix-and-list',
  title: 'Graph representations',
  input: { kind: 'graph', min: 2, max: 8, phoneMax: 6 },
  graph: { directed: 'choice' },
  start: drawn('A 8 20, B 60 4, C 14 90, D 62 60, E 96 98', 'A B, A C, B D, C D, D E'),
  legend: [['look', 'Edge being stored'], ['move', 'Just written'], ['done', 'Already stored']],
  pseudo: g => [
    'store(graph)',
    '  matrix = n rows of n zeros',
    '  list[v] = empty, for every node v',
    '  for each edge from a to b',
    g.directed ? '    matrix[a][b] = 1' : '    matrix[a][b] = 1, matrix[b][a] = 1',
    g.directed ? '    add b to list[a]' : '    add b to list[a], add a to list[b]',
    '  return matrix and list',
  ],
  run,
  draw,
}
export default topic
