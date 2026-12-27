import { type Cut, drawPlane, isIn, type P, type Plane, windowing, windowZone, type Window, write } from '../../engine/plane.ts'
import { names } from '../../engine/network.ts'
import { plural, recorder } from '../../engine/record.ts'
import { letter } from '../../engine/table.ts'
import type { Tone, Topic } from '../../engine/types.ts'

const SIDES = ['top left', 'top right', 'bottom left', 'bottom right']
interface Node { i: number; p: P; low: P; high: P; depth: number; side: number; parent?: Node; kids: (Node | null)[] }

/** The quarter of the node in which the point lies. A point on a line belongs to the right or to the top. */
const quarter = (n: Node, p: P) => (p[1] >= n.p[1] ? 0 : 2) + (p[0] >= n.p[0] ? 1 : 0)
const part = (n: Node, k: number): { low: P; high: P } => ({
  low: [k % 2 ? n.p[0] : n.low[0], k < 2 ? n.p[1] : n.low[1]], high: [k % 2 ? n.high[0] : n.p[0], k < 2 ? n.high[1] : n.p[1]],
})

function run(input: Window) {
  const { points, low, high } = input
  const nodes: Node[] = []
  const tones = new Map<number, Tone>()
  let asking = false
  let region: { low: P; high: P } | null = null
  const skipped: { low: P; high: P }[] = []
  const { step, counts, frames } = recorder(['Points checked', 'Quarters skipped'], (): Plane => {
    // Only leaves need a column. A parent stands above the middle of its children, or between its left and its right ones.
    const order = new Map<Node, number>()
    let next = 0
    const place = (n: Node) => {
      const kids = n.kids.filter(k => !!k)
      kids.forEach(place)
      order.set(n, kids.length ? (order.get(kids[0])! + order.get(kids.at(-1)!)!) / 2 : next++)
    }
    if (nodes.length) place(nodes[0])
    const cuts = nodes.flatMap((n): Cut[] => {
      const tone = tones.get(n.i) === 'move' ? 'move' : 'soft'
      return [
        { id: `v${n.i}`, from: [n.p[0], n.low[1]], to: [n.p[0], n.high[1]], tone, width: tone === 'move' ? 3 : 1.5 },
        { id: `h${n.i}`, from: [n.low[0], n.p[1]], to: [n.high[0], n.p[1]], tone, width: tone === 'move' ? 3 : 1.5 },
      ]
    })
    return {
      spots: points.map((p, i) => ({ p, name: letter(i), tone: tones.get(i) ?? 'idle' })),
      zones: [
        ...skipped.map((z, k) => ({ ...z, id: `skip${k}`, tone: 'dim' as const, alpha: 0.9 })),
        ...(asking ? [windowZone(input)] : region ? [{ ...region, id: 'region', tone: 'look' as const }] : []),
      ],
      cuts,
      tree: { nodes: nodes.map(n => ({ id: letter(n.i), text: letter(n.i), order: order.get(n)!, depth: n.depth, parent: n.parent && letter(n.parent.i), tone: tones.get(n.i) ?? 'idle' })) },
    }
  })
  step(0, `Put ${plural(points.length, 'point')} into the tree, one after another. Each point cuts its part of the plane into four quarters.`)
  points.forEach((p, i) => {
    tones.clear()
    tones.set(i, 'move')
    let at: Node | null = null
    let side = 0
    const way: string[] = []
    for (let n: Node | null = nodes[0] ?? null; n; n = n.kids[side]) {
      at = n
      side = quarter(n, p)
      tones.set(n.i, 'focus')
      way.push(`${SIDES[side]} of ${letter(n.i)}`)
    }
    const space = at ? part(at, side) : { low: [0, 0] as P, high: [100, 100] as P }
    const node: Node = { i, p, ...space, depth: at ? at.depth + 1 : 0, side, parent: at ?? undefined, kids: [null, null, null, null] }
    if (at) at.kids[side] = node
    nodes.push(node)
    region = space
    step(at ? 4 : 1, at ? `${letter(i)} ${write(p)} lies at the ${way.join(', then at the ')}. This quarter is free, so ${letter(i)} goes there and cuts it again.` : `${letter(i)} ${write(p)} is the first point. It becomes the root and cuts the whole plane into four quarters.`)
  })
  tones.clear()
  region = null
  asking = true
  step(5, `Now find all points in the yellow window, from ${write(low)} to ${write(high)}.`)
  const found: string[] = []
  const hide = (n: Node | null) => { if (n) { tones.set(n.i, 'dim'); n.kids.forEach(hide) } }
  const search = (n: Node) => {
    counts['Points checked']++
    const hit = isIn(n.p, low, high)
    if (hit) found.push(letter(n.i))
    tones.set(n.i, hit ? 'done' : 'focus')
    const go: Node[] = []
    const out: string[] = []
    n.kids.forEach((k, s) => {
      if (!k) return
      const z = part(n, s)
      // A point on a line belongs to the right or to the top, so the left and the lower quarters end just before it.
      const inside = low[0] <= z.high[0] && z.low[0] <= high[0] && low[1] <= z.high[1] && z.low[1] <= high[1] && !(s % 2 === 0 && low[0] >= n.p[0]) && !(s > 1 && low[1] >= n.p[1])
      if (inside) return go.push(k)
      counts['Quarters skipped']++
      out.push(SIDES[s])
      skipped.push(z)
      hide(k)
    })
    step(8, `${letter(n.i)} is ${hit ? 'in the window' : 'not in the window'}. ${out.length ? `The window does not reach its ${names(out)} quarter${out.length > 1 ? 's' : ''}, so skip ${out.length > 1 ? 'them' : 'it'}.` : go.length ? 'The window reaches every quarter with points in it.' : 'There is nothing below it.'}${go.length ? ` Go on to ${names(go.map(k => letter(k.i)))}.` : ''}`)
    go.forEach(search)
  }
  search(nodes[0])
  step(9, `${found.length ? `${names(found.sort())} ${found.length > 1 ? 'are' : 'is'} in the window.` : 'No point is in the window.'} ${plural(counts['Points checked'], 'point')} of ${points.length} ${counts['Points checked'] === 1 ? 'was' : 'were'} checked.`)
  return frames
}

const topic: Topic<Window, Plane> = {
  slug: 'point-quadtree',
  title: 'Point quadtree',
  ...windowing,
  legend: [['move', 'New'], ['focus', 'Passed or checked'], ['done', 'In the window'], ['dim', 'Skipped']],
  pseudo: [
    'insert(node, p)',
    '  if node is empty, put p here',
    '  // top or bottom, left or right?',
    '  q = the quarter of node that holds p',
    '  insert(child for q, p)',
    'find(node, window)',
    '  if node is empty, return',
    '  if node is in the window, add it to result',
    '  for each quarter the window reaches',
    '    find(its child, window)',
  ],
  run,
  draw: drawPlane,
}
export default topic
