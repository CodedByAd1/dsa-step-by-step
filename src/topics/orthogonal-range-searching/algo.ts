import { names } from '../../engine/network.ts'
import { type Cut, drawPlane, isIn, meet, type P, type Plane, windowing, windowZone, type Window, write } from '../../engine/plane.ts'
import { plural, recorder } from '../../engine/record.ts'
import { letter } from '../../engine/table.ts'
import type { Tone, Topic } from '../../engine/types.ts'

interface Node { i: number; axis: 0 | 1; depth: number; order: number; low: P; high: P; parent?: Node; kids: Node[]; all: number[] }

function run(input: Window) {
  const { points, low, high } = input
  const nodes: Node[] = []
  const tones = new Map<number, Tone>()
  let levels = 0
  let asking = false
  let region: Node | null = null
  const skipped: Node[] = []
  const { step, counts, frames } = recorder(['Points checked', 'Parts skipped', 'Parts taken whole'], (): Plane => ({
    spots: points.map((p, i) => ({ p, name: letter(i), tone: tones.get(i) ?? 'idle' })),
    zones: [
      ...skipped.map(n => ({ id: `skip${n.i}`, low: n.low, high: n.high, tone: 'dim' as const, alpha: 0.9 })),
      ...(asking ? [windowZone(input)] : []),
      ...(region ? [{ id: 'region', low: region.low, high: region.high, tone: 'move' as const, line: true, width: 4 }] : []),
    ],
    cuts: nodes.filter(n => n.depth < levels).map((n): Cut => {
      const v = points[n.i][n.axis]
      const [from, to]: P[] = n.axis ? [[n.low[0], v], [n.high[0], v]] : [[v, n.low[1]], [v, n.high[1]]]
      return { id: letter(n.i), from, to, tone: n.depth === levels - 1 && !asking ? 'move' : 'soft', width: n.depth === levels - 1 && !asking ? 3 : 1.5 }
    }),
    tree: {
      columns: points.length, levels: Math.floor(Math.log2(points.length)),
      nodes: nodes.filter(n => n.depth < levels).map(n => ({ id: letter(n.i), text: letter(n.i), order: n.order, depth: n.depth, parent: n.parent && letter(n.parent.i), tone: tones.get(n.i) ?? 'idle' })),
    },
  }))
  const build = (ids: number[], depth: number, low: P, high: P, from: number, parent?: Node): Node[] => {
    if (!ids.length) return []
    const axis = (depth % 2) as 0 | 1
    const sorted = [...ids].sort((a, b) => points[a][axis] - points[b][axis] || a - b)
    const mid = Math.floor(sorted.length / 2)
    const n: Node = { i: sorted[mid], axis, depth, order: from + mid, low, high, parent, kids: [], all: ids }
    nodes.push(n)
    const v = points[n.i][axis]
    n.kids = [
      ...build(sorted.slice(0, mid), depth + 1, low, high.map((h, k) => (k === axis ? v : h)) as P, from, n),
      ...build(sorted.slice(mid + 1), depth + 1, low.map((l, k) => (k === axis ? v : l)) as P, high, from + mid + 1, n),
    ]
    return [n]
  }
  const [root] = build(points.map((_, i) => i), 0, [0, 0], [100, 100], 0)
  nodes.sort((a, b) => a.depth - b.depth || a.order - b.order)
  step(0, `Prepare the ${plural(points.length, 'point')} once. Then questions such as “which points lie in this window?” are answered quickly.`)
  for (levels = 1; nodes.some(n => n.depth === levels - 1); levels++) {
    const here = names(nodes.filter(n => n.depth === levels - 1).map(n => letter(n.i)))
    step(levels % 2 ? 2 : 3, levels === 1 ? `Cut from top to bottom through the middle point, ${here}. Half of the others lie on its left, and half on its right.` : `Cut each part again, this time ${levels % 2 ? 'from top to bottom' : 'from left to right'}, through its middle point: ${here}.`)
  }
  asking = true
  step(5, `Now find all points in the yellow window, from ${write(low)} to ${write(high)}. Begin with the whole plane.`)
  const found: number[] = []
  const paint = (n: Node, tone: Tone) => n.all.forEach(i => tones.set(i, tone))
  const search = (n: Node) => {
    region = n
    const part = `the part of ${letter(n.i)}`
    if (!meet(n, input)) {
      counts['Parts skipped']++
      skipped.push(n)
      paint(n, 'dim')
      return step(6, `The window does not reach ${part}. Skip ${n.all.length > 1 ? `all ${n.all.length} points` : 'the point'} in it.`)
    }
    if (isIn(n.low, low, high) && isIn(n.high, low, high)) {
      counts['Parts taken whole']++
      paint(n, 'done')
      found.push(...n.all)
      return step(7, `${part[0].toUpperCase()}${part.slice(1)} lies completely in the window. Take ${names(n.all.map(letter))} without checking.`)
    }
    counts['Points checked']++
    const hit = isIn(points[n.i], low, high)
    if (hit) found.push(n.i)
    tones.set(n.i, hit ? 'done' : 'focus')
    step(8, `The window covers some of ${part}. ${letter(n.i)} itself is ${hit ? 'in the window' : 'not in it'}.${n.kids.length ? ` Go on to ${names(n.kids.map(k => letter(k.i)))}.` : ''}`)
    n.kids.forEach(search)
  }
  search(root)
  region = null
  step(9, `${found.length ? `${names(found.sort((a, b) => a - b).map(letter))} ${found.length > 1 ? 'are' : 'is'} in the window.` : 'No point is in the window.'} ${plural(counts['Points checked'], 'point')} of ${points.length} ${counts['Points checked'] === 1 ? 'was' : 'were'} checked.`)
  return frames
}

const topic: Topic<Window, Plane> = {
  slug: 'orthogonal-range-searching',
  title: 'Range searching with a K-D tree',
  ...windowing,
  legend: [['move', 'This part'], ['focus', 'Checked'], ['done', 'In the window'], ['dim', 'Skipped']],
  pseudo: [
    'build(points, depth)',
    '  // even depth: by x, odd depth: by y',
    '  node = the middle point by x',
    '    or by y, and it cuts its part in two',
    '  build both halves with depth + 1',
    'find(node, window)',
    '  if its part misses the window, return',
    '  if its part is in the window, take all',
    '  check node, then find(both children)',
    '  return what was taken',
  ],
  run,
  draw: drawPlane,
}
export default topic
