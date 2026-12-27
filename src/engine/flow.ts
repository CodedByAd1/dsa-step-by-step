import { drawn, type GraphInput, type GraphKind } from './graphs.ts'
import { chips, film, names, type Net, network } from './network.ts'
import type { Frame } from './types.ts'
import { plural } from './record.ts'

/** One step a path can take: forward along an edge with free space, or back along one that carries something. */
export interface Move { from: string; to: string; i: number; back: boolean; room: number }

/** The flow on every edge, and where more could go. */
export function pipes(g: GraphInput) {
  const flow = g.edges.map(() => 0)
  const moves = (u: string): Move[] => g.edges.flatMap(([a, b, cap], i): Move[] => [
    ...(a === u && flow[i] < cap ? [{ from: a, to: b, i, back: false, room: cap - flow[i] }] : []),
    ...(b === u && flow[i] > 0 ? [{ from: b, to: a, i, back: true, room: flow[i] }] : []),
  ]).sort((p, q) => (p.to < q.to ? -1 : p.to > q.to ? 1 : 0))
  return {
    flow, moves,
    text: (i: number) => `${flow[i]}/${g.edges[i][2]}`,
    push(path: Move[]) {
      const room = Math.min(...path.map(m => m.room))
      for (const m of path) flow[m.i] += m.back ? -room : room
      return room
    },
  }
}
const say = (path: Move[]) => [path[0].from, ...path.map(m => m.to)].join(', ')
export const pushed = (path: Move[], room: number, total: number) => {
  const back = path.filter(m => m.back)
  return `Send ${room} along ${say(path)}. ${back.length ? `On ${names(back.map(m => `${m.to}–${m.from}`))} we go against the arrow, so ${room} less flows there. ` : ''}The total is now ${total}.`
}
export const room = (path: Move[]) => {
  const least = path.reduce((p, q) => (q.room < p.room ? q : p))
  return `${path.some(m => m.back) ? 'Against an arrow, the free space is what flows there now. ' : ''}The least free space is ${least.room}, between ${least.from} and ${least.to}. So ${least.room} more can go this way.`
}
/** Why the total cannot be beaten. */
export function cut(g: GraphInput, near: Set<string>, total: number) {
  const over = g.edges.filter(([a, b]) => near.has(a) && !near.has(b))
  return over.length
    ? `Only ${names([...near].sort())} can still be reached. All edges out of there are full: ${names(over.map(([a, b, c]) => `${a}–${b} (${c})`))}. Together they carry ${total}, so ${total} is the maximum flow.`
    : `No edge leads on from ${names([...near].sort())}, so nothing can reach the sink. The maximum flow is 0.`
}

/** Ford-Fulkerson: the search for a path goes deep, or level by level as Edmonds and Karp do. */
export function augment(g: GraphInput, level: boolean): Frame<Net>[] {
  const { flow, moves, text, push } = pipes(g)
  const [s, t] = [g.start, g.end!]
  let seen = new Map<string, Move | null>()
  let waiting: string[] = []
  let u = ''
  let path: Move[] = []
  let total = 0
  const { step, counts, frames } = film(g, ['Edges checked', 'Paths found', 'Total flow'], () => {
    counts['Total flow'] = total
    const used = new Set([...seen.values()].map(m => m?.i))
    return {
      node: id => ({ tone: path.some(m => m.from === id || m.to === id) ? 'done' : id === u ? 'focus' : waiting.includes(id) ? 'move' : seen.has(id) ? 'look' : 'idle', ring: id === s || id === t ? 'ink' : undefined }),
      edge: (_a, _b, i) => ({ tone: path.some(m => m.i === i) ? 'done' : used.has(i) ? 'look' : flow[i] === g.edges[i][2] ? 'soft' : flow[i] ? 'focus' : null, text: text(i) }),
      rows: [{ name: level ? 'Queue' : 'Path of the search', items: chips(level ? waiting : path.length ? [s, ...path.map(m => m.to)] : [...waiting, ...(u ? [u] : [])], id => (path.length ? 'done' : id === u ? 'focus' : 'move')), room: g.nodes.length }],
    }
  })
  const trace = () => {
    const out: Move[] = []
    for (let m = seen.get(t)!; m; m = seen.get(m.from)!) out.unshift(m)
    return out
  }
  step(1, `How much can flow from ${s} to ${t}? The label 0/7 means that 0 flows now and at most 7 fits. At first nothing flows anywhere.`)
  for (;;) {
    seen = new Map([[s, null]])
    waiting = []
    path = []
    if (level) {
      waiting.push(s)
      while (waiting.length && !seen.has(t)) {
        u = waiting.shift()!
        const fresh: string[] = []
        for (const m of moves(u)) {
          counts['Edges checked']++
          if (seen.has(m.to)) continue
          seen.set(m.to, m)
          fresh.push(m.to)
          waiting.push(m.to)
        }
        step(3, `Search level by level. From ${u}, there is free space to ${fresh.length ? `${names(fresh)}, not seen before` : 'no new node'}.${fresh.includes(t) ? ` ${t} is reached.` : ''}`)
      }
    } else {
      const go = (x: string): boolean => {
        u = x
        if (x === t) return true
        if (x !== s) step(3, `Go as deep as we can. From ${seen.get(x)!.from} there is free space to ${x}, so go there.`)
        for (const m of moves(x)) {
          counts['Edges checked']++
          if (seen.has(m.to)) continue
          seen.set(m.to, m)
          waiting.push(x)
          if (go(m.to)) return true
          waiting.pop()
          u = x
          step(3, `${m.to} is a dead end. Step back to ${x}.`)
        }
        return false
      }
      go(s)
    }
    u = ''
    if (!seen.has(t)) break
    const next = trace()
    path = next
    waiting = []
    seen = new Map()
    counts['Paths found']++
    step(5, `A path is found: ${say(path)}. ${room(path)}`)
    total += Math.min(...path.map(m => m.room))
    const sent = push(path)
    step(7, pushed(path, sent, total))
  }
  waiting = []
  path = []
  const reached = new Set(seen.keys())
  seen = new Map([...reached].map(id => [id, null]))
  step(4, `There is no path with free space left. ${cut(g, reached, total)}`)
  return frames
}

export const flowTopic = {
  ...network,
  input: { ...network.input, max: 10 },
  graph: { directed: true, number: 'capacity', ends: ['Source', 'Sink'], shape: 'flow' } satisfies GraphKind as GraphKind,
  start: drawn('S 0 50, A 32 8, B 34 90, C 68 10, D 66 88, T 100 50', 'S A 9, S B 3, A B 7, A C 8, B D 8, C T 8, D T 9', { directed: true, end: 'T' }),
}
