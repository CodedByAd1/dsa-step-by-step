import type { Item } from './cells.ts'
import { codeFor } from './lists.ts'
import { clamp, inside, replay } from './record.ts'
import { full } from './searchtree.ts'
import type { Action, Area, Box, Op, OpsInput, Shape, Tone, Topic } from './types.ts'

/** Places in a table. A prime number spreads keys better. */
export const M = 11
export const tableActions: Action[] = [
  { op: 'insert', label: 'Insert', takes: 'key', adds: true },
  { op: 'search', label: 'Search', takes: 'key', looks: true },
  { op: 'delete', label: 'Delete', takes: 'key' },
]
export const tableOps = { word: 'table', actions: tableActions, full }
/** 48, 15 and 26 all belong to place 4, so they collide. */
export const tableStart: OpsInput = { ops: [48, 72, 15, 61, 93, 26].map((k): Op => ['insert', k]) }
export const tableLegend: [Tone, string][] = [['look', 'Being checked'], ['move', 'New or moving'], ['done', 'Result'], ['dim', 'Deleted']]

/** A key that keeps its own id, so that it glides from place to place. */
export const keyItem = (key: number, tone?: Tone): Item => ({ id: String(key), text: String(key), tone })

/** A place in a table. A deleted key leaves a mark, because an empty place would end a search too early. */
export type Cell = Item | 'gone' | null

const words = (id: string, text: string, x: number, y: number, tone: Tone = 'soft', size = 12): Shape => ({ id, kind: 'text', x, y, tone, text, size })
/** In a thin chip the number nearly fills the height, so that it can still be read. */
export const chip = (item: Item, x: number, y: number, w: number, h: number): Shape =>
  ({ id: `v:${item.id}`, kind: 'box', x, y, w, h, r: Math.min(5, h / 4), tone: item.tone ?? 'idle', text: item.text, size: clamp(Math.min(Math.max(h * 0.66, Math.min(h * 0.95, 11)), w / Math.max(1.35, item.text.length * 0.64)), 7, 17) })
/** The calculation, at the top of the picture. */
export const sumLine = (text: string, box: Box): Shape[] => (text ? [words('sum', text, box.w / 2, 11, 'ink', Math.min(16, box.w / (text.length * 0.56)))] : [])

/** One row of places. `y` is its middle. The numbers go above or below it. */
export function drawPlaces(cells: Cell[], at: { x: number; w: number; y: number; h: number }, { key = '', above = false, lit = -1, names }: { key?: string; above?: boolean; lit?: number; names?: string[] } = {}): Shape[] {
  const u = at.w / cells.length
  const gap = clamp(u * 0.16, 2, 8)
  return cells.flatMap((cell, i): Shape[] => {
    const x = at.x + (i + 0.5) * u
    const name = names?.[i] ?? String(i)
    const on = i === lit
    return [
      { id: `c:${key}${i}`, kind: 'box', x, y: at.y, w: u - 2, h: at.h, r: 5, tone: on ? 'look' : 'line', hollow: true, width: on ? 3 : 2 },
      words(`i:${key}${i}`, name, x, at.y + (above ? -1 : 1) * (at.h / 2 + 8), on ? 'ink' : 'soft', clamp(u / (name.length * 0.7), 8, 12)),
      ...(cell === 'gone' ? [{ ...chip({ id: `gone:${key}${i}`, text: '×', tone: 'dim' }, x, at.y, u - gap, at.h - 6) }] : cell ? [chip(cell, x, at.y, u - gap, at.h - 6)] : []),
    ]
  })
}

export interface Table {
  cells: Cell[]
  sum: string
  /** Places looked at, in order. */
  tries: number[]
  hand: { item: Item; place: number } | null
}

/** One table, with the key above it and the order of the tries under it. */
export function drawTable(s: Table, box: Box): Shape[] {
  const n = s.cells.length
  const w = Math.min(box.w - 8, 66 * n)
  const u = w / n
  const h = Math.min(46, u * 0.95, (box.h - 96) / 2.1)
  const x0 = (box.w - w) / 2
  const y = 24 + (box.h - 24 - 2 * h - 72) / 2 + h * 1.5 + 6
  const x = (i: number) => x0 + (i + 0.5) * u
  const out = [...sumLine(s.sum, box), ...drawPlaces(s.cells, { x: x0, w, y, h }, { lit: s.tries.at(-1) })]
  const low = y + h / 2 + 27
  s.tries.forEach((p, t) => {
    // The same place can be tried twice. Then only the last try is shown.
    if (s.tries.lastIndexOf(p) === t) out.push({ id: `t:${p}`, kind: 'dot', x: x(p), y: low, r: Math.min(9, u * 0.36), tone: t === s.tries.length - 1 ? 'look' : 'sheet', text: String(t + 1), size: Math.min(12, u * 0.45) })
  })
  if (s.tries.length) {
    const text = 'order of tries'
    out.push(words('t:text', text, inside(text, x(s.tries[0]), { x: 0, w: box.w }), low + 31))
  }
  if (s.tries.length > 1) {
    const [p, q] = s.tries.slice(-2)
    const arrow = { kind: 'line' as const, y: low + 17, y2: low + 17, tone: 'ink' as const, width: 2 }
    if (q > p) out.push({ id: 'hop', ...arrow, x: x(p), x2: x(q), arrow: true })
    // Past the end, the search goes on from the start.
    else if (q < p) out.push({ id: 'hop:out', ...arrow, x: x(p), x2: x0 + w, arrow: true }, { id: 'hop', ...arrow, x: x0, x2: Math.max(x0 + 6, x(q)), arrow: true })
  }
  if (s.hand) out.push(chip(s.hand.item, x(s.hand.place), y - h - 6, u - clamp(u * 0.16, 2, 8), h - 6))
  return out
}

interface Probing {
  /** Place for try number i, which starts at 0. */
  place(key: number, i: number): number
  /** The calculation in numbers. */
  sum(key: number, i: number): string
  /** The most tries that can reach a new place. */
  tries: number
  /** Said when every try hit a taken place. */
  stuck: string
}

/** A table where every key lives in the table itself. The three kinds differ only in where they look next. */
export function probe({ ops }: OpsInput, { place, sum, tries: most, stuck }: Probing) {
  const cells: Cell[] = Array(M).fill(null)
  let tries: number[] = []
  let hand: Table['hand'] = null
  let line = ''
  let read = 0
  const count = () => cells.filter(c => c && c !== 'gone').length
  const { say, run } = replay(() => ({ 'Places read': read, 'Keys in the table': count() }), (): Table => ({
    cells: cells.map(c => (c && c !== 'gone' ? { ...c } : c)), sum: line, tries: tries.slice(), hand: hand && { place: hand.place, item: { ...hand.item } },
  }))

  /** Follows the tries. Returns the place of the key, or -1, and the first place that a new key can use. */
  function walk(key: number, at: { look: number; found: number; gone: number; empty: number }, held: Item | null) {
    let free = -1
    for (let i = 0; i < most; i++) {
      const p = place(key, i)
      const cell = cells[p]
      tries.push(p)
      read++
      line = sum(key, i)
      if (held) hand = { item: held, place: p }
      const start = i ? `Try ${i + 1}: place ${p}.` : `${key} belongs to place ${p}.`
      if (cell === 'gone') {
        if (free < 0) free = p
        say(at.gone, `${start} A deleted key left its mark here. ${held ? 'The new key may use this place later, but first' : 'So'} look further, because ${key} may be behind it.`)
      } else if (!cell) {
        if (free < 0) free = p
        say(at.empty, `${start} It is empty, so ${key} cannot be anywhere further on.`)
        return { found: -1, free }
      } else if (cell.text === String(key)) {
        cell.tone = 'done'
        say(at.found, `${start} It holds ${key}.`)
        return { found: p, free }
      } else {
        cell.tone = 'look'
        say(at.look, `${start} It holds ${cell.text}, not ${key}. This is a collision, so try another place.`)
        cell.tone = 'idle'
      }
    }
    return { found: -1, free }
  }

  if (!ops.length) say(0, `The table has ${M} places, and all are empty. Insert a key to begin.`)
  return run(ops, {
    insert(key) {
      const item = keyItem(key, 'move')
      // The same key may be in the table already. Two shapes need two ids.
      if (cells.some(c => c !== 'gone' && c?.id === item.id)) item.id += '+'
      hand = { item, place: place(key, 0) }
      line = sum(key, 0)
      say(0, `Insert ${key}. The hash function turns the key into a place: ${line}.`)
      const { found, free } = walk(key, { look: 2, found: 3, gone: 4, empty: 5 }, item)
      if (found >= 0) {
        hand = null
        return say(3, `${key} is in the table already, so nothing changes.`)
      }
      if (free < 0) return say(7, `${stuck} ${key} cannot go in.`)
      cells[free] = item
      hand = null
      const last = tries.at(-1)
      say(6, `${free === last ? `Put ${key} in place ${free}.` : `${key} is not in the table, so put it in place ${free}, the first one it may use.`} It took ${tries.length} ${tries.length === 1 ? 'try' : 'tries'}.`)
    },
    search(key) {
      line = sum(key, 0)
      say(0, `Search for ${key}. Go through the same places as an insert would: ${line}.`)
      const { found } = walk(key, { look: 2, found: 3, gone: 2, empty: 4 }, null)
      if (found >= 0) return say(3, `Found ${key} in place ${found} after ${tries.length} ${tries.length === 1 ? 'try' : 'tries'}.`)
      say(cells[tries.at(-1)!] ? 5 : 4, `${key} is not in the table. An insert would have put it in one of these places.`)
    },
    delete(key) {
      line = sum(key, 0)
      say(0, `Delete ${key}. First search for it: ${line}.`)
      const { found } = walk(key, { look: 1, found: 1, gone: 1, empty: 1 }, null)
      if (found < 0) return say(2, `${key} is not in the table, so there is nothing to delete.`)
      cells[found] = 'gone'
      say(3, `Take ${key} out and leave a mark. If place ${found} became empty, a search for a key behind it would stop here too early.`)
    },
  }, () => {
    for (const c of cells) if (c && c !== 'gone') c.tone = 'idle'
    tries = []
    hand = null
    line = ''
    read = 0
  })
}

/** Pseudocode of the three kinds of probing. `loop` and `place` are the lines that differ. */
export const probeCode = (loop: string, place: string) => codeFor({
  insert: ['insert(key)', loop, `    p = ${place}`, '    if table[p] = key, return', '    if table[p] is deleted, remember it', '    if table[p] is empty, stop looking', '  put key in the first place it may use', '  if there is none, report failure'],
  search: ['search(key)', loop, `    p = ${place}`, '    if table[p] = key, return p', '    if table[p] is empty, return not found', '  return not found'],
  delete: ['delete(key)', '  p = search(key)', '  if not found, return', '  mark table[p] as deleted'],
}, 'insert')

/** What the three topics with probing share. */
export const probing: Pick<Topic<OpsInput, Table>, 'input' | 'ops' | 'start' | 'legend' | 'draw'> = {
  // One place always stays empty, so that every search ends.
  input: { kind: 'ops', min: 1, max: M - 1, phoneMax: M - 1 },
  ops: tableOps,
  start: tableStart,
  legend: tableLegend,
  draw: drawTable,
}

/** Lists of keys that hang from their places. */
export function drawChains(chains: Item[][], a: Area, { key = '', title, lit = -1, hand, linked = false }: { key?: string; title?: string; lit?: number; hand?: Item | null; linked?: boolean } = {}): Shape[] {
  const n = chains.length
  const w = Math.min(a.w - 8, 66 * n)
  const u = w / n
  const x0 = a.x + (a.w - w) / 2
  const top = a.y + (title ? 16 : 0)
  const head = linked ? 16 : 6
  const most = Math.max(linked ? 3 : 2, ...chains.map((c, i) => c.length + (hand && i === lit ? 1 : 0)))
  const from = top + 16 + head + (linked ? 4 : 1)
  const step = Math.min(linked ? 38 : 26, (a.y + a.h - from - 2) / most)
  const h = step * (linked ? 0.74 : 0.86)
  const out: Shape[] = title ? [words(`title:${key}`, title, a.x + a.w / 2, a.y + 7, 'ink', 13)] : []
  chains.forEach((chain, i) => {
    const x = x0 + (i + 0.5) * u
    const on = i === lit
    out.push(words(`i:${key}${i}`, String(i), x, top + 8, on ? 'ink' : 'soft', 12))
    out.push(linked
      ? { id: `c:${key}${i}`, kind: 'box', x, y: top + 16 + head / 2, w: u - 4, h: head, r: 4, tone: on ? 'look' : 'line', hollow: true, width: on ? 3 : 2 }
      : { id: `c:${key}${i}`, kind: 'line', x: x - u / 2 + 2, y: top + 18, x2: x + u / 2 - 2, y2: top + 18, tone: on ? 'look' : 'line', width: on ? 4 : 2 })
    const all = hand && on ? [...chain, hand] : chain
    all.forEach((item, k) => {
      const y = from + (k + 0.5) * step
      if (linked) out.push({ id: `l:${key}${item.id}`, kind: 'line', x, y: k ? y - step + h / 2 : top + 16 + head / 2, x2: x, y2: y - h / 2, tone: 'ink', width: 2 })
      out.push({ ...chip(item, x, y, Math.min(48, u - 5), h), id: `v:${key}${item.id}` })
    })
  })
  return out
}
