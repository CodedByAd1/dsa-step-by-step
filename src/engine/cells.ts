import type { Action, Area, Op, Shape, Tone } from './types.ts'
import { inside } from './record.ts'

/** Places in every array on the stack and queue pages. */
export const SIZE = 8

/** One value on the stage. It keeps its id, so it glides from place to place. */
export interface Item { id: string; text: string; tone?: Tone }
/** An array with some of its places filled. */
export interface Slots {
  items: (Item | null)[]
  /** Variables that hold a place number. They may point just outside the array. */
  marks: [name: string, place: number][]
  /** A value on its way in or out. */
  hand?: { item: Item; place: number } | null
  /** Places at the start that can never be used again. */
  lost?: number
  title?: string
  /** The end is joined to the start. */
  wrap?: boolean
  /** Shown in the middle of a ring. */
  centre?: string
}

export const stackOps: { word: string; actions: Action[] } = {
  word: 'stack',
  actions: [{ op: 'push', label: 'Push', takes: 'key', adds: true }, { op: 'pop', label: 'Pop' }, { op: 'peek', label: 'Peek', looks: true }],
}
export const queueOps: { word: string; actions: Action[] } = {
  word: 'queue',
  actions: [{ op: 'enqueue', label: 'Enqueue', takes: 'key', adds: true }, { op: 'dequeue', label: 'Dequeue' }, { op: 'peek', label: 'Peek', looks: true }],
}
export const slotInput = { kind: 'ops' as const, min: 1, max: SIZE, phoneMax: SIZE }
export const slotLegend: [Tone, string][] = [['move', 'Going in or coming out'], ['look', 'Being read'], ['done', 'Result']]
export const fill = (op: string, ...keys: number[]) => keys.map((k): Op => [op, k])

const chip = (item: Item, x: number, y: number, w: number, h: number): Shape =>
  ({ id: `v:${item.id}`, kind: 'box', x, y, w, h, r: 5, tone: item.tone ?? 'idle', text: item.text, size: Math.min(17, h * 0.72, w / Math.max(1.5, item.text.length * 0.62)) })
const label = (id: string, text: string, x: number, y: number, tone: Tone = 'soft', size = 12.5): Shape => ({ id, kind: 'text', x, y, tone, text, size })

/** Several variables can hold the same place, so they share one label. */
function named(marks: Slots['marks']) {
  const at = new Map<number, string[]>()
  for (const [name, place] of marks) at.set(place, [...(at.get(place) ?? []), name])
  return [...at].map(([place, names]) => ({ place, id: `m:${names[0]}`, text: names.join(', ') }))
}

/** An array lying down, with its numbers below it. */
export function drawRow(s: Slots, a: Area, key = ''): Shape[] {
  const n = s.items.length
  const u = Math.min(74, (a.w - 6) / (n + 1.5))
  // A row with a title is short, so its value waits at the open end, and not above the row.
  const h = Math.min(44, u * 0.92, s.title ? a.h - 36 : (a.h - 40) / 2.2)
  const left = a.x + (a.w - n * u) / 2
  const above = s.title ? 17 : h + 8
  const below = s.title ? 16 : s.wrap ? 42 : 32
  const y = a.y + (a.h - (above + h + below)) / 2 + above + h / 2
  const x = (place: number) => left + (Math.max(-0.75, Math.min(n - 0.25, place)) + 0.5) * u
  const out: Shape[] = []
  if (s.title) out.push(label(`title:${key}`, s.title, a.x + 4 + s.title.length * 3.3, y - h / 2 - 9))
  if (s.wrap) {
    const [l, r, low] = [left - u * 0.3, left + n * u + u * 0.3, y + h / 2 + 35]
    const path = [[left + n * u, y], [r, y], [r, low], [l, low], [l, y], [left - 1, y]]
    path.slice(1).forEach(([x2, y2], i) => out.push({ id: `w:${i}`, kind: 'line', x: path[i][0], y: path[i][1], x2, y2, tone: 'line', width: 2, arrow: i === 4 }))
  }
  s.items.forEach((item, i) => {
    out.push({ id: `c:${key}${i}`, kind: 'box', x: x(i), y, w: u - 3, h, r: 6, tone: i < (s.lost ?? 0) ? 'dim' : 'line', hollow: i >= (s.lost ?? 0), width: 2 })
    out.push(label(`i:${key}${i}`, String(i), x(i), y + h / 2 + 9, 'soft', 12))
    if (item) out.push(chip(item, x(i), y, u - 9, h - 6))
  })
  for (const m of named(s.marks)) out.push(label(m.id + key, m.text, inside(m.text, x(m.place), a), y + h / 2 + 24, 'ink'))
  if (s.hand) out.push(s.title ? chip(s.hand.item, left + (n + 0.4) * u, y, u - 9, h - 6) : chip(s.hand.item, x(s.hand.place), y - h - 6, u - 9, h - 6))
  return out
}

/** An array standing up, so that a stack looks like a pile. */
export function drawPile(s: Slots, a: Area, key = ''): Shape[] {
  const n = s.items.length
  const foot = 26
  const u = Math.min(36, (a.h - foot - 4) / (n + 1.2))
  const w = Math.min(104, a.w * 0.42)
  const x = a.x + a.w / 2
  const base = a.y + (a.h + u * (n + 1.2) - foot + 4) / 2
  const y = (place: number) => (place < 0 ? base + 8 : base - (place + 0.5) * u)
  const out: Shape[] = []
  s.items.forEach((item, i) => {
    out.push({ id: `c:${key}${i}`, kind: 'box', x, y: y(i), w, h: u - 3, r: 5, tone: 'line', hollow: true, width: 2 })
    out.push(label(`i:${key}${i}`, String(i), x - w / 2 - 12, y(i), 'soft', 12))
    if (item) out.push(chip(item, x, y(i), w - 7, u - 7))
  })
  if (s.title) out.push(label(`title:${key}`, s.title, x, base + (s.marks.some(m => m[1] < 0) ? 21 : 13)))
  for (const m of named(s.marks)) {
    out.push(label(m.id + key, m.text, x + w / 2 + 34 + m.text.length * 2, y(m.place), 'ink'))
    out.push({ id: `a:${key}${m.id}`, kind: 'line', x: x + w / 2 + 24, y: y(m.place), x2: x + w / 2 + 5, y2: y(m.place), tone: 'ink', width: 2, arrow: true })
  }
  if (s.hand) out.push(chip(s.hand.item, x, y(n + 0.15), w - 7, u - 8))
  return out
}

/** An array bent into a circle, so that the last place is followed by the first. */
export function drawRing(s: Slots, a: Area): Shape[] {
  const n = s.items.length
  const outer = Math.min(a.w, a.h, 420) / 2 - 20
  const b = Math.min(48, outer * 0.42)
  const mid = outer - b / 2
  const [cx, cy] = [a.x + a.w / 2, a.y + a.h / 2]
  const at = (place: number, r: number) => {
    const turn = (place / n) * 2 * Math.PI - Math.PI / 2
    return [cx + Math.cos(turn) * r, cy + Math.sin(turn) * r]
  }
  const out: Shape[] = []
  s.items.forEach((item, i) => {
    const [x, y] = at(i, mid)
    out.push({ id: `c:${i}`, kind: 'box', x, y, w: b, h: b, r: 7, tone: 'line', hollow: true, width: 2 })
    const [ix, iy] = at(i, mid - b * 0.5 - (i % 2 ? 16 : 10))
    out.push(label(`i:${i}`, String(i), ix, iy, 'soft', 12))
    if (item) out.push(chip(item, x, y, b - 7, b - 7))
  })
  for (const m of named(s.marks)) {
    // A name stands beside its cell. Where there is no room for that, it stands above or below.
    const [x, y] = at(m.place, mid)
    const side = Math.sign(Math.round(x - cx))
    const beside = x + side * (b / 2 + 6 + m.text.length * 3.5)
    const fits = side && inside(m.text, beside, a) === beside
    out.push(fits ? label(m.id, m.text, beside, y, 'ink') : label(m.id, m.text, inside(m.text, x, a), y + (y > cy + 1 ? 1 : -1) * (b / 2 + 10), 'ink'))
  }
  if (s.centre) out.push(label('centre', s.centre, cx, cy + (s.hand ? 15 : 0), 'ink', 13))
  if (s.hand) out.push(chip(s.hand.item, cx, cy - 14, b - 7, b - 14))
  return out
}

/** A line of symbols that is read from left to right, with a stack and an answer below it. */
export interface Desk {
  row: Item[]
  /** Symbols that have left the row. A pale copy stays in their place. */
  away: string[]
  stack: Item[]
  /** The most the stack holds during this run. */
  room: number
  out?: Item[]
  /** Shown large where there is no output. */
  words?: string
}
export function drawDesk(d: Desk, box: { w: number; h: number }): Shape[] {
  const wide = Math.min(box.w - 12, 640)
  const left = (box.w - wide) / 2
  const u = Math.min(46, wide / d.row.length)
  const h = Math.min(34, u * 0.95)
  const out: Shape[] = [label('t:row', 'read from left to right', left + 66, 9)]
  const start = left + (wide - u * d.row.length) / 2
  d.row.forEach((item, i) => {
    const [x, y] = [start + (i + 0.5) * u, 20 + h / 2]
    if (d.away.includes(item.id)) out.push(label(`g:${i}`, item.text, x, y, 'soft', Math.min(15, h * 0.55)))
    else out.push(chip(item, x, y, u - 4, h))
  })

  const top = 20 + h + 14
  const base = box.h - 24
  const w = Math.min(96, wide * 0.28)
  const cell = Math.min(32, (base - top) / Math.max(4, d.room))
  const [l, r, high] = [left + 4, left + 12 + w, base - cell * Math.max(4, d.room) + 4]
  const wall = { kind: 'line' as const, tone: 'soft' as const, width: 3 }
  out.push({ id: 'u:l', ...wall, x: l, y: high, x2: l, y2: base + 3 }, { id: 'u:b', ...wall, x: l, y: base + 3, x2: r, y2: base + 3 }, { id: 'u:r', ...wall, x: r, y: base + 3, x2: r, y2: high })
  out.push(label('t:stack', 'stack', (l + r) / 2, base + 14))
  d.stack.forEach((item, i) => out.push(chip(item, (l + r) / 2, base - (i + 0.5) * cell, w - 4, cell - 3)))

  const from = r + 26
  const room = left + wide - from
  if (d.out) {
    const cols = Math.max(1, Math.floor(room / u))
    out.push(label('t:out', 'output', from + 20, top + 12))
    d.out.forEach((item, i) => out.push(chip(item, from + ((i % cols) + 0.5) * u, top + 24 + (Math.floor(i / cols) + 0.5) * (h + 6), u - 4, h)))
  } else if (d.words) out.push(label('words', d.words, from + room / 2, (top + base) / 2, 'ink', Math.min(30, room / (d.words.length * 0.56))))
  return out
}
