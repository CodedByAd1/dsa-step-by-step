import { names } from '../../engine/network.ts'
import { drawPlane, type Plane, windowing, windowZone, type Window } from '../../engine/plane.ts'
import { clamp, plural, recorder } from '../../engine/record.ts'
import { letter } from '../../engine/table.ts'
import type { Tone, Topic } from '../../engine/types.ts'

/** Leaves are points in the order of x. Each node keeps its points in the order of y. */
interface Node { id: string; lo: number; hi: number; depth: number; byY: number[]; left?: Node; right?: Node; parent?: string }

function run(input: Window) {
  const { points, low, high } = input
  const byX = points.map((_, i) => i).sort((a, b) => points[a][0] - points[b][0] || points[a][1] - points[b][1])
  const all: Node[] = []
  const tones = new Map<string, Tone>()
  const spot = new Map<number, Tone>()
  let shown: Node | null = null
  let asking = false
  let strip: Node | null = null
  const x = (k: number) => points[byX[k]][0]
  const { step, counts, frames } = recorder(['Nodes visited', 'Points checked'], (): Plane => ({
    spots: points.map((p, i) => ({ p, name: letter(i), tone: spot.get(i) ?? 'idle' })),
    zones: [
      ...(strip ? [{ id: 'strip', low: [clamp(x(strip.lo) - 2, 0, 100), 0] as [number, number], high: [clamp(x(strip.hi) + 2, 0, 100), 100] as [number, number], tone: 'move' as const, alpha: 0.18 }] : []),
      ...(asking ? [windowZone(input)] : []),
    ],
    tree: {
      columns: points.length, levels: Math.ceil(Math.log2(points.length)),
      nodes: all.map(n => ({ id: n.id, text: n.lo === n.hi ? letter(byX[n.lo]) : String(x(Math.floor((n.lo + n.hi) / 2))), order: (n.lo + n.hi) / 2, depth: n.depth, parent: n.parent, tone: tones.get(n.id) ?? 'idle' })),
    },
    rows: [{ name: shown ? `the list of this node, from low to high y` : 'points from left to right', room: points.length, items: (shown?.byY ?? byX).map(i => ({ id: letter(i), text: letter(i), tone: spot.get(i) ?? 'idle' })) }],
  }))
  step(1, `Sort the points by x, from left to right: ${byX.map(letter).join(', ')}. They become the leaves of the tree.`)
  const build = (lo: number, hi: number, depth: number, parent?: string): Node => {
    const n: Node = { id: `${lo}:${hi}`, lo, hi, depth, byY: [], parent }
    all.push(n)
    if (lo < hi) {
      const mid = Math.floor((lo + hi) / 2)
      n.left = build(lo, mid, depth + 1, n.id)
      n.right = build(mid + 1, hi, depth + 1, n.id)
    }
    n.byY = byX.slice(lo, hi + 1).sort((a, b) => points[a][1] - points[b][1])
    return n
  }
  const root = build(0, points.length - 1, 0)
  all.sort((a, b) => a.depth - b.depth || a.lo - b.lo)
  if (root.left) step(3, `The number in a node is the largest x on its left side. The root says ${x(Math.floor((points.length - 1) / 2))}: smaller or equal goes left, larger goes right.`)
  shown = root
  tones.set(root.id, 'look')
  step(4, `Each node also keeps a list of all points under it, sorted by y. This is the list of the root, with ${plural(points.length, 'point')}.`)
  tones.clear()
  asking = true
  shown = null
  step(5, `Now find all points in the yellow window: x from ${low[0]} to ${high[0]}, and y from ${low[1]} to ${high[1]}. The tree takes care of x first.`)
  const found: string[] = []
  const grey = (n: Node | undefined, tone: Tone) => { if (n) { tones.set(n.id, tone); grey(n.left, tone); grey(n.right, tone) } }
  const search = (n: Node) => {
    const [from, to] = [x(n.lo), x(n.hi)]
    counts['Nodes visited']++
    strip = n
    shown = null
    const who = n.lo === n.hi ? `${letter(byX[n.lo])} has x = ${from}` : `These points go from x = ${from} to ${to}`
    if (to < low[0] || high[0] < from) {
      grey(n, 'dim')
      byX.slice(n.lo, n.hi + 1).forEach(i => spot.set(i, 'dim'))
      return step(6, `${who}. That is outside of the window, so skip ${n.lo === n.hi ? 'it' : 'them all'}.`)
    }
    if (low[0] <= from && to <= high[0]) {
      tones.set(n.id, 'done')
      shown = n
      const hits = n.byY.filter(i => low[1] <= points[i][1] && points[i][1] <= high[1])
      n.byY.forEach(i => spot.set(i, hits.includes(i) ? 'done' : 'focus'))
      counts['Points checked'] += hits.length + 1
      found.push(...hits.map(letter))
      return step(8, `${who}, all within ${low[0]} to ${high[0]}. In the list sorted by y, search for ${low[1]} and read on up to ${high[1]}: ${hits.length ? `${names(hits.map(letter))} fit${hits.length > 1 ? '' : 's'}` : 'nothing fits'}.`)
    }
    tones.set(n.id, 'look')
    step(9, `${who}. Only some of them are within ${low[0]} to ${high[0]}, so go on to both children.`)
    tones.set(n.id, 'focus')
    if (n.left) search(n.left)
    if (n.right) search(n.right)
  }
  search(root)
  strip = null
  shown = null
  step(10, `${found.length ? `${names(found.sort())} ${found.length > 1 ? 'are' : 'is'} in the window.` : 'No point is in the window.'} The green nodes cover the right range of x, and their lists did the rest.`)
  return frames
}

const topic: Topic<Window, Plane> = {
  slug: 'range-tree',
  title: 'Range tree',
  ...windowing,
  legend: [['move', 'Range of x of a node'], ['focus', 'Passed, or wrong y'], ['done', 'Fits'], ['dim', 'Skipped']],
  pseudo: [
    'build(points)',
    '  sort the points by x, they are the leaves',
    '  build a balanced tree above them',
    '    node.key = largest x on its left side',
    '    node.list = its points, sorted by y',
    'find(node, window)',
    '  if all x are outside, return',
    '  if all x are inside',
    '    take those of node.list with y inside',
    '  else find(both children, window)',
    '  return what was taken',
  ],
  run,
  draw: drawPlane,
}
export default topic
