import type { Box, Shape, Tone, Topic } from '../../engine/types.ts'
import { drawn, type GraphInput } from '../../engine/graphs.ts'
import { drawGrid, drawNet, far, film, type Net, names } from '../../engine/network.ts'

function run(g: GraphInput) {
  const home = g.nodes[0].id
  const towns = g.nodes.slice(1).map(p => p.id)
  const n = towns.length
  const roads = new Map(g.edges.flatMap(([a, b, w], i) => [[`${a} ${b}`, { w, i }], [`${b} ${a}`, { w, i }]] as const))
  const way = (a: string, b: string) => roads.get(`${a} ${b}`)?.w ?? Infinity
  const inside = (set: number) => towns.filter((_, i) => set & (1 << i))
  const size = (set: number) => inside(set).length
  const sets = Array.from({ length: (1 << n) - 1 }, (_, i) => i + 1).sort((a, b) => size(a) - size(b) || (inside(a).join() < inside(b).join() ? -1 : 1))
  const T = sets.map(() => towns.map(() => undefined as number | undefined))
  const from = sets.map(() => towns.map(() => -1))
  const row = (set: number) => sets.indexOf(set)
  /** The towns of the best way from home that ends at town e. */
  const trip = (set: number, e: number): string[] => {
    const c = from[row(set)][e]
    return [...(c < 0 ? [home] : trip(set & ~(1 << e), c)), towns[e]]
  }
  let now: { set: number; e: number } | null = null
  let sources: string[] = []
  let line: string[] = []
  let over = false
  let answer = ''
  const { step, counts, frames } = film(g, ['Cells filled', 'Sums compared'], () => {
    const used = new Set(line.slice(1).map((b, k) => roads.get(`${line[k]} ${b}`)!.i))
    return {
      node: id => ({ tone: over ? 'done' : id === home ? 'move' : now && towns[now.e] === id ? 'look' : now && inside(now.set).includes(id) ? 'focus' : 'idle' }),
      edge: (_a, _b, i) => ({ tone: used.has(i) ? (over ? 'done' : 'look') : null, text: String(g.edges[i][2]) }),
      grid: {
        name: `cheapest way from ${home}: visit a column, end in a row`, most: [46, 34], at: now ? [now.e, row(now.set)] : undefined,
        rows: towns, cols: sets.map(s => inside(s).join('')),
        cells: towns.map((_, e) => sets.map((s, c) => {
          const v = T[c][e]
          const tone: Tone = answer === `${c},${e}` ? 'done' : now && c === row(now.set) && e === now.e ? 'look' : sources.includes(`${c},${e}`) ? 'focus' : 'dim'
          return !(s & (1 << e)) ? { text: '', tone: 'sheet' as const } : v === undefined ? { text: '', open: true } : { text: far(v), tone }
        })),
      },
    }
  })
  step(0, `Start at ${home}, visit every town once and come back. Which round trip is the shortest? There are ${n + 1} towns, so trying all orders means ${Array.from({ length: n }, (_, i) => i + 1).reduce((a, b) => a * b, 1)} trips.`)
  for (const set of sets) towns.forEach((town, e) => {
    if (!(set & (1 << e))) return
    now = { set, e }
    counts['Cells filled']++
    const rest = set & ~(1 << e)
    if (!rest) {
      T[row(set)][e] = way(home, town)
      line = way(home, town) < Infinity ? [home, town] : []
      sources = []
      step(1, line.length ? `Straight from ${home} to ${town}: ${way(home, town)}.` : `There is no road from ${home} to ${town}, so write ∞.`)
      return
    }
    const options = towns.flatMap((c, i) => (rest & (1 << i) ? [{ c, i, before: T[row(rest)][i]!, last: way(c, town) }] : []))
    counts['Sums compared'] += options.length
    const best = options.reduce((p, q) => (q.before + q.last < p.before + p.last ? q : p))
    const cost = best.before + best.last
    T[row(set)][e] = cost
    from[row(set)][e] = best.i
    sources = options.map(o => `${row(rest)},${o.i}`)
    line = cost < Infinity ? trip(set, e) : []
    step(5, `Visit ${names(inside(rest))}, then end at ${town}. ${options.map(o => `Through ${o.c}: ${far(o.before)} + ${far(o.last)} = ${far(o.before + o.last)}.`).join(' ')} ${cost === Infinity ? 'No way exists yet.' : options.length > 1 ? `Keep ${cost}.` : ''}`.trim())
  })
  const all = (1 << n) - 1
  const ends = towns.map((c, i) => ({ c, i, before: T[row(all)][i]!, last: way(c, home) }))
  counts['Sums compared'] += n
  const best = ends.reduce((p, q) => (q.before + q.last < p.before + p.last ? q : p))
  const total = best.before + best.last
  now = null
  sources = ends.map(o => `${row(all)},${o.i}`)
  line = total < Infinity ? [...trip(all, best.i), home] : []
  step(7, `Every town was visited. Now add the way home to ${home}. ${ends.map(o => `From ${o.c}: ${far(o.before)} + ${far(o.last)} = ${far(o.before + o.last)}.`).join(' ')}`)
  sources = []
  if (total === Infinity) {
    step(8, 'Every sum is ∞, so no round trip visits all towns once. Add more roads.')
    return frames
  }
  over = true
  answer = `${row(all)},${best.i}`
  step(8, `The shortest round trip is ${line.join(', ')}, with a length of ${total}. The table remembered where each way came from, so we can read the order back.`)
  return frames
}

function draw(s: Net, box: Box): Shape[] {
  const all = { x: 0, y: 0, w: box.w, h: box.h }
  const grid = s.grid!
  const need = Math.max((grid.cols.length + 1) * 33 + 6, grid.name!.length * 6.6)
  if (box.w - need > 240) return [...drawNet(s, { ...all, w: box.w - need }), ...drawGrid(grid, { ...all, x: box.w - need, w: need })]
  const high = Math.min(box.h * 0.52, 24 + (grid.rows.length + 1) * 27)
  return [...drawNet(s, { ...all, h: box.h - high }), ...drawGrid(grid, { ...all, y: box.h - high, h: high })]
}

const topic: Topic<GraphInput, Net> = {
  slug: 'travelling-salesman-held-karp',
  title: 'Travelling salesman: Held-Karp',
  input: { kind: 'graph', min: 3, max: 5, phoneMax: 4 },
  graph: { number: 'length', shape: 'complete' },
  start: drawn('A 6 6, B 94 6, C 6 94, D 94 94', 'A B 10, A C 15, A D 20, B C 35, B D 25, C D 30'),
  legend: [['move', 'Start'], ['focus', 'On the way'], ['look', 'Last town, best way to it'], ['done', 'Shortest trip']],
  pseudo: [
    'heldKarp(distance)',
    '  T[{e}][e] = way from the start to e',
    '  for size = 2 to n - 1',
    '    for each set S with that many towns',
    '      for each last town e in S',
    '        T[S][e] = min over each c before e',
    '            of T[S without e][c] + way c to e',
    '  tour = min of T[all][e] + way home',
    '  follow the kept towns back',
  ],
  tall: true,
  run,
  draw,
}
export default topic
