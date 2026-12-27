import { names } from '../../engine/network.ts'
import type { Pill } from '../../engine/pills.ts'
import { drawPlane, isIn, meet, type P, type Plane, windowing, windowZone, type Window, write, type Zone } from '../../engine/plane.ts'
import { plural, recorder } from '../../engine/record.ts'
import { letter } from '../../engine/table.ts'
import type { Tone, Topic } from '../../engine/types.ts'

/** A node holds at most this many points or children. */
const MOST = 3
interface Rect { low: P; high: P }
interface Node extends Rect { id: number; points: number[]; kids: Node[]; tone: Tone }

const around = (rects: Rect[]): Rect => ({
  low: [0, 1].map(k => Math.min(...rects.map(r => r.low[k]))) as P, high: [0, 1].map(k => Math.max(...rects.map(r => r.high[k]))) as P,
})
const size = (r: Rect) => (r.high[0] - r.low[0]) * (r.high[1] - r.low[1])

function run(input: Window) {
  const { points, low, high } = input
  const at = (i: number): Rect => ({ low: points[i], high: points[i] })
  let next = 0
  const fresh = (list: number[], kids: Node[]): Node => ({ id: next++, points: list, kids, tone: 'idle', ...around([...list.map(at), ...kids]) })
  let root = fresh([0], [])
  const inside = new Set([0])
  const tones = new Map<number, Tone>()
  let asking = false
  const tight = (n: Node) => { n.points.sort((a, b) => a - b); Object.assign(n, around([...n.points.map(at), ...n.kids])) }
  const { step, counts, frames } = recorder(['Points checked', 'Rectangles skipped'], (): Plane => {
    const zones: Zone[] = asking ? [windowZone(input)] : []
    const pills: Pill[] = []
    const walk = (n: Node, depth: number, parent?: string) => {
      const label = n.kids.length ? `R${n.id}` : n.points.map(letter).join(' ')
      pills.push({ id: String(n.id), label, depth, parent, tone: n.tone, edge: false, end: false })
      // A little space around the points, so that the border does not run through them.
      const pad = n.kids.length ? 5 : 3.5
      zones.push({ id: `r${n.id}`, low: n.low.map(v => Math.max(0, v - pad)) as P, high: n.high.map(v => Math.min(100, v + pad)) as P, tone: n.tone === 'idle' ? (n.kids.length ? 'soft' : 'focus') : n.tone, line: true, width: n.tone === 'idle' ? 2 : 3.5, dash: !!n.kids.length })
      n.kids.forEach(k => walk(k, depth + 1, String(n.id)))
    }
    walk(root, 0)
    return { spots: points.map((p, i) => ({ p, name: letter(i), tone: tones.get(i) ?? (inside.has(i) ? 'idle' : 'dim') })), zones, pills }
  })
  const calm = () => {
    const walk = (n: Node) => { n.tone = 'idle'; n.kids.forEach(walk) }
    walk(root)
    tones.clear()
  }
  step(0, `Points that are close together share a rectangle. A node has room for ${MOST} points. ${letter(0)} is the first one.`)

  /** Splits a node that has too much in it, and returns the new half. */
  const cut = (n: Node): Node => {
    const parts = n.kids.length ? n.kids.map((k): Rect & { put(m: Node): void } => ({ low: k.low, high: k.high, put: m => m.kids.push(k) }))
      : n.points.map(i => ({ ...at(i), put: (m: Node) => { m.points.push(i) } }))
    // The two that waste the most space together begin the two halves.
    let [a, b, worst] = [0, 1, -Infinity]
    parts.forEach((p, i) => parts.slice(0, i).forEach((q, j) => {
      const waste = size(around([p, q])) - size(p) - size(q)
      if (waste > worst) [a, b, worst] = [j, i, waste]
    }))
    const halves = [[parts[a]], [parts[b]]]
    const rest = parts.filter((_, i) => i !== a && i !== b)
    rest.forEach((p, i) => {
      const [g, h] = halves.map(half => size(around([...half, p])) - size(around(half)))
      const left = rest.length - i
      // Each half needs at least two things if there are four.
      const pick = halves[0].length + left <= 2 ? 0 : halves[1].length + left <= 2 ? 1 : g < h || (g === h && halves[0].length <= halves[1].length) ? 0 : 1
      halves[pick].push(p)
    })
    n.points = []
    n.kids = []
    const m: Node = { ...n, id: next++, points: [], kids: [], tone: 'move' }
    halves[0].forEach(p => p.put(n))
    halves[1].forEach(p => p.put(m))
    n.tone = 'move'
    tight(n)
    tight(m)
    return m
  }
  const label = (n: Node) => (n.kids.length ? `R${n.id}` : n.points.map(letter).join(' '))
  const insert = (n: Node, i: number): Node | null => {
    if (!n.kids.length) {
      n.points.push(i)
      inside.add(i)
      tight(n)
      n.tone = 'look'
      const full = n.points.length > MOST
      step(full ? 4 : 3, `${letter(i)} ${write(points[i])} goes to ${n.points.length > 1 ? names(n.points.filter(k => k !== i).map(letter)) : 'the empty node'}. ${full ? `But that makes ${n.points.length} points, and there is room for ${MOST}. The node must be split.` : `The rectangle grows just enough to hold it.`}`)
      if (!full) return null
      const m = cut(n)
      return m
    }
    const costs = n.kids.map(k => ({ k, more: size(around([k, at(i)])) - size(k) })).sort((p, q) => p.more - q.more || size(p.k) - size(q.k))
    const { k, more } = costs[0]
    k.tone = 'look'
    tones.set(i, 'move')
    step(2, `${letter(i)} ${write(points[i])}: the rectangle of ${k.kids.length ? label(k) : names(k.points.map(letter))} ${more ? 'has to grow the least' : 'already contains it, so it need not grow'}. Go there.`)
    const m = insert(k, i)
    if (m) n.kids.push(m)
    tight(n)
    return m && n.kids.length > MOST ? cut(n) : m && (split(k, m), null)
  }
  const split = (a: Node, b: Node) => step(5, `Split into ${a.kids.length ? 'two nodes' : `${names(a.points.map(letter))} on one side and ${names(b.points.map(letter))} on the other`}. The two that lie farthest apart begin, and each of the others joins the side that grows less.`)
  for (let i = 1; i < points.length; i++) {
    calm()
    tones.set(i, 'move')
    const old = root
    const m = insert(root, i)
    if (!m) continue
    root = { id: next++, points: [], kids: [old, m], tone: 'idle', ...around([old, m]) }
    split(old, m)
  }
  calm()
  asking = true
  step(7, `Now find all points in the yellow window, from ${write(low)} to ${write(high)}. Only rectangles that touch the window matter.`)
  const found: string[] = []
  const hide = (n: Node) => { n.tone = 'dim'; n.points.forEach(i => tones.set(i, 'dim')); n.kids.forEach(hide) }
  const search = (n: Node) => {
    if (!n.kids.length) {
      const hits = n.points.filter(i => isIn(points[i], low, high))
      n.points.forEach(i => tones.set(i, hits.includes(i) ? 'done' : 'focus'))
      n.tone = hits.length ? 'done' : 'focus'
      counts['Points checked'] += n.points.length
      found.push(...hits.map(letter))
      return step(9, `Check the points of this node, ${names(n.points.map(letter))}. ${hits.length ? `${names(hits.map(letter))} ${hits.length > 1 ? 'are' : 'is'} in the window.` : 'None of them is in the window.'}`)
    }
    const [go, out] = [n.kids.filter(k => meet(k, input)), n.kids.filter(k => !meet(k, input))]
    out.forEach(hide)
    n.tone = 'focus'
    go.forEach(k => { k.tone = 'look' })
    counts['Rectangles skipped'] += out.length
    const say = (list: Node[]) => names(list.map(k => (k.kids.length ? label(k) : `“${label(k)}”`)))
    step(10, `${out.length ? `The window does not touch ${say(out)}, so nothing in there can fit.` : 'The window touches all of these rectangles.'}${go.length ? ` Look into ${say(go)}.` : ''}`)
    go.forEach(search)
  }
  if (meet(root, input)) search(root)
  else {
    hide(root)
    step(8, 'The window does not even touch the largest rectangle, so no point can be in it.')
  }
  step(10, `${found.length ? `${names(found.sort())} ${found.length > 1 ? 'are' : 'is'} in the window.` : 'No point is in the window.'} ${plural(counts['Points checked'], 'point')} of ${points.length} ${counts['Points checked'] === 1 ? 'was' : 'were'} checked.`)
  return frames
}

const topic: Topic<Window, Plane> = {
  slug: 'r-tree',
  title: 'R-tree',
  ...windowing,
  legend: [['move', 'New, or split'], ['look', 'Chosen'], ['focus', 'Leaf, or checked'], ['done', 'In the window'], ['dim', 'Skipped']],
  pseudo: [
    'insert(node, p)',
    '  while node is not a leaf',
    '    node = child that has to grow the least',
    '  put p into node, let its rectangle grow',
    '  if node holds too much',
    '    split it so that both halves stay small',
    '    give the new half to the parent',
    'find(node, window)',
    '  if node does not touch the window, return',
    '  if leaf: take its points in the window',
    '  else find(each child, window)',
  ],
  run,
  draw: drawPlane,
}
export default topic
