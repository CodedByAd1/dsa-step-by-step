import type { Area, Op, Shape, Tone } from './types.ts'
import { inside, replay } from './record.ts'

/** One node on the stage, or the word null. */
export interface Cell {
  id: string
  text: string
  tone: Tone
  /** Place in its lane, counting from 0. Long lanes turn round at the edge and run back, like a road. */
  slot: number
  lane?: number
  /** Out of the chain, so it hangs below its place. */
  off?: boolean
  /** Its pointer is on the other side. */
  flip?: boolean
  /** Variables that point here, such as head. */
  name?: string
  /** Small label under the node. */
  tag?: string
  none?: boolean
  /** Its previous pointer is null. */
  first?: boolean
}
export interface Link { from: string; to: string; back?: boolean; tone?: Tone }
export interface Chain {
  cells: Cell[]
  links: Link[]
  /** Places kept free in each lane, so the picture keeps its size during a run. */
  room: number[]
  /** Pointer cells in each node. */
  parts: 0 | 1 | 2
  /** Nodes can hang below their row. */
  lift?: boolean
  /** The last node points back at the first. */
  ring?: boolean
  under?: boolean
  titles?: string[]
}

const NAMES = 17
const UNDER = 14

export function drawChain(c: Chain, area: Area): Shape[] {
  const edge = c.ring ? 18 : 6
  const tall = area.h - (c.ring ? 14 : 0)
  const under = c.under || c.titles ? UNDER : 0
  // A hanging node has its name below it.
  const extra = NAMES + (c.lift ? 8 + Math.max(under, 15) : under) + 4
  const layers = c.lift ? 2 : 1
  const rowsFor = (cols: number) => c.room.reduce((n, r) => n + Math.ceil(r / cols), 0)
  let cols = 0
  let u = 0
  // More rows are only worth it when they make the nodes clearly larger.
  for (let k = Math.max(...c.room); k > 1; k--) {
    const fit = Math.min(90, (area.w - 2 * edge) / k, (tall / rowsFor(k) - extra) / (0.44 * layers))
    if (fit > u * 1.15) [cols, u] = [k, fit]
  }
  const w = u * 0.7
  const h = u * 0.44
  const part = Math.min(14, Math.max(7, u * 0.16))
  const rows = rowsFor(cols)
  const band = Math.min(tall / rows, extra + h * layers + 20)
  const top = area.y + (tall - band * rows) / 2
  const left = area.x + (area.w - cols * u) / 2
  const starts = c.room.map((_, lane) => c.room.slice(0, lane).reduce((n, r) => n + Math.ceil(r / cols), 0))
  const place = (cell: Cell) => {
    const row = Math.floor(cell.slot / cols)
    const col = cell.slot % cols
    const turned = row % 2 === 1
    return {
      cell,
      x: left + ((turned ? cols - 1 - col : col) + 0.5) * u,
      y: top + (starts[cell.lane ?? 0] + row) * band + NAMES + h / 2 + (cell.off ? h + 8 : 0),
      dir: (turned ? -1 : 1) * (cell.flip ? -1 : 1),
      w: cell.none ? Math.min(30, u * 0.8) : w,
      h: cell.none ? 16 : h,
    }
  }
  const at = new Map(c.cells.map(cell => [cell.id, place(cell)]))
  const out: Shape[] = []
  c.titles?.forEach((text, lane) => out.push({ id: `title:${lane}`, kind: 'text', x: left + u * 0.15 + text.length * 3.1, y: top + starts[lane] * band + NAMES + h + 9, tone: 'soft', text, size: 12 }))
  for (const p of at.values()) {
    const { cell, x, y, dir } = p
    if (cell.none) out.push({ id: `n:${cell.id}`, kind: 'text', x, y, tone: 'soft', text: 'null', size: Math.min(14, u * 0.3) })
    else {
      const inner = w - part * c.parts
      const shift = c.parts === 1 ? (-dir * part) / 2 : 0
      out.push({ id: `n:${cell.id}`, kind: 'box', x: x + shift, y, w: inner, h, r: 5, tone: cell.tone, text: cell.text, size: Math.min(17, h * 0.55, inner / Math.max(1.4, cell.text.length * 0.6)) })
      if (c.parts) out.push({ id: `q:${cell.id}`, kind: 'box', x: x + dir * (w - part) / 2 + dir, y, w: part, h, r: 3, tone: cell.tone })
      if (c.parts === 2) out.push({ id: `r:${cell.id}`, kind: 'box', x: x - dir * (w - part) / 2 - dir, y, w: part, h, r: 3, tone: cell.tone, text: cell.first ? '/' : undefined, size: 13 })
    }
    if (cell.name) out.push({ id: `name:${cell.id}`, kind: 'text', x: inside(cell.name, x, area), y: cell.off ? y + h / 2 + 9 : y - p.h / 2 - 8, tone: 'ink', text: cell.name, size: 12.5 })
    if (cell.tag) out.push({ id: `tag:${cell.id}`, kind: 'text', x, y: y + h / 2 + 8, tone: 'soft', text: cell.tag, size: 12 })
  }
  const bottom = top + band * rows + 2
  for (const { from, to, back, tone = 'soft' } of c.links) {
    const a = at.get(from)!
    const b = at.get(to)!
    const id = `l:${from}:${back ? 'p' : 'n'}`
    const width = tone === 'soft' ? 2 : 3
    const side = a.dir * (back ? -1 : 1)
    const gap = c.parts === 2 ? h * 0.18 : 0 // the two directions run side by side
    const ax = a.x + side * ((w - part) / 2 + 1)
    const round = !a.cell.flip && (back ? b.cell.slot >= a.cell.slot : b.cell.slot <= a.cell.slot)
    if (round) {
      const inset = back ? 6 : 0
      const wall = Math.max(area.x + 5, left + u * 0.15 - 20) + inset
      const floor = bottom - inset + 4
      const last = back ? b : a
      // The last node leaves on the right, goes under the list and up the left wall. In a row that runs left, it is already there.
      const outer = last.dir > 0 ? last.x + w / 2 + 9 - inset / 2 : wall
      const low = last.dir > 0 ? floor : last.y
      const [ay, by] = back ? [a.y + gap, b.y + gap] : [a.y - gap, b.y - gap]
      const points = back
        ? [[ax, ay], [wall, ay], [wall, low], [outer, low], [outer, by], [b.x + b.dir * (w / 2 + 2), by]]
        : [[ax, ay], [outer, ay], [outer, low], [wall, low], [wall, by], [b.x - b.dir * (w / 2 + 2), by]]
      points.slice(1).forEach(([x2, y2], i) => {
        const [x, y] = points[i]
        out.push({ id: `${id}:${i}`, kind: 'line', x, y, x2, y2, tone, width, arrow: i === points.length - 2 })
      })
      continue
    }
    // Aim at the nearest part of the other node, so that neighbours are joined by a straight line.
    const near = (v: number, mid: number, half: number) => Math.max(mid - half, Math.min(mid + half, v))
    let [sx, sy] = [ax, a.y]
    let [tx, ty] = [near(sx, b.x, Math.max(0, b.w / 2 - 6)), near(sy, b.y, Math.max(0, b.h / 2 - 4))]
    const len = Math.hypot(tx - sx, ty - sy) || 1
    const [ox, oy] = [((ty - sy) / len) * gap, (-(tx - sx) / len) * gap]
    sx += ox; tx += ox; sy += oy; ty += oy
    let enter = 0
    for (const [s, t, mid, half] of [[sx, tx, b.x, b.w / 2 + 2], [sy, ty, b.y, b.h / 2 + 2]]) if (s !== t) enter = Math.max(enter, ((t > s ? mid - half : mid + half) - s) / (t - s))
    enter = Math.min(1, enter)
    out.push({ id, kind: 'line', x: sx, y: sy, x2: sx + (tx - sx) * enter, y2: sy + (ty - sy) * enter, tone, width, arrow: true })
  }
  return out
}

export interface Node { id: number; key: number; tag?: string; next?: Node | null; prev?: Node | null }
type Marks = Partial<Record<Tone, Node | null>>
export interface Work { followed: number; changed: number; writes: number; nodes: number }

/** Shared by every topic made of linked nodes. It keeps the real pointers, and the picture is drawn from them. */
export function linked(o: { doubly?: boolean; circular?: boolean; under?: boolean; most: number; count(w: Work): Record<string, number> }) {
  /** The nodes in their places on the stage. */
  const row: Node[] = []
  /** The variables shown on the stage. */
  const at: Record<string, Node | null | undefined> = {}
  const kept = new Set<string>()
  const off = new Set<Node>()
  const changed = new Set<string>()
  const work: Work = { followed: 0, changed: 0, writes: 0, nodes: 0 }
  let marks: Marks = {}
  let room = 4
  let made = 0
  let places = false

  const { say: record, run } = replay(() => o.count({ ...work, nodes: row.length }), (): Chain => {
    const names = (n: Node | null) => Object.keys(at).filter(k => at[k] === n).join(', ') || undefined
    const cells = row.map((n, slot): Cell => ({
      id: String(n.id), text: String(n.key), slot, off: off.has(n), name: names(n), first: o.doubly && n.prev === null,
      tag: n.tag ?? (places && !off.has(n) ? String(slot) : undefined),
      tone: (Object.keys(marks) as Tone[]).find(t => marks[t] === n) ?? 'idle',
    }))
    const none = !o.circular || !row.length
    if (none) cells.push({ id: 'null', text: 'null', none: true, tone: 'soft', slot: row.length, name: names(null) })
    const links: Link[] = []
    for (const n of row) {
      for (const field of ['next', 'prev'] as const) {
        const to = n[field]
        if (to === undefined || (to === null && (field === 'prev' || !none))) continue
        links.push({ from: String(n.id), to: to ? String(to.id) : 'null', back: field === 'prev', tone: changed.has(field + n.id) ? 'move' : 'soft' })
      }
    }
    return { cells, links, room: [room], parts: o.doubly ? 2 : 1, lift: true, ring: o.circular, under: places || o.under }
  })

  const L = {
    row, at, work,
    /** Records a step. Links changed since the last step are coloured. */
    say(line: number, note: string, tones: Marks = {}) {
      marks = tones
      record(line, note)
      changed.clear()
    },
    /** A new node, hanging below the place it will take. */
    make(key: number, slot: number, tag?: string) {
      const n: Node = { id: made++, key, tag }
      row.splice(slot, 0, n)
      off.add(n)
      work.writes++
      return n
    },
    link(n: Node, field: 'next' | 'prev', to: Node | null) {
      n[field] = to
      changed.add(field + n.id)
      work.changed++
      work.writes++
    },
    /** Moves a variable that belongs to the structure, such as head. */
    point(name: string, to: Node | null) {
      at[name] = to
      work.changed++
      work.writes++
    },
    follow(n: Node, field: 'next' | 'prev' = 'next') {
      work.followed++
      return n[field] ?? null
    },
    settle: () => off.clear(),
    lift: (n: Node) => off.add(n),
    drop(n: Node) {
      row.splice(row.indexOf(n), 1)
      off.delete(n)
    },
    /** `names` belong to the structure. Other variables disappear when an operation ends. */
    play(ops: Op[], names: string[], actions: Record<string, (key: number, place: number) => void>, adds: string[], empty: string) {
      for (const name of names) {
        kept.add(name)
        at[name] = null
      }
      const begin = (last: boolean) => {
        for (const name of Object.keys(at)) if (!kept.has(name)) delete at[name]
        off.clear()
        changed.clear()
        Object.assign(work, { followed: 0, changed: 0, writes: 0 })
        room = Math.max(4, row.length + (o.circular ? 1 : 2))
        places = last && /^(at|search)$/.test(ops.at(-1)![0])
      }
      const checked = Object.fromEntries(Object.entries(actions).map(([op, act]) => [op, (key: number, place: number) => {
        if (!adds.includes(op) || row.length < o.most) return act(key, place)
        L.say(0, `This picture has room for ${o.most} nodes, so ${key} is not added. A real one can grow until the memory is full.`)
      }]))
      if (!ops.length) L.say(0, empty)
      return run(ops, checked, begin)
    },
  }
  return L
}
