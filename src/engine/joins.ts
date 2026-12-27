import type { Box, Shape, Tone } from './types.ts'
import { drawRows, type Row } from './network.ts'
import { drawTree, type TreeDot } from './tree.ts'

/** A tree that is built from its leaves up: the two lightest trees are joined again and again. */
export interface Join { id: string; weight: number; name?: string; kids?: [Join, Join] }
export interface JoinState { nodes: TreeDot[]; columns: number; levels: number; rows: Row[]; /** Writes 0 and 1 on the links. */ bits: boolean }

/** All joins, worked out before the first picture, so that every node can stand at its final place from the beginning. */
export function joinAll(leaves: { name: string; weight: number }[]) {
  const first = leaves.map((l, i): Join => ({ id: String(i), ...l }))
  const joins: Join[] = []
  let waiting = [...first]
  const sorted = () => [...waiting].sort((p, q) => p.weight - q.weight || Number(p.id) - Number(q.id))
  while (waiting.length > 1) {
    const [a, b] = sorted()
    const made: Join = { id: String(first.length + joins.length), weight: a.weight + b.weight, kids: [a, b] }
    joins.push(made)
    waiting = [...waiting.filter(j => j !== a && j !== b), made]
  }
  const place = new Map<string, { order: number; depth: number; parent?: string }>()
  let order = 0
  let levels = 0
  const walk = (j: Join, depth: number, parent?: string) => {
    levels = Math.max(levels, depth)
    if (j.kids) walk(j.kids[0], depth + 1, j.id)
    place.set(j.id, { order: order++, depth, parent })
    if (j.kids) walk(j.kids[1], depth + 1, j.id)
  }
  walk(joins.at(-1) ?? first[0], 0)
  const all = [...first, ...joins]
  return {
    first, joins,
    /** The picture after `made` joins. */
    look(made: number, tone: (j: Join) => Tone, rows: Row[], bits = false): JoinState {
      const here = all.slice(0, first.length + made)
      const shown = new Set(here.map(j => j.id))
      return {
        columns: order, levels, rows, bits,
        nodes: here.map(j => {
          const p = place.get(j.id)!
          return { id: j.id, text: String(j.weight), tag: bits ? j.name : undefined, order: p.order, depth: p.depth, parent: p.parent && shown.has(p.parent) ? p.parent : undefined, tone: tone(j) }
        }),
      }
    },
    /** The trees that still have to be joined, the lightest first. */
    waiting(made: number) {
      const used = new Set(joins.slice(0, made).flatMap(j => j.kids!.map(k => k.id)))
      return all.slice(0, first.length + made).filter(j => !used.has(j.id)).sort((p, q) => p.weight - q.weight || Number(p.id) - Number(q.id))
    },
  }
}

export function drawJoins(s: JoinState, box: Box): Shape[] {
  const small = box.h < 200 || !s.rows.length
  const beside = !small && box.w > box.h * 1.6
  const side = small ? 0 : beside ? Math.min(270, box.w * 0.34) : Math.min(box.h * 0.38, 100)
  const [w, h] = [beside ? box.w - side : box.w, beside ? box.h : box.h - side]
  const tree = drawTree(s.nodes, { x: 6, y: -10, w: w - 12, h: h + (s.bits ? 10 : 22) }, { part: 0.85, largest: 18, columns: s.columns, levels: s.levels })
  const out = [...tree]
  if (s.bits) for (const e of tree) {
    if (e.kind !== 'line') continue
    const right = e.x2! > e.x
    out.push({ id: `b${e.id}`, kind: 'text', x: (e.x + e.x2!) / 2 + (right ? 7 : -7), y: (e.y + e.y2!) / 2 - 3, tone: 'ink', text: right ? '1' : '0', size: 12 })
  }
  return small ? out : [...out, ...drawRows(s.rows, beside ? { x: w, y: 8, w: side, h: h - 8 } : { x: 0, y: h, w: box.w, h: side })]
}
