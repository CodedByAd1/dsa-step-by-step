import type { Area, Box, Shape, Tone, Topic } from '../../engine/types.ts'
import { drawTree } from '../../engine/tree.ts'
import { clamp, plural, recorder } from '../../engine/record.ts'

/** Coordinates run from 0 to 100. With a query the run is a nearest-point search, otherwise it builds the tree. */
export interface KdInput { points: number[][]; dims: 2 | 3; query: number[] | null }
interface Node { i: number; axis: number; depth: number; low: number[]; high: number[]; left: Node | null; right: Node | null; parent: Node | null; order: number }
export interface KdNode { i: number; axis: number; depth: number; order: number; parent: number | null; low: number[]; high: number[]; tone: Tone }
export interface KdState {
  dims: 2 | 3
  points: { p: number[]; name: string; tone: Tone }[]
  nodes: KdNode[]
  /** The part of space being worked on. */
  region: { low: number[]; high: number[] } | null
  /** Parts of space the search never has to look at. */
  skipped: { low: number[]; high: number[] }[]
  query: number[] | null
  best: number
}

const AXES = ['x', 'y', 'z']
export const name = (i: number) => String.fromCharCode(65 + i)
const show = (p: number[]) => `(${p.join(', ')})`
const distance = (a: number[], b: number[]) => Math.hypot(...a.map((v, k) => v - b[k]))
const round = (d: number) => String(Math.round(d * 10) / 10)

function run({ points, dims, query }: KdInput) {
  const nodes: Node[] = []
  const tones = new Map<number, Tone>()
  let region: KdState['region'] = null
  const skipped: KdState['skipped'] = []
  let best = Infinity
  let bestAt = -1
  let quiet = !!query

  const rec = recorder(query ? ['Points checked', 'Parts skipped'] : ['Points placed', 'Levels'], (): KdState => ({
    dims,
    points: points.map((p, i) => ({ p, name: name(i), tone: tones.get(i) ?? 'idle' })),
    nodes: nodes.map(n => ({
      i: n.i, axis: n.axis, depth: n.depth, order: n.order, parent: n.parent && n.parent.i, low: n.low, high: n.high,
      tone: tones.get(n.i) ?? 'idle',
    })),
    region: region && { ...region },
    skipped: skipped.slice(),
    query, best,
  }))
  const say = (line: number, note: string) => { if (!quiet) rec.step(line, note) }

  function build(ids: number[], depth: number, parent: Node | null, low: number[], high: number[], offset: number): Node | null {
    if (!ids.length) return null
    const axis = depth % dims
    region = { low, high }
    tones.clear()
    if (ids.length > 1) {
      for (const i of ids) tones.set(i, 'look')
      say(2, `This part has ${ids.length} points: ${ids.map(name).join(', ')}. Level ${depth + 1} of the tree splits by ${AXES[axis]}.`)
    }
    const sorted = ids.slice().sort((a, b) => points[a][axis] - points[b][axis] || a - b)
    const mid = Math.floor(sorted.length / 2)
    const i = sorted[mid]
    const node: Node = { i, axis, depth, low, high, left: null, right: null, parent, order: offset + mid }
    nodes.push(node)
    if (!quiet) {
      rec.counts['Points placed']++
      rec.counts.Levels = Math.max(rec.counts.Levels, depth + 1)
    }
    tones.set(i, 'move')
    const at = points[i][axis]
    say(4, ids.length > 1
      ? `Sorted by ${AXES[axis]}, the middle point is ${name(i)} ${show(points[i])}. Split here: smaller ${AXES[axis]} goes left, larger goes right.`
      : `Only ${name(i)} ${show(points[i])} is in this part, so it goes straight into the tree.`)
    const leftHigh = high.map((v, k) => (k === axis ? at : v))
    const rightLow = low.map((v, k) => (k === axis ? at : v))
    node.left = build(sorted.slice(0, mid), depth + 1, node, low, leftHigh, offset)
    node.right = build(sorted.slice(mid + 1), depth + 1, node, rightLow, high, offset + mid + 1)
    return node
  }

  function nearest(node: Node | null, target: number[]) {
    if (!node) return
    const p = points[node.i]
    region = { low: node.low, high: node.high }
    const d = distance(p, target)
    rec.counts['Points checked']++
    tones.set(node.i, 'look')
    say(10, `${name(node.i)} is ${round(d)} away. ${d < best ? (best === Infinity ? 'It is the first point we check, so it is the closest so far.' : `That beats ${round(best)}, so ${name(node.i)} is the closest so far.`) : `${name(bestAt)} is still closer, at ${round(best)}.`}`)
    if (d < best) {
      if (bestAt >= 0) tones.set(bestAt, 'focus')
      best = d
      bestAt = node.i
      tones.set(node.i, 'done')
    } else tones.set(node.i, 'focus')
    const gap = target[node.axis] - p[node.axis]
    const [near, far] = gap < 0 ? [node.left, node.right] : [node.right, node.left]
    if (near) {
      say(11, `The target's ${AXES[node.axis]} is ${target[node.axis]}, ${gap < 0 ? 'below' : 'not below'} ${p[node.axis]}, so search the ${gap < 0 ? 'left' : 'right'} part of ${name(node.i)} first.`)
      nearest(near, target)
    }
    if (!far) return
    region = { low: node.low, high: node.high }
    if (Math.abs(gap) < best) {
      say(13, `The splitting ${dims === 2 ? 'line' : 'wall'} at ${name(node.i)} is ${round(Math.abs(gap))} away, less than ${round(best)}. A closer point could be on the other side, so look there too.`)
      nearest(far, target)
    } else {
      rec.counts['Parts skipped']++
      skipped.push({ low: far.low, high: far.high })
      const hide = (n: Node | null) => { if (n) { tones.set(n.i, 'dim'); hide(n.left); hide(n.right) } }
      hide(far)
      say(13, `The splitting ${dims === 2 ? 'line' : 'wall'} at ${name(node.i)} is ${round(Math.abs(gap))} away, not less than ${round(best)}. Nothing behind it can be closer, so skip that whole part.`)
    }
  }

  const zero = Array(dims).fill(0)
  const full = Array(dims).fill(100)
  if (!query) {
    region = { low: zero, high: full }
    say(0, `Here are ${plural(points.length, 'point')}. We build the tree by splitting them in half again and again, by ${AXES.slice(0, dims).join(', then ')}, then ${AXES[0]} again.`)
  }
  const root = build(points.map((_, i) => i), 0, null, zero, full, 0)
  tones.clear()
  region = null
  if (query) {
    quiet = false
    say(8, `Find the point closest to ${show(query)}. The tree is already built, so we can skip parts that are too far away.`)
    nearest(root, query)
    region = null
    for (const [i, t] of tones) if (t === 'focus') tones.set(i, 'idle')
    say(15, `The closest point is ${name(bestAt)}, ${round(best)} away. We checked ${rec.counts['Points checked']} of ${plural(points.length, 'point')}.`)
  } else {
    say(7, `The tree is ready. It has ${plural(rec.counts.Levels, 'level')} for ${plural(points.length, 'point')}. Now tap the picture or use the boxes to find a nearest point.`)
  }
  return rec.frames
}

/** Where the picture of space and the tree go: side by side when wide, stacked on phones. */
export function areas(box: Box): { plane: Area; tree: Area } {
  if (box.w > box.h * 1.25) {
    const size = Math.min(box.h - 24, box.w * 0.52)
    return { plane: { x: 12, y: (box.h - size) / 2, w: size, h: size }, tree: { x: size + 36, y: 8, w: box.w - size - 62, h: box.h - 16 } }
  }
  const size = Math.min(box.w - 24, box.h * 0.62)
  return { plane: { x: (box.w - size) / 2, y: 10, w: size, h: size }, tree: { x: 10, y: size + 12, w: box.w - 34, h: box.h - size - 18 } }
}

function draw(s: KdState, box: Box): Shape[] {
  const { plane, tree } = areas(box)
  const X = (v: number) => plane.x + (v / 100) * plane.w
  const Y = (v: number) => plane.y + plane.h - (v / 100) * plane.h
  const out: Shape[] = []
  if (s.dims === 2) {
    const rect = (id: string, a: { low: number[]; high: number[] }, tone: Tone, alpha: number): Shape => ({
      id, kind: 'box', x: (X(a.low[0]) + X(a.high[0])) / 2, y: (Y(a.low[1]) + Y(a.high[1])) / 2,
      w: X(a.high[0]) - X(a.low[0]), h: Y(a.low[1]) - Y(a.high[1]), r: 0, tone, alpha,
    })
    if (s.region) out.push(rect('region', s.region, 'look', 0.22))
    s.skipped.forEach((a, k) => out.push(rect(`skip${k}`, a, 'dim', 0.9)))
    out.push({ id: 'frame', kind: 'box', x: plane.x + plane.w / 2, y: plane.y + plane.h / 2, w: plane.w, h: plane.h, r: 2, tone: 'line', hollow: true })
    for (const n of s.nodes) {
      const v = s.points[n.i].p[n.axis]
      const ends = n.axis === 0
        ? { x: X(v), y: Y(n.low[1]), x2: X(v), y2: Y(n.high[1]) }
        : { x: X(n.low[0]), y: Y(v), x2: X(n.high[0]), y2: Y(v) }
      out.push({ id: `l:${n.i}`, kind: 'line', ...ends, tone: n.tone === 'idle' || n.tone === 'dim' ? 'soft' : n.tone, width: n.tone === 'move' || n.tone === 'look' ? 4 : 2 })
    }
    if (s.query) {
      const [qx, qy] = [X(s.query[0]), Y(s.query[1])]
      if (s.best < Infinity) out.push({ id: 'reach', kind: 'dot', x: qx, y: qy, r: (s.best / 100) * plane.w, tone: 'done', hollow: true, dash: true, clip: plane })
      out.push({ id: 'qx', kind: 'line', x: qx - 9, y: qy, x2: qx + 9, y2: qy, tone: 'move', width: 4 })
      out.push({ id: 'qy', kind: 'line', x: qx, y: qy - 9, x2: qx, y2: qy + 9, tone: 'move', width: 4 })
    }
    const r = clamp(plane.w / 36, 9, 13)
    for (const p of s.points) out.push({ id: `p:${p.name}`, kind: 'dot', x: X(p.p[0]), y: Y(p.p[1]), r, tone: p.tone, text: p.name, size: r * 1.1 })
  }
  // Order counts every point, so the tree keeps its shape while it grows.
  const placed = s.nodes.slice().sort((a, b) => a.order - b.order)
  out.push(...drawTree(placed.map((n, k) => ({
    id: name(n.i), text: name(n.i), tag: AXES[n.axis], order: k, depth: n.depth, parent: n.parent === null ? undefined : name(n.parent), tone: n.tone,
  })), tree))
  return out
}

const topic: Topic<KdInput, KdState> = {
  slug: 'k-d-tree',
  title: 'K-D tree',
  input: { kind: 'points', min: 1, max: 24, phoneMax: 14 },
  start: { points: [[52, 58], [20, 74], [81, 35], [33, 22], [70, 88], [12, 40], [91, 66], [44, 91], [62, 12]], dims: 2, query: null },
  legend: [['look', 'Being looked at'], ['move', 'New split, or the target'], ['focus', 'Already checked'], ['done', 'Closest so far'], ['dim', 'Skipped']],
  pseudo: [
    'build(points, depth)',
    '  if there are no points, return empty',
    '  axis = depth mod k',
    '  sort the points by axis',
    '  node = the middle point',
    '  left = build(points before it, depth+1)',
    '  right = build(points after it, depth+1)',
    '  return node',
    'nearest(node, target, best)',
    '  if node is empty, return best',
    '  if node is closer than best, best = node',
    '  best = nearest(child on target side)',
    '  // is the split closer than best?',
    '  if distance to split < distance to best',
    '    best = nearest(the other child)',
    '  return best',
  ],
  tall: true,
  run,
  draw,
  tap(input, _s, box, x, y) {
    if (input.dims === 3) return null
    const { plane } = areas(box)
    const at = [Math.round(((x - plane.x) / plane.w) * 100), Math.round((1 - (y - plane.y) / plane.h) * 100)]
    return at.every(v => v >= 0 && v <= 100) ? { ...input, query: at } : null
  },
  tapHint: 'Tap the plane to find the closest point.',
}
export default topic
