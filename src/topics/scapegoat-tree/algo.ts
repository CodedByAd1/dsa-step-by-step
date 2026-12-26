import type { OpsInput, Topic } from '../../engine/types.ts'
import { codeFor } from '../../engine/lists.ts'
import { plural } from '../../engine/record.ts'
import { drawSearchTree, inserts, listed, missing, type Node, search, searchCode, searchTree, size, treeInput, treeOps, type TreeState } from '../../engine/searchtree.ts'

const inOrder = (n: Node | null): Node[] => (n ? [...inOrder(n.left), n, ...inOrder(n.right)] : [])
/** The deepest level a tree of n keys may use. */
export const limit = (n: number) => Math.floor(Math.log(n) / Math.log(1.5) + 1e-9)

function run({ ops }: OpsInput) {
  const t = searchTree(['Comparisons', 'Nodes rebuilt'], n => ({ tag: String(size(n)) }))
  /** The most keys since the whole tree was last rebuilt. */
  let most = 0

  /** Rebuilds the part of the tree below a node. `at` is the first line of rebuild in the pseudocode. */
  function rebuild(top: Node, at: number) {
    const nodes = inOrder(top)
    const { up } = top
    t.count('Nodes rebuilt', nodes.length)
    t.paint(...nodes.map(n => [n, 'focus'] as [Node, 'focus']))
    t.say(at + 1, `List its ${nodes.length} keys in sorted order: ${listed(nodes.map(n => n.key))}.`)
    const build = (low: number, high: number, parent: Node | null): Node | null => {
      if (low > high) return null
      const mid = (low + high) >> 1
      const n = nodes[mid]
      n.up = parent
      n.left = build(low, mid - 1, n)
      n.right = build(mid + 1, high, n)
      return n
    }
    const side = up?.left === top ? 'left' : 'right'
    const middle = build(0, nodes.length - 1, up)!
    if (up) up[side] = middle
    else t.root = middle
    t.paint([middle, 'done'], ...nodes.filter(n => n !== middle).map(n => [n, 'focus'] as [Node, 'focus']))
    t.say(at + 2, `The middle key, ${middle.key}, goes on top. The same happens in each half, so this part is as low as it can be.`)
  }

  return t.play(ops, {
    search: search(t),
    insert(key) {
      const { last, found, seen: depth } = t.walk(key, 1, true)
      if (found) {
        t.paint([key, 'done'])
        return t.say(1, `${key} is already in the tree, so nothing changes.`)
      }
      const node = t.put(key, last)
      const n = t.size()
      most = Math.max(most, n)
      t.say(1, `${last ? `The ${key < last.key ? 'left' : 'right'} side of ${last.key} is empty, so ${key} goes there.` : `The tree is empty, so ${key} becomes the root.`} The small numbers count the keys in each part of the tree.`)
      t.edges.clear()
      if (depth <= limit(n)) {
        t.paint([node, 'done'])
        return t.say(2, `${key} is ${plural(depth, 'link')} below the root. A tree with ${plural(n, 'key')} may go down ${plural(limit(n), 'link')}, so nothing needs repair.`)
      }
      t.paint([node, 'move'])
      t.say(2, `${key} is ${depth} links below the root, but a tree with ${n} keys may only go down ${limit(n)}. Some node above ${key} is out of balance. Find it.`)
      let child = node
      for (;;) {
        const parent: Node = child.up!
        const [part, whole] = [size(child), size(parent)]
        const heavy = 3 * part > 2 * whole
        t.paint([node, 'move'], [parent, heavy ? 'move' : 'look'], [child === node ? null : child, 'focus'])
        t.say(4, `${parent.key} has ${plural(whole, 'key')} in its part, and ${part} of them ${part > 1 ? 'are' : 'is'} below ${child.key}. ${heavy ? `That is more than two thirds, so ${parent.key} gets the blame. It is the scapegoat.` : 'That is not more than two thirds, so go up.'}`)
        child = parent
        if (heavy) break
      }
      rebuild(child, 7)
      t.paint([key, 'done'])
      t.say(0, `${key} is in the tree, and the tree is low again. Most inserts need no rebuilding, so on average it is cheap.`)
    },
    delete(key) {
      const { last, found } = t.walk(key, 1)
      if (!found) {
        t.paint()
        return t.say(1, missing(key))
      }
      t.cut(last!, 1, 1, 1)
      t.paint()
      const n = t.size()
      if (!n) most = 0
      else if (3 * n < 2 * most) {
        t.paint([t.root, 'move'])
        t.say(2, `Only ${plural(n, 'key')} ${n > 1 ? 'are' : 'is'} left, and there were ${most} before. That is less than two thirds, so rebuild the whole tree.`)
        rebuild(t.root!, 6)
        most = n
        t.paint()
      }
      t.say(0, n ? `${key} is gone. The tree has ${plural(n, 'key')}, and at most ${most} since it was last rebuilt.` : `${key} is gone. The tree is empty now.`)
    },
  })
}

const rebuildCode = ['rebuild(node)', '  list the keys below node in sorted order', '  the middle key goes on top', '  do the same with the left and right half']
const topic: Topic<OpsInput, TreeState> = {
  slug: 'scapegoat-tree',
  title: 'Scapegoat tree',
  input: treeInput,
  ops: treeOps,
  start: { ops: inserts(40, 20, 60, 10, 30, 50, 70, 80, 90, 95, 98) },
  legend: [['look', 'Being checked'], ['move', 'Too deep, or to blame'], ['focus', 'Being rebuilt'], ['done', 'Result']],
  pseudo: codeFor({
    search: searchCode,
    insert: ['insert(key)', '  put key in the empty place', '  if depth <= log(n) / log(1.5), return', '  go up from the new node', '    until size(child) > 2/3 * size(node)', '  rebuild(node)', '', ...rebuildCode],
    delete: ['delete(key)', '  cut key out as in any search tree', '  if size(root) < 2/3 * largest size', '    rebuild(root)', '    largest size = size(root)', '', ...rebuildCode],
  }, 'insert'),
  run,
  draw: (s, box) => drawSearchTree(s, box),
}
export default topic
