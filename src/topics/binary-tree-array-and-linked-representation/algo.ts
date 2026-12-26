import type { Box, Shape, Tone, Topic } from '../../engine/types.ts'
import { drawRow } from '../../engine/cells.ts'
import { dots, parseTree, plant, type Plant } from '../../engine/plant.ts'
import { plural, recorder } from '../../engine/record.ts'
import { drawTree, type TreeDot } from '../../engine/tree.ts'

interface State {
  nodes: TreeDot[]
  /** The array, or nothing once each node keeps its own links. */
  array: ({ id: string; text: string; tone: Tone } | null)[] | null
  /** Links that lead nowhere are marked. */
  nulls: boolean
}

function run(tree: string[]) {
  const nodes = plant(tree)
  const place = new Map<Plant, number>()
  for (const n of nodes) place.set(n, n.up ? 2 * place.get(n.up)! + (n === n.up.left ? 1 : 2) : 0)
  const size = Math.max(...place.values()) + 1
  const stored = new Set<Plant>()
  let tones = new Map<Plant, Tone>()
  let linked = false
  let nulls = false
  const tone = (n: Plant) => tones.get(n) ?? 'idle'
  const { step, counts, frames } = recorder(['Array places', 'Empty places'], (): State => ({
    nodes: dots(nodes, n => ({ tone: tone(n), tag: stored.has(n) && !linked ? String(place.get(n)) : undefined, edge: tones.get(n) === 'move' && n.up ? 'focus' : undefined })),
    array: linked ? null : Array.from({ length: size }, (_, i) => {
      const n = nodes.find(m => place.get(m) === i)
      return n && stored.has(n) ? { id: n.id, text: n.text, tone: tone(n) } : null
    }),
    nulls,
  }))

  step(0, 'Memory has no branches, only numbered places. To store a tree in an array, give every node a place number, level by level.')
  for (const n of nodes) {
    const i = place.get(n)!
    stored.add(n)
    tones = new Map([[n, 'move'], ...(n.up ? [[n.up, 'look'] as const] : [])])
    counts['Array places'] = Math.max(counts['Array places'], i + 1)
    counts['Empty places'] = counts['Array places'] - stored.size
    if (!n.up) step(1, `The root, ${n.text}, goes to place 0.`)
    else step(i % 2 ? 3 : 4, `${n.text} is the ${i % 2 ? 'left' : 'right'} child of ${n.up.text}, which is at place ${place.get(n.up)}. So ${n.text} goes to place 2 × ${place.get(n.up)} + ${i % 2 ? 1 : 2} = ${i}.`)
  }
  const last = nodes.at(-1)!
  if (last.up) {
    tones = new Map([[last, 'look'], [last.up, 'done']])
    const i = place.get(last)!
    step(7, `Going up needs no link either. ${last.text} is at place ${i}, so its parent is at (${i} − 1) / 2, rounded down. That is place ${place.get(last.up)}, where ${last.up.text} is.`)
  }
  tones.clear()
  const empty = size - nodes.length
  step(0, empty
    ? `The tree has gaps, so ${plural(empty, 'place')} of ${size} ${empty > 1 ? 'are' : 'is'} wasted. A tree that leans to one side wastes the most: 10 nodes in a chain can need 1,023 places.`
    : 'No place is wasted, because this tree is complete. That is why heaps are stored in arrays.')
  linked = true
  step(9, 'The other way is a linked tree. Each node stores its value, a link to its left child and a link to its right child. The nodes can be anywhere in memory.')
  nulls = true
  const links = nodes.length - 1
  step(10, `A link with nothing to point at is null. ${plural(nodes.length, 'node')} have ${2 * nodes.length} links: ${links} in use and ${nodes.length + 1} null. Nothing else is wasted, whatever the shape.`)
  return frames
}

function draw(s: State, box: Box): Shape[] {
  if (s.array) {
    const foot = Math.min(76, box.h * 0.3)
    const tree = drawTree(s.nodes, { x: 8, y: -10, w: box.w - 16, h: box.h - foot + 14 })
    const out = drawRow({ items: s.array, marks: [], title: 'array' }, { x: 4, y: box.h - foot, w: box.w - 8, h: foot })
    // A copy of each value waits unseen behind its node, so that it flies into its place.
    const hidden = s.nodes.filter(n => !s.array!.some(c => c?.id === n.id)).map((n): Shape => {
      const at = tree.find(t => t.id === `n:${n.id}`)!
      return { id: `v:${n.id}`, kind: 'box', x: at.x, y: at.y, w: 20, h: 20, r: 5, tone: 'move', text: n.text, size: 12, alpha: 0 }
    })
    return [...hidden, ...tree, ...out]
  }
  const pitch = Math.min(64, (box.w - 12) / (s.nodes.length + 1))
  const levels = Math.max(...s.nodes.map(n => n.depth))
  const w = Math.min(96, pitch * 1.85)
  const h = Math.min(30, w * 0.42)
  const gap = levels ? Math.min(78, (box.h - h - 28) / levels) : 0
  const at = new Map(s.nodes.map(n => [n.id, { x: (box.w - pitch * (s.nodes.length - 1)) / 2 + n.order * pitch, y: 14 + h / 2 + n.depth * gap }]))
  const side = w * 0.25
  const out: Shape[] = []
  for (const n of s.nodes) {
    const { x, y } = at.get(n.id)!
    out.push({ id: `n:${n.id}`, kind: 'box', x, y, w: w - 4, h, r: 5, tone: 'idle', text: n.text, size: Math.min(16, h * 0.62, w * 0.24) })
    for (const s2 of [-1, 1]) {
      const px = x + s2 * (w / 2 - 2 - side / 2)
      out.push({ id: `p:${n.id}${s2}`, kind: 'box', x: px, y, w: side, h, r: 5, tone: 'soft' })
      const kid = s.nodes.find(k => k.parent === n.id && (k.order < n.order ? -1 : 1) === s2)
      if (kid) {
        const to = at.get(kid.id)!
        out.push({ id: `e:${kid.id}`, kind: 'line', x: px, y, x2: to.x, y2: to.y - h / 2 - 1, tone: 'ink', width: 2, arrow: true })
      } else if (s.nulls) out.push({ id: `z:${n.id}${s2}`, kind: 'line', x: px - side * 0.3, y: y + h * 0.3, x2: px + side * 0.3, y2: y - h * 0.3, tone: 'look', width: 2 })
    }
  }
  return out
}

const topic: Topic<string[], State> = {
  slug: 'binary-tree-array-and-linked-representation',
  title: 'Binary tree in memory',
  input: { kind: 'text', min: 1, max: 15, phoneMax: 15 },
  text: {
    fields: ['Tree by levels (- means empty)'],
    samples: [['50 30 70 20 40 60'], ['A B C D - - E'], ['1 2 - 3 - 4'], ['8 4 12 2 6 10 14 1 3 5 7 9 11 13 15'], ['P Q R - S - T']],
    read: ([text], max) => parseTree(text, max, 4),
    show: tree => [tree.join(' ')],
  },
  start: '50 30 70 20 40 - 80'.split(' '),
  legend: [['move', 'Being stored'], ['look', 'Its parent'], ['done', 'Result'], ['soft', 'Links to the children']],
  pseudo: [
    'store(root)',
    '  array[0] = root',
    '  for each node, where i is its place',
    '    array[2 * i + 1] = its left child',
    '    array[2 * i + 2] = its right child',
    '',
    'parent(i)',
    '  return array[(i - 1) / 2, rounded down]',
    '',
    'newNode(key)',
    '  left = null, right = null',
    '  return the node (left, key, right)',
  ],
  run,
  draw,
}
export default topic
