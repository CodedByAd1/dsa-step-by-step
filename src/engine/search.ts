import type { Area, Box, Shape, Tone } from './types.ts'
import { type Board, type Boards, drawBoards } from './boards.ts'
import { clamp, recorder } from './record.ts'

/** One decision in a tree of decisions. */
export interface Branch {
  id: number
  /** The root has none, written as -1. */
  parent: number
  text: string
  /** Written small under it, such as its bound. */
  tag?: string
  tone: Tone
  /** The link to its parent lights up. */
  way?: boolean
}
/** Places in the finished tree. They are filled in at the end of a run, so that nothing moves while the tree grows. */
interface Plan { column: number[]; depth: number[]; columns: number; levels: number }
export interface Search extends Boards { nodes: Branch[]; plan: Plan }

/** Records a search that grows a tree. `boards` says what to show beside it. */
export function searcher(counts: string[], boards: () => Board[]) {
  const nodes: Branch[] = []
  const plan: Plan = { column: [], depth: [], columns: 1, levels: 1 }
  const rec = recorder(counts, (): Search => ({ ways: [boards().map(b => [b])], nodes: nodes.map(n => ({ ...n })), plan }))
  return {
    ...rec,
    nodes,
    add(text: string, parent = -1, tone: Tone = 'idle', tag?: string) {
      const node: Branch = { id: nodes.length, parent, text, tag, tone }
      nodes.push(node)
      return node
    },
    /** Lights up the way from the root to this node. */
    light(id: number) {
      for (const n of nodes) n.way = false
      for (let i = id; i >= 0; i = nodes[i].parent) nodes[i].way = true
    },
    end() {
      const kids = nodes.map(() => [] as number[])
      nodes.forEach(n => n.parent >= 0 && kids[n.parent].push(n.id))
      let next = 0
      const walk = (i: number, depth: number) => {
        plan.depth[i] = depth
        plan.levels = Math.max(plan.levels, depth)
        kids[i].forEach(k => walk(k, depth + 1))
        plan.column[i] = kids[i].length ? (plan.column[kids[i][0]] + plan.column[kids[i].at(-1)!]) / 2 : next++
      }
      walk(0, 0)
      plan.columns = next
      return rec.frames
    },
  }
}

function drawBranches({ nodes, plan }: Search, a: Area): Shape[] {
  const pitch = Math.min(64, (a.w - 8) / plan.columns)
  const tags = nodes.some(n => n.tag)
  const foot = tags ? 14 : 0
  const r = clamp(Math.min(pitch * 0.44, (a.h - 8 - foot * (plan.levels + 1)) / (2.7 * plan.levels + 2)), 3, 17)
  const gap = Math.min(62, (a.h - 8 - 2 * r - foot) / plan.levels)
  const left = a.x + (a.w - pitch * plan.columns) / 2
  const top = a.y + 4 + r + Math.max(0, (a.h - 8 - 2 * r - foot - gap * plan.levels) / 2)
  const at = (i: number) => ({ x: left + (plan.column[i] + 0.5) * pitch, y: top + plan.depth[i] * gap })
  const longest = Math.max(1, ...nodes.map(n => n.text.length))
  // In a crowded tree the numbers go first. The note above the picture still says them.
  const size = Math.min(15, (r * 1.75) / Math.max(1.3, longest * 0.58))
  const room = pitch >= Math.max(1, ...nodes.map(n => n.tag?.length ?? 0)) * 6 + 2 && gap > 2 * r + 10
  return [
    ...nodes.filter(n => n.parent >= 0).map((n): Shape => {
      const [p, c] = [at(n.parent), at(n.id)]
      return { id: `e:${n.id}`, kind: 'line', x: p.x, y: p.y, x2: c.x, y2: c.y, tone: n.way ? 'focus' : 'line', width: n.way ? 4 : 2 }
    }),
    ...nodes.flatMap((n): Shape[] => {
      const p = at(n.id)
      return [
        { id: `n:${n.id}`, kind: 'dot', ...p, r, tone: n.tone, text: size >= 7 ? n.text : undefined, size },
        // The small box keeps the links from running through the number.
        ...(n.tag && room ? [{ id: `t:${n.id}`, kind: 'box' as const, x: p.x, y: p.y + r + 7.5, w: n.tag.length * 6 + 3, h: 12, r: 3, tone: 'sheet' as const, text: n.tag, size: 11 }] : []),
      ]
    }),
  ]
}

export function drawSearch(s: Search, box: Box): Shape[] {
  const all = { x: 0, y: 0, ...box }
  const lines = s.ways[0]
  // On the smallest pictures there is only room for the tree.
  if (!lines.length || (box.w < 480 && box.h < 200)) return drawBranches(s, all)
  if (box.w > box.h * 1.6) {
    const w = clamp(box.w * 0.4, 190, 330)
    return [...drawBranches(s, { ...all, w: box.w - w }), ...drawBoards(s, box, { ...all, x: box.w - w, w })]
  }
  const h = Math.min(box.h * 0.48, lines.flat().reduce((sum, b) => sum + (typeof b === 'string' ? 0 : (b.cells.length + (b.cols ? 0.8 : 0)) * 24 + (b.title ? 17 : 0) + 6), 6))
  return [...drawBranches(s, { ...all, h: box.h - h }), ...drawBoards(s, box, { ...all, y: box.h - h, h })]
}
