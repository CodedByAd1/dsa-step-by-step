import type { Area, Shape, Tone } from './types.ts'
import type { TreeDot } from './tree.ts'

/** A node of a binary tree that someone typed in. */
export interface Plant {
  id: string
  text: string
  left: Plant | null
  right: Plant | null
  up: Plant | null
  depth: number
  /** Place from left to right, counting every node. */
  order: number
}

/** Grows the tree from its nodes, level by level, where - is an empty place. Returns the nodes in that order, so the root comes first. */
export function plant(tokens: string[]): Plant[] {
  const make = (text: string, up: Plant | null): Plant => ({ id: text, text, left: null, right: null, up, depth: up ? up.depth + 1 : 0, order: 0 })
  const nodes = [make(tokens[0], null)]
  for (let i = 1, p = 0; i < tokens.length; i += 2, p++) {
    const parent = nodes[p]
    if (tokens[i] !== '-') nodes.push((parent.left = make(tokens[i], parent)))
    if (i + 1 < tokens.length && tokens[i + 1] !== '-') nodes.push((parent.right = make(tokens[i + 1], parent)))
  }
  inOrder(nodes[0]).forEach((n, i) => { n.order = i })
  return nodes
}

export const inOrder = (n: Plant | null): Plant[] => (n ? [...inOrder(n.left), n, ...inOrder(n.right)] : [])

/** A tree typed level by level, such as 50 30 70 20 - 60. Returns its parts, or a sentence saying how to fix it. */
export function parseTree(text: string, max: number, levels = 5): string[] | string {
  const tokens = text.replace(/[−–]/g, '-').split(/[\s,;]+/).filter(Boolean).map(t => t.toUpperCase())
  while (tokens.at(-1) === '-') tokens.pop()
  if (!tokens.length) return 'Write the tree level by level, such as 50 30 70 20 40.'
  const bad = tokens.find(t => t !== '-' && !/^[A-Z0-9]{1,2}$/.test(t))
  if (bad) return `“${bad.slice(0, 12)}” will not work. Use numbers up to 99 or letters, with spaces between them.`
  if (tokens[0] === '-') return 'The first place is the root, so it cannot be empty.'
  const names = tokens.filter(t => t !== '-')
  const twice = names.find((t, i) => names.indexOf(t) < i)
  if (twice) return `${twice} is there twice. Give each node its own name.`
  if (names.length > max) return `Use up to ${max} nodes. You have ${names.length}.`
  // Every node opens two places on the next level, and an empty place opens none.
  let open = 1
  for (const t of tokens) {
    if (!open) return `There is no place left for ${t}. Every place above it is empty.`
    open += t === '-' ? -1 : 1
  }
  return plant(tokens).at(-1)!.depth >= levels ? `Use up to ${levels} levels. Put more nodes on the upper levels.` : tokens
}

export const dots = (nodes: Plant[], look: (n: Plant) => Partial<TreeDot> & { tone: Tone }): TreeDot[] =>
  nodes.map(n => ({ id: n.id, text: n.text, order: n.order, depth: n.depth, parent: n.up?.id, ...look(n) }))

/** Trees to start from. They run from a common shape to an unusual one. */
export const TREES = ['50 30 70 20 40 60 80', 'A B C D E F G H I', '1 2 3 4 - - 5 - 6 7', '10 20 30 40 50 60', 'P Q - R - S', '8 4 12 2 6 10 14 1 3 5 7 9 11 13 15']

/** A line of values under a tree, with its name in front. */
export function drawLine(id: string, name: string, items: { id: string; text: string; tone: Tone; alpha?: number }[], most: number, a: Area): Shape[] {
  const u = Math.min(40, (a.w - 58) / Math.max(1, most))
  const from = a.x + 58 + (a.w - 58 - u * most) / 2
  const size = Math.min(16, a.h * 0.6, u * 0.62)
  return [
    { id: `t:${id}`, kind: 'text', x: from - 8 - name.length * 3.2, y: a.y + a.h / 2, tone: 'soft', text: name, size: 12.5 },
    { id: `u:${id}`, kind: 'line', x: from, y: a.y + a.h, x2: from + u * most, y2: a.y + a.h, tone: 'line', width: 2 },
    ...items.map((item, i): Shape => ({ id: item.id, kind: 'box', x: from + (i + 0.5) * u, y: a.y + a.h / 2, w: u - 3, h: a.h - 5, r: 5, tone: item.tone, text: item.text, size, alpha: item.alpha })),
  ]
}
