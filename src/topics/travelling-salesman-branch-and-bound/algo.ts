import type { Topic } from '../../engine/types.ts'
import { drawn, type GraphInput } from '../../engine/graphs.ts'
import { far, names } from '../../engine/network.ts'
import { plural } from '../../engine/record.ts'
import { drawSearch, type Search, searcher } from '../../engine/search.ts'

type M = number[][]
interface Spot { id: number; way: number[]; bound: number; m: M }

function run(g: GraphInput) {
  const towns = g.nodes.map(p => p.id)
  const n = towns.length
  const first: M = towns.map((a, i) => towns.map((b, j) => (i === j ? Infinity : g.edges.find(e => e.includes(a) && e.includes(b))?.[2] ?? Infinity)))
  let shown: { m: M; way: number[]; at?: [number, number] } = { m: first, way: [0] }
  const label = (way: number[]) => way.map(i => towns[i]).join(', ')
  let over = false
  const s = searcher(['Tree nodes', 'Best trip'], () => {
    const { m, way, at } = shown
    // A row is used up when its town was left, and a column when its town was entered.
    const left = new Set(way.slice(0, -1))
    const entered = new Set(way.slice(1))
    return [{
      id: 'm', title: over ? `way: ${label([...way, 0])}` : `way: ${label(way)}`, rows: towns, cols: towns,
      cells: m.map((row, i) => row.map((v, j) => {
        const gone = left.has(i) || entered.has(j)
        return { text: gone ? '' : far(v), tone: at?.[0] === i && at[1] === j ? 'look' as const : gone ? 'sheet' as const : v === 0 ? 'focus' as const : 'dim' as const }
      })),
    }]
  })
  const { step, counts, add, light, nodes } = s
  /** Takes the smallest number out of each row and then out of each column that is still needed. Returns their sum. */
  const reduce = (m: M, way: number[]) => {
    const rows = towns.map((_, i) => i).filter(i => !way.slice(0, -1).includes(i))
    const cols = towns.map((_, j) => j).filter(j => !way.slice(1).includes(j))
    const out = rows.map(i => Math.min(...cols.map(j => m[i][j])))
    rows.forEach((i, k) => cols.forEach(j => { m[i][j] -= out[k] < Infinity ? out[k] : 0 }))
    const more = cols.map(j => Math.min(...rows.map(i => m[i][j])))
    cols.forEach((j, k) => rows.forEach(i => { m[i][j] -= more[k] < Infinity ? more[k] : 0 }))
    return { rows: out, cols: more, sum: [...out, ...more].reduce((a, b) => a + b, 0) }
  }
  step(0, `Start at ${towns[0]}, visit every town once and come back. The table shows the length of each road, from the town of the row to the town of the column. Which trip is the shortest?`)
  const start = first.map(r => r.slice())
  const cut = reduce(start, [0])
  const root: Spot = { id: add(towns[0], -1, 'look', far(cut.sum)).id, way: [0], bound: cut.sum, m: start }
  counts['Tree nodes']++
  if (cut.sum === Infinity) {
    nodes[root.id].tone = 'red'
    const alone = towns[cut.rows.indexOf(Infinity)]
    step(1, `${alone} has no road at all, so there is no round trip.`)
    return s.end()
  }
  shown = { m: start, way: [0] }
  step(1, `Every town must be left once, so take the smallest number out of each row: ${cut.rows.join(' + ')}. Then the same for each column: ${cut.cols.join(' + ')}. So each trip is at least ${cut.sum} long.`)
  let live: Spot[] = [root]
  let best: Spot | null = null
  const limit = () => best?.bound ?? Infinity
  for (;;) {
    const good = live.filter(q => q.bound < limit())
    if (!good.length) break
    const q = good.reduce((a, b) => (b.bound < a.bound || (b.bound === a.bound && b.way.length > a.way.length) ? b : a))
    live = live.filter(x => x !== q)
    light(q.id)
    nodes[q.id].tone = 'look'
    shown = { m: q.m, way: q.way }
    const i = q.way.at(-1)!
    const open = towns.map((_, j) => j).filter(j => !q.way.includes(j))
    step(3, `${good.length > 1 ? `Of the ${good.length} open nodes, take the one with the smallest bound, ${q.bound}.` : `Only one node is open. Its bound is ${q.bound}.`} The way so far is ${label(q.way)}. Next could be ${names(open.map(j => towns[j]))}.`)
    for (const j of open) {
      const way = [...q.way, j]
      const m = q.m.map(r => r.slice())
      const road = m[i][j]
      const complete = way.length === n
      if (!complete) m[j][0] = Infinity
      const less = road === Infinity ? null : reduce(m, way)
      const bound = less ? q.bound + road + less.sum : Infinity
      const node = add(towns[j], q.id, 'move', far(bound))
      counts['Tree nodes']++
      light(node.id)
      shown = less ? { m, way } : { m: q.m, way: q.way, at: [i, j] }
      if (bound === Infinity) {
        node.tone = 'red'
        step(5, `Go to ${towns[j]}. ${less ? 'After that, some town has no road left that could be used.' : `There is no road from ${towns[i]} to ${towns[j]}.`} Close this node.`)
        continue
      }
      const sum = `${q.bound}, plus ${road} in the table${less!.sum ? `, plus ${less!.sum} that can be taken out again` : ''}, is ${bound}.`
      if (complete && bound < limit()) {
        if (best) nodes[best.id].tone = 'red'
        best = { id: node.id, way, bound, m }
        counts['Best trip'] = bound
        node.tone = 'done'
        step(6, `Go to ${towns[j]}: ${sum} All towns are visited, and the way home is already counted. ${label([...way, 0])} is the best trip so far.`)
        continue
      }
      const closed = bound >= limit()
      step(closed ? 7 : 5, `Go to ${towns[j]}: ${sum} ${closed ? `The best trip has ${limit()}, so close this node.` : `Every trip that begins with ${label(way)} is at least that long.`}`)
      node.tone = closed ? 'red' : 'idle'
      if (!closed) live.push({ id: node.id, way, bound, m })
    }
    nodes[q.id].tone = 'dim'
    const out = live.filter(x => x.bound >= limit())
    if (out.length) {
      out.forEach(x => { nodes[x.id].tone = 'red' })
      live = live.filter(x => !out.includes(x))
      light(best!.id)
      shown = { m: best!.m, way: best!.way }
      step(7, `The best trip has a length of ${limit()}. ${out.length > 1 ? `${out.length} open nodes have bounds that are not smaller, so close them.` : `One open node has a bound of ${out[0].bound}, so close it.`}`)
    }
  }
  if (!best) {
    step(8, 'Every node is closed, so no round trip visits all towns once. Add more roads.')
    return s.end()
  }
  light(best.id)
  over = true
  shown = { m: best.m, way: best.way }
  let whole = 0
  for (let k = 0, below = 1; k < n; k++) { whole += below; below *= n - 1 - k }
  step(8, `No open node can beat ${best.bound}. The shortest round trip is ${label([...best.way, 0])}, with a length of ${best.bound}. Only ${plural(counts['Tree nodes'], 'node')} of ${whole} had to be looked at.`)
  return s.end()
}

const topic: Topic<GraphInput, Search> = {
  slug: 'travelling-salesman-branch-and-bound',
  title: 'Travelling salesman: branch and bound',
  input: { kind: 'graph', min: 3, max: 6, phoneMax: 5 },
  graph: { number: 'length', shape: 'complete' },
  start: drawn('A 6 6, B 94 6, C 6 94, D 94 94', 'A B 10, A C 15, A D 20, B C 35, B D 25, C D 30'),
  legend: [['idle', 'Open'], ['look', 'Being split'], ['move', 'New'], ['red', 'Closed'], ['done', 'Best trip']],
  pseudo: [
    'shortestTrip(distance)',
    '  open = {start}, bound = reduce(table)',
    '  while an open node has bound < best',
    '    q = open node with the smallest bound',
    '    for each town t that is not visited',
    '      bound = q + road to t + reduce(table)',
    '      if all are visited, best = min of both',
    '      if its bound >= best, close it',
    '  return best',
  ],
  tall: true,
  run,
  draw: drawSearch,
}
export default topic
