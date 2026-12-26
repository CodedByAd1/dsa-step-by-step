import type { Box, Topic } from '../../engine/types.ts'
import type { BarsState } from '../../engine/bars.ts'
import { drawListAndTree } from '../../engine/listtree.ts'
import { clamp } from '../../engine/record.ts'
import { type Item, sorter, START } from '../../engine/sorter.ts'
import type { TreeDot } from '../../engine/tree.ts'

interface Node { item: Item; depth: number; parent?: Node; left?: Node; right?: Node }
interface TreeState extends BarsState {
  nodes: { id: number; v: number; depth: number; parent?: number; order: number; seen: boolean }[]
  /** The number on its way down, and the node it is next to. */
  guest?: { id: number; v: number; by: number }
}

function inOrder(node: Node | undefined): Node[] {
  return node ? [...inOrder(node.left), node, ...inOrder(node.right)] : []
}

function run(values: number[]) {
  let root: Node | undefined
  let guest: TreeState['guest']
  const seen = new Set<Item>()
  const k = sorter(values, 1, undefined, (): Pick<TreeState, 'nodes' | 'guest'> => ({
    guest,
    nodes: inOrder(root).map((d, order) => ({ id: d.item.id, v: d.item.v, depth: d.depth, parent: d.parent?.item.id, order, seen: seen.has(d.item) })),
  }))
  const { a, rows, bins, s, counts } = k
  bins.push([])

  k.step(0, `Here are ${a.length} numbers to sort. Tree sort puts them in a binary search tree, then reads the tree from left to right.`)
  for (let i = 0; i < values.length; i++) {
    const item = a[i]
    rows[0][i] = undefined
    bins[0].push(item)
    s.focus = item
    let at = root
    let node: Node = { item, depth: 0 }
    while (at) {
      const left = item.v < at.item.v
      guest = { id: item.id, v: item.v, by: at.item.id }
      k.compare(7, left ? `Is ${item.v} less than ${at.item.v}? Yes, so go to the left child.` : `Is ${item.v} less than ${at.item.v}? No, so go to the right child.`, at.item)
      node = { item, depth: at.depth + 1, parent: at }
      const next: Node | undefined = left ? at.left : at.right
      if (!next) at[left ? 'left' : 'right'] = node
      at = next
    }
    guest = undefined
    root ??= node
    counts.Writes++
    k.step(6, node.parent ? `There is no child here yet, so ${item.v} becomes the ${item.v < node.parent.item.v ? 'left' : 'right'} child of ${node.parent.item.v}.` : `The tree is empty, so ${item.v} becomes the root.`, { move: [item] })
  }
  s.focus = undefined
  k.step(3, 'Everything smaller than a node is on its left, and everything else is on its right. So reading from left to right gives sorted order.')
  inOrder(root).forEach(({ item, left }, at) => {
    bins[0].splice(bins[0].indexOf(item), 1)
    rows[0][at] = item
    seen.add(item)
    s.done.add(item)
    counts.Writes++
    k.step(15, `${left ? `Everything on the left of ${item.v} is written` : `${item.v} has nothing on its left`}, so write ${item.v} at position ${at}.`, { move: [item] })
  })
  return k.finish()
}

function draw(s: TreeState, box: Box) {
  const tone = new Map(s.bars.map(b => [b.id, b.tone]))
  const out = drawListAndTree(s.bars, s.nodes.map((d): TreeDot => ({
    id: String(d.id),
    // A number keeps its shape while it goes from the list into the tree and back. A copy stays behind in the tree.
    key: d.seen ? undefined : `b:${d.id}`,
    text: String(d.v),
    order: d.order,
    depth: d.depth,
    parent: d.parent === undefined ? undefined : String(d.parent),
    tone: tone.get(d.id)!,
  })), box)
  const by = s.guest && out.find(p => p.id === `b:${s.guest!.by}`)
  if (by) {
    const r = by.r!
    out.push({ id: `b:${s.guest!.id}`, kind: 'dot', x: clamp(by.x + (by.x > box.w / 2 ? -1 : 1) * (2 * r + 3), r, box.w - r), y: by.y, r, tone: 'focus', text: String(s.guest!.v), size: by.size })
  }
  return out
}

const topic: Topic<number[], TreeState> = {
  slug: 'tree-sort',
  title: 'Tree sort',
  input: { kind: 'numbers', min: 2, max: 31, phoneMax: 15 },
  start: START,
  legend: [['focus', 'Being added'], ['look', 'Being compared'], ['move', 'Just placed'], ['done', 'In its final place']],
  pseudo: [
    'treeSort(a)',
    '  for each v in a',
    '    insert(root, v)',
    '  walk(root)',
    '',
    'insert(node, v)',
    '  if node is empty, put v here',
    '  if v < the number in node',
    '    insert(left, v)',
    '  else',
    '    insert(right, v)',
    '',
    'walk(node)',
    '  if node is empty, return',
    '  walk(left)',
    '  write the number in node to a',
    '  walk(right)',
  ],
  tall: true,
  run,
  draw,
}
export default topic
