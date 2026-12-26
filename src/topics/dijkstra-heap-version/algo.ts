import type { Box, Shape, Tone, Topic } from '../../engine/types.ts'
import type { GraphInput } from '../../engine/random.ts'
import { clamp, plural, recorder } from '../../engine/record.ts'

interface Entry { serial: number; d: number; id: string }
interface State {
  nodes: { id: string; x: number; y: number; dist: string; tone: Tone }[]
  edges: { a: string; b: string; w: number; tone: Tone | null }[]
  heap: (Entry & { tone: Tone })[]
}

function run(g: GraphInput) {
  const dist = new Map(g.nodes.map(n => [n.id, Infinity]))
  const via = new Map<string, string>()
  const finished = new Set<string>()
  const near = new Map(g.nodes.map(n => [n.id, [] as [string, number][]]))
  for (const [a, b, w] of g.edges) {
    near.get(a)!.push([b, w])
    near.get(b)!.push([a, w])
  }
  for (const list of near.values()) list.sort((p, q) => (p[0] < q[0] ? -1 : 1))

  // The picture shows the entries in order. A sorted list gives the same answers as a heap.
  const heap: Entry[] = []
  let serial = 0
  let taken: Entry | null = null
  let fresh = -1
  let current = ''
  let edge: [string, string] | null = null
  let improved = ''

  const isTree = (a: string, b: string) => via.get(a) === b || via.get(b) === a
  const rec = recorder(['Edges checked', 'Heap operations'], (): State => ({
    nodes: g.nodes.map(n => ({
      ...n,
      dist: dist.get(n.id) === Infinity ? '∞' : String(dist.get(n.id)),
      tone: n.id === improved ? 'move' : n.id === current ? 'focus' : edge?.includes(n.id) ? 'look' : finished.has(n.id) ? 'done' : 'idle',
    })),
    edges: g.edges.map(([a, b, w]) => ({
      a, b, w,
      tone: edge && edge.includes(a) && edge.includes(b) ? 'look' : isTree(a, b) ? 'done' : null,
    })),
    heap: [...(taken ? [{ ...taken, tone: 'focus' as const }] : []), ...heap.map(e => ({ ...e, tone: e.serial === fresh ? 'move' as const : 'idle' as const }))],
  }))

  function push(id: string, d: number) {
    fresh = serial
    heap.push({ serial: serial++, d, id })
    heap.sort((p, q) => p.d - q.d || (p.id < q.id ? -1 : 1))
    rec.counts['Heap operations']++
  }

  dist.set(g.start, 0)
  rec.step(2, `Start at ${g.start}. Its distance is 0. Every other distance is unknown, shown as ∞.`)
  push(g.start, 0)
  rec.step(3, `Put ${g.start} into the heap. The heap always hands back the entry with the smallest distance.`)

  while (heap.length) {
    fresh = -1
    improved = ''
    edge = null
    taken = heap.shift()!
    rec.counts['Heap operations']++
    const { id: u, d } = taken
    current = u
    if (finished.has(u)) {
      rec.step(6, `Take out ${u} with distance ${d}. ${u} is already finished with a shorter distance, so skip this old entry.`)
      taken = null
      current = ''
      continue
    }
    finished.add(u)
    rec.step(7, `Take out ${u}, the closest one, at distance ${d}. No shorter path to ${u} is possible, so ${u} is finished.`)
    for (const [v, w] of near.get(u)!) {
      edge = [u, v]
      improved = ''
      fresh = -1
      rec.counts['Edges checked']++
      const old = dist.get(v)!
      const next = d + w
      if (next < old) {
        rec.step(9, `Going to ${v} through ${u} costs ${d} + ${w} = ${next}. That is ${old === Infinity ? 'the first path we have found' : `shorter than ${old}`}.`)
        dist.set(v, next)
        via.set(v, u)
        improved = v
        push(v, next)
        rec.step(11, `Write down ${next} for ${v} and put it into the heap.`)
      } else {
        rec.step(9, `Going to ${v} through ${u} costs ${d} + ${w} = ${next}. That is not shorter than ${old}, so nothing changes.`)
      }
    }
    taken = null
    current = ''
  }
  edge = null
  improved = ''
  const lost = g.nodes.filter(n => !finished.has(n.id)).map(n => n.id)
  rec.step(4, `The heap is empty, so we are done. The green lines are the shortest paths from ${g.start}.${lost.length ? ` There is no path to ${lost.join(', ')}.` : ''}`)
  return rec.frames
}

const QUEUE = 66
function layout(box: Box) {
  const r = clamp(Math.min(box.w, box.h) / 17, 14, 22)
  const area = { x: r + 10, y: r + 26, w: box.w - 2 * r - 20, h: box.h - QUEUE - 2 * r - 34 }
  return { r, at: (n: { x: number; y: number }) => ({ x: area.x + n.x * area.w, y: area.y + n.y * area.h }) }
}

function draw(s: State, box: Box): Shape[] {
  const { r, at } = layout(box)
  const place = new Map(s.nodes.map(n => [n.id, at(n)]))
  const out: Shape[] = []
  for (const e of s.edges) {
    const a = place.get(e.a)!
    const b = place.get(e.b)!
    out.push({ id: `e:${e.a}${e.b}`, kind: 'line', x: a.x, y: a.y, x2: b.x, y2: b.y, tone: e.tone ?? 'line', width: e.tone ? 5 : 2 })
  }
  for (const e of s.edges) {
    const a = place.get(e.a)!
    const b = place.get(e.b)!
    out.push({ id: `w:${e.a}${e.b}`, kind: 'box', x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, w: 8 + 8 * String(e.w).length, h: 18, r: 5, tone: 'sheet', text: String(e.w), size: 13 })
  }
  for (const n of s.nodes) {
    const p = place.get(n.id)!
    out.push({ id: `n:${n.id}`, kind: 'dot', ...p, r, tone: n.tone, text: n.id, size: r * 0.85 })
    out.push({ id: `d:${n.id}`, kind: 'text', x: p.x, y: p.y - r - 11, tone: 'ink', text: n.dist, size: 16 })
  }
  const y = box.h - 22
  out.push({ id: 'q', kind: 'text', x: 100, y: y - 27, tone: 'soft', text: 'Heap, smallest distance first', size: 13 })
  const w = Math.min(58, (box.w - 24) / Math.max(1, s.heap.length))
  s.heap.forEach((e, i) =>
    out.push({ id: `h:${e.serial}`, kind: 'box', x: 12 + (i + 0.5) * w, y, w: w - 5, h: 28, r: 6, tone: e.tone, text: `${e.id} ${e.d}`, size: clamp(w * 0.28, 9, 15) }))
  return out
}

const topic: Topic<GraphInput, State> = {
  slug: 'dijkstra-heap-version',
  title: 'Dijkstra’s shortest paths',
  input: { kind: 'graph', min: 2, max: 14, phoneMax: 9 },
  start: {
    nodes: [
      { id: 'A', x: 0.04, y: 0.45 }, { id: 'B', x: 0.3, y: 0.06 }, { id: 'C', x: 0.32, y: 0.9 }, { id: 'D', x: 0.5, y: 0.48 },
      { id: 'E', x: 0.72, y: 0.04 }, { id: 'F', x: 0.74, y: 0.92 }, { id: 'G', x: 0.97, y: 0.46 },
    ],
    edges: [['A', 'B', 7], ['A', 'C', 3], ['B', 'D', 2], ['C', 'D', 2], ['B', 'E', 6], ['C', 'F', 8], ['D', 'E', 8], ['D', 'F', 4], ['E', 'G', 1], ['F', 'G', 5]],
    start: 'A',
  },
  legend: [['focus', 'Taken from the heap'], ['look', 'Edge being checked'], ['move', 'Distance just improved'], ['done', 'Finished']],
  pseudo: [
    'dijkstra(graph, start)',
    '  distance of every node = infinity',
    '  distance of start = 0',
    '  add (0, start) to the heap',
    '  while the heap is not empty',
    '    take out (d, u), the smallest entry',
    '    if u is finished, skip it',
    '    mark u as finished',
    '    for each edge from u to v of length w',
    '      if d + w < distance of v',
    '        distance of v = d + w',
    '        add (d + w, v) to the heap',
  ],
  tall: true,
  run,
  draw,
  tap(input, s, box, x, y) {
    const { r, at } = layout(box)
    const hit = s.nodes.find(n => Math.hypot(at(n).x - x, at(n).y - y) < r + 12)
    return hit ? { ...input, start: hit.id } : null
  },
  tapHint: 'Tap any node to start from it.',
}
export default topic
