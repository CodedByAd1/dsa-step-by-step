import { pickInt, type Rnd, shuffle } from './random.ts'

export interface GraphInput {
  /** Positions run from 0 to 1 in both directions. */
  nodes: { id: string; x: number; y: number }[]
  edges: [string, string, number][]
  start: string
  /** Where the way should end, for topics that ask for two nodes. */
  end?: string
  directed?: boolean
}

/** What a topic wants its graphs to be like. */
export interface GraphKind {
  /** The reader decides if it is 'choice'. */
  directed?: boolean | 'choice'
  /** What the number on an edge is called. Without it, edges have no numbers. */
  number?: string
  /** The smallest number that may be typed. 0 if left out. */
  low?: number
  /** Names of the menus that choose one or two nodes. */
  ends?: string[]
  /**
   * What random graphs look like, and how typed ones are laid out.
   * ordered: every edge goes to the right. parts: not all joined. sides: letters above, numbers below.
   * flow: from S to T. even: can be drawn in one line. halves: often has two sides. map: lengths fit the picture.
   * stages: columns from S to T, with edges only from one to the next. complete: every two nodes are joined.
   */
  shape?: 'ordered' | 'parts' | 'sides' | 'flow' | 'even' | 'halves' | 'map' | 'stages' | 'complete'
}

/** A graph written by hand. Places run from 0 to 100: `A 4 45, B 30 6`. Edges: `A B 7, A C 3`. */
export function drawn(places: string, edges: string, more: Partial<GraphInput> = {}): GraphInput {
  const parts = (s: string) => s.split(',').map(p => p.trim().split(' '))
  const nodes = parts(places).map(([id, x, y]) => ({ id, x: Number(x) / 100, y: Number(y) / 100 }))
  return { nodes, edges: parts(edges).map(([a, b, w]) => [a, b, Number(w ?? 1)]), start: nodes[0].id, ...more }
}

type P = { x: number; y: number }
const turn = (a: P, b: P, c: P) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)
const crosses = (a: P, b: P, c: P, d: P) =>
  a !== c && a !== d && b !== c && b !== d && turn(a, b, c) * turn(a, b, d) < 0 && turn(c, d, a) * turn(c, d, b) < 0
const nearLine = (p: P, a: P, b: P) => {
  const len = Math.hypot(b.x - a.x, b.y - a.y)
  const t = ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / (len * len)
  return t > 0 && t < 1 && Math.abs(turn(a, b, p)) / len < 0.09
}
/** Straight distance on the picture, which is wider than it is high. */
export const apart = (a: P, b: P) => Math.hypot((a.x - b.x) * 1.6, a.y - b.y)

/** Joins all nodes, and then adds short edges that cross nothing. */
function link(nodes: P[], most: number) {
  const pairs: [number, number, number][] = []
  nodes.forEach((a, i) => nodes.slice(i + 1).forEach((b, k) => pairs.push([i, i + 1 + k, Math.hypot(a.x - b.x, a.y - b.y)])))
  pairs.sort((a, b) => a[2] - b[2])
  const group = nodes.map((_, i) => i)
  const find = (i: number): number => (group[i] === i ? i : find(group[i]))
  const kept = pairs.filter(([i, j]) => find(i) !== find(j) && ((group[find(i)] = find(j)), true)).map(([i, j]): [number, number] => [i, j])
  for (const [i, j] of pairs) {
    if (kept.length >= most) break
    if (kept.some(([a, b]) => (a === i && b === j) || crosses(nodes[a], nodes[b], nodes[i], nodes[j]))) continue
    if (nodes.some((p, k) => k !== i && k !== j && nearLine(p, nodes[i], nodes[j]))) continue
    kept.push([i, j])
  }
  return kept
}

/** Nodes in rows, each a little out of line. */
function rows(names: string[], rnd: Rnd) {
  const n = names.length
  const cols = Math.ceil(Math.sqrt(n * 1.5))
  const high = Math.ceil(n / cols)
  return names.map((id, i) => {
    const row = Math.floor(i / cols)
    const inRow = row === high - 1 ? n - row * cols : cols
    return { id, x: ((i % cols) + 0.5 + (rnd() - 0.5) * 0.36) / inRow, y: (row + 0.5 + (rnd() - 0.5) * 0.4) / high }
  })
}
const letters = (n: number) => Array.from({ length: n }, (_, i) => String.fromCharCode(65 + i))
const spread = (ids: string[], y: number) => ids.map((id, i) => ({ id, x: (i + 0.5) / ids.length, y }))

/** Two rows of nodes, with a few edges between them. */
function sides(n: number, rnd: Rnd): GraphInput {
  const up = letters(Math.ceil(n / 2))
  const down = Array.from({ length: Math.floor(n / 2) }, (_, i) => String(i + 1))
  const edges = up.flatMap((a): GraphInput['edges'] => shuffle(down.slice(), rnd).slice(0, pickInt(1, Math.min(3, down.length), rnd)).sort().map(b => [a, b, 1]))
  return { nodes: [...spread(up, 0), ...spread(down, 1)], edges, start: up[0] }
}

/** S, then columns of two or three nodes, then T. Every node lies on a way from S to T. */
function stages(n: number, rnd: Rnd): GraphInput {
  const ids = letters(n - 2)
  const columns = [['S']]
  const many = Math.max(1, Math.round(ids.length / 2.5))
  for (let left = many; left; left--) columns.push(ids.splice(0, Math.ceil(ids.length / left)))
  columns.push(['T'])
  const nodes = columns.flatMap((column, c) => column.map((id, i) => ({ id, x: c / (columns.length - 1), y: column.length < 2 ? 0.5 : i / (column.length - 1) })))
  const edges = columns.slice(1).flatMap((to, c) => {
    const from = columns[c]
    const all = from.flatMap((a, i) => to.map((b, k): [string, string, boolean] => [a, b, i % to.length === k || k % from.length === i || rnd() < 0.5]))
    return all.filter(e => e[2]).map(([a, b]): GraphInput['edges'][number] => [a, b, pickInt(1, 15, rnd)])
  })
  return { nodes, edges, start: 'S', end: 'T', directed: true }
}

/** Towns on a rough circle, with a road between every two. */
function complete(n: number, rnd: Rnd): GraphInput {
  const nodes = letters(n).map((id, i) => {
    const angle = -Math.PI * 0.75 + ((i + (rnd() - 0.5) * 0.4) / n) * 2 * Math.PI
    return { id, x: 0.5 + Math.cos(angle) * 0.5, y: 0.5 + Math.sin(angle) * 0.5 }
  })
  const edges = nodes.flatMap((a, i) => nodes.slice(i + 1).map((b): GraphInput['edges'][number] => [a.id, b.id, Math.max(1, Math.round(apart(a, b) * 20 * (1 + rnd() * 0.5)))]))
  return { nodes, edges, start: 'A' }
}

/** Takes edges away until every node has an even number of them, or all but two. Gives up if the edges fall apart. */
function evened(edges: [string, string][], keepTwo: boolean): [string, string][] | null {
  let left = edges
  const odd = () => [...new Set(left.flat())].filter(v => left.filter(e => e.includes(v)).length % 2)
  for (let ends = odd(); ends.length > (keepTwo ? 2 : 0); ends = odd()) {
    const from = new Map<string, [string, string] | null>([[ends[0], null]])
    for (const u of from.keys()) for (const e of left) if (e.includes(u)) for (const v of e) if (!from.has(v)) from.set(v, e)
    const way = new Set<[string, string]>()
    let v = ends.slice(1).find(o => from.has(o))!
    for (let e = from.get(v); e; e = from.get(v)) {
      way.add(e)
      v = e[0] === v ? e[1] : e[0]
    }
    left = left.filter(e => !way.has(e))
  }
  const seen = new Set(left[0])
  for (const u of seen) for (const e of left) if (e.includes(u)) e.forEach(v => seen.add(v))
  return left.length > 2 && left.every(e => seen.has(e[0])) ? left : null
}

export function randomGraph(kind: GraphKind, n: number, directed: boolean, rnd: Rnd = Math.random): GraphInput {
  if (kind.shape === 'sides') return sides(n, rnd)
  if (kind.shape === 'stages') return stages(n, rnd)
  if (kind.shape === 'complete') return complete(n, rnd)
  for (let tries = 0; ; tries++) {
    const flow = kind.shape === 'flow'
    const nodes = flow
      ? [{ id: 'S', x: 0, y: 0.5 }, ...rows(letters(n - 2), rnd).map(p => ({ ...p, x: 0.1 + p.x * 0.8 })), { id: 'T', x: 1, y: 0.5 }]
      : rows(letters(n), rnd)
    const at = new Map(nodes.map(p => [p.id, p]))
    let pairs = link(nodes, n * 1.7).map(([i, j]): [string, string] => [nodes[i].id, nodes[j].id])
    if (kind.shape === 'parts') pairs = pairs.filter(() => rnd() < 0.5)
    if (kind.shape === 'even') {
      const even = evened(pairs, rnd() < 0.5)
      if (!even && tries < 60 && n > 3) continue
      pairs = even ?? pairs
    }
    if (kind.shape === 'halves' && rnd() < 0.6) {
      // Colour the nodes one by one, and drop each edge between two nodes of one colour.
      const side = new Map([['A', 0]])
      for (const u of side.keys()) for (const [a, b] of pairs) if (u === a || u === b) { const v = u === a ? b : a; if (!side.has(v)) side.set(v, 1 - side.get(u)!) }
      pairs = pairs.filter(([a, b]) => side.get(a) !== side.get(b))
    }
    if (kind.shape === 'ordered' || flow) pairs = pairs.map(([a, b]) => (at.get(a)!.x <= at.get(b)!.x ? [a, b] : [b, a]))
    else if (directed) pairs = pairs.flatMap(([a, b]): [string, string][] => (rnd() < 0.1 ? [[a, b], [b, a]] : rnd() < 0.5 ? [[a, b]] : [[b, a]]))
    // Heights make negative lengths without a loop below 0: going down costs less, but every loop has to climb back.
    const negative = (kind.low ?? 0) < 0
    const wild = negative && rnd() < 0.1
    const height = new Map(nodes.map(p => [p.id, pickInt(0, 6, rnd)]))
    const number = (a: string, b: string) => {
      if (!kind.number) return 1
      if (kind.shape === 'map') return Math.max(1, Math.round(apart(at.get(a)!, at.get(b)!) * 14 * (1 + rnd() * 0.6)))
      if (negative) return wild ? pickInt(-4, 9, rnd) : pickInt(0, 9, rnd) + height.get(a)! - height.get(b)!
      return pickInt(1, 15, rnd)
    }
    const g: GraphInput = { nodes, edges: pairs.map(([a, b]) => [a, b, number(a, b)]), start: nodes[0].id, directed }
    if (kind.ends?.[1]) g.end = nodes.at(-1)!.id
    // Something should be able to flow.
    if (flow && tries < 60 && !reach(g, 'S').has('T')) continue
    if (!g.edges.length && tries < 60) continue
    return g
  }
}

/** Every node that can be reached along the edges, with its number of steps. */
export function reach(g: GraphInput, from: string) {
  const steps = new Map([[from, 0]])
  for (const u of steps.keys()) for (const [a, b] of g.edges) for (const [p, q] of g.directed ? [[a, b]] : [[a, b], [b, a]]) if (p === u && !steps.has(q)) steps.set(q, steps.get(u)! + 1)
  return steps
}

/** Gives each node of a typed graph a place. */
function layout(ids: string[], edges: GraphInput['edges'], shape: GraphKind['shape'], start: string): GraphInput['nodes'] {
  if (shape === 'sides') {
    const isNumber = (id: string) => /^\d+$/.test(id)
    return [...spread(ids.filter(id => !isNumber(id)), 0), ...spread(ids.filter(isNumber).sort((a, b) => Number(a) - Number(b)), 1)]
  }
  let column: Map<string, number> | null = null
  if (shape === 'flow') {
    column = reach({ nodes: [], edges, start, directed: true }, start)
    for (const id of ids) if (!column.has(id)) column.set(id, 0)
  } else if (shape === 'ordered' || shape === 'stages') {
    // A node stands to the right of every node that points at it. With a loop there is no such order.
    column = new Map(ids.map(id => [id, 0]))
    let moved = true
    for (let round = 0; moved && round <= ids.length; round++) {
      moved = false
      for (const [a, b] of edges) if (column.get(b)! <= column.get(a)!) { column.set(b, column.get(a)! + 1); moved = true }
    }
    if (moved) column = null
  }
  if (column) {
    const last = Math.max(1, ...column.values())
    return ids.map(id => {
      const c = column.get(id)!
      const mates = ids.filter(other => column.get(other) === c)
      // Every second column is a little lower, so that a long edge does not run through the nodes between.
      return { id, x: c / last, y: Math.min(1, Math.max(0, (mates.indexOf(id) + 0.5) / mates.length + (c % 2 ? 0.1 : -0.06))) }
    })
  }
  return ids.map((id, i) => {
    const angle = Math.PI - (i / ids.length) * 2 * Math.PI
    return { id, x: 0.5 + Math.cos(angle) * 0.48, y: 0.5 - Math.sin(angle) * 0.48 }
  })
}

/** Returns the typed graph, or a sentence saying how to fix it. Nodes that were there before keep their places. */
export function readGraph(text: string, max: number, kind: GraphKind, old: GraphInput): GraphInput | string {
  const { number, low = 0, shape, ends } = kind
  const { directed } = old
  const like = number ? 'A B 7' : shape === 'sides' ? 'A 1' : 'A B'
  const edges: GraphInput['edges'] = []
  const ids = new Set<string>()
  for (const line of text.replace(/[−–]/g, '-').split(/[\n;,]+/).map(l => l.trim().toUpperCase()).filter(Boolean)) {
    const name = '([A-Z0-9]{1,2})'
    const m = new RegExp(`^${name}(?:\\s+${name}${number ? '\\s+(-?\\d{1,2})' : ''})?$`).exec(line)
    if (!m) return `“${line.slice(0, 20)}” will not work. Write two node names${number ? ` and a ${number}` : ''}, such as ${like}.`
    let [, a, b] = m
    ids.add(a)
    if (!b) continue
    const w = Number(m[3] ?? 1)
    if (w < low) return `${a} to ${b} is ${w}. The smallest ${number} here is ${low}.`
    if (a === b) return `The edge from ${a} to itself will not work. Join two different nodes.`
    if (shape === 'sides') {
      if (/^\d/.test(a)) [a, b] = [b, a]
      if (/^\d/.test(a) || !/^\d+$/.test(b)) return `“${line}” will not work. Join a letter to a number, such as ${like}.`
    }
    if (edges.some(([p, q]) => (p === a && q === b) || (!directed && p === b && q === a))) return `${a} and ${b} are joined twice. Keep one edge${directed ? ' in each direction' : ' between them'}.`
    edges.push([a, b, w])
    ids.add(a).add(b)
  }
  if (!edges.length) return `Enter at least one edge, such as ${like}.`
  if (ids.size > max) return `Use up to ${max} nodes. You have ${ids.size}.`
  const names = [...ids].sort((a, b) => (a < b ? -1 : 1))
  const flow = shape === 'flow' || shape === 'stages'
  const start = flow && ids.has('S') ? 'S' : ids.has(old.start) ? old.start : names[0]
  const end = flow && ids.has('T') ? 'T' : old.end && ids.has(old.end) && old.end !== start ? old.end : names.findLast(id => id !== start)!
  const before = new Map(old.nodes.map(p => [p.id, p]))
  const nodes = shape !== 'sides' && names.every(id => before.has(id)) ? names.map(id => before.get(id)!) : layout(names, edges, shape, start)
  return { nodes, edges, start, ...(ends?.[1] && { end }), directed }
}

/** The text that gives this graph back, with nodes that have no edge on lines of their own. */
export const writeGraph = (g: GraphInput, kind: GraphKind) =>
  [...g.edges.map(e => e.slice(0, kind.number ? 3 : 2).join(' ')), ...g.nodes.map(p => p.id).filter(id => !g.edges.some(e => e[0] === id || e[1] === id))].join('\n')
