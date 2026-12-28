import type { OpsInput, Topic } from '../../engine/types.ts'
import { codeFor } from '../../engine/lists.ts'
import { drawSearchTree, inserts, type Node, searchTree, sideL, treeActions, treeInput, treeOps, type TreeState } from '../../engine/searchtree.ts'
import { plural } from '../../engine/record.ts'

function run({ ops }: OpsInput) {
  const t = searchTree(['Comparisons', 'Rotations'])

  /** Rotates a node up to the root of its tree. `at` is the first line of splay in the pseudocode. */
  function splay(node: Node, at: number) {
    if (!node.up) {
      t.paint([node, 'done'])
      return t.say(at + 1, `${node.key} is already the root, so no rotation is needed.`)
    }
    while (node.up) {
      const parent = node.up
      const top = parent.up
      if (!top) {
        t.paint([node, 'move'], [parent, 'look'])
        t.letters(node)
        t.say(at + 2, `${parent.key} is the root, so one rotation is left. ${node.key} is its ${sideL(node)} child. With only one letter, this step is called zig.`)
        t.lift(node)
        t.paint([node, 'done'], [parent, 'look'])
        t.say(at + 3, `Rotate ${node.key} above ${parent.key}. Now ${node.key} is the root.`)
        continue
      }
      const same = (parent.left === node) === (top.left === parent)
      t.paint([node, 'move'], [parent, 'look'], [top, 'focus'])
      const kind = t.letters(parent, node)
      t.say(at + (same ? 4 : 6), same
        ? `${parent.key} is a ${sideL(parent)} child, and so is ${node.key}. This is the ${kind} case. Splay trees call it zig-zig: the parent goes up first.`
        : `${parent.key} is a ${sideL(parent)} child, but ${node.key} is a ${sideL(node)} child. This is the ${kind} case. Splay trees call it zig-zag: ${node.key} goes up twice.`)
      t.lift(same ? parent : node)
      t.letters(node)
      t.say(at + (same ? 5 : 7), `First rotation of the ${kind} case: rotate ${same ? parent.key : node.key} above ${same ? top.key : parent.key}. Next, ${node.key} goes up above ${node.up!.key}.`)
      t.lift(node)
      t.paint([node, node.up ? 'move' : 'done'], [parent, 'look'], [top, 'focus'])
      t.say(at + (same ? 5 : 7), `Second rotation: rotate ${node.key} above ${same ? parent.key : top.key}. ${node.up ? `${node.key} is two levels higher now.` : `Now ${node.key} is the root.`}`)
    }
  }
  /** After a search that fails, the last node on the way is splayed. That pays for the long walk. */
  const reach = (key: number, line: number, at: number) => {
    const { last, found, seen } = t.walk(key, line)
    t.edges.clear()
    if (last) {
      t.paint([last, found ? 'done' : 'look'])
      t.say(line, found ? `Found ${key} after ${plural(seen, 'comparison')}. Now bring it up to the root.` : `${key} is not in the tree. The last node on the way was ${last.key}, so bring that one up to the root.`)
      splay(last, at)
    }
    return found
  }

  return t.play(ops, {
    search(key) {
      const found = reach(key, 1, 4)
      if (!t.root) return t.say(1, `The tree is empty, so ${key} is not in it.`)
      t.paint([t.root, 'done'])
      t.say(2, found ? `Found ${key}, and it is the root now. Searching for ${key} again takes only 1 comparison.` : `${key} is not in the tree. The nodes near it are at the top now.`)
    },
    insert(key) {
      const { last, found } = t.walk(key, 1, true)
      if (!found) {
        t.put(key, last)
        t.say(2, last ? `The ${key < last.key ? 'left' : 'right'} side of ${last.key} is empty, so ${key} goes there. Now bring it up to the root.` : `The tree is empty, so ${key} becomes the root.`)
      } else {
        t.paint([key, 'done'])
        t.say(1, `${key} is already in the tree. Bring it up to the root, as after any search.`)
      }
      t.edges.clear()
      if (last) splay(last.key === key ? last : (key < last.key ? last.left : last.right)!, 5)
      t.paint([key, 'done'])
      t.say(0, `${key} is the root. Keys that were used recently stay near the top.`)
    },
    delete(key) {
      const found = reach(key, 1, 7)
      if (!t.root) return t.say(1, 'The tree is empty, so there is nothing to delete.')
      if (!found) {
        t.paint()
        return t.say(1, `${key} is not in the tree, so there is nothing to delete.`)
      }
      const { left, right } = t.root
      t.root = left ?? right
      if (left) left.up = null
      if (right) right.up = null
      t.apart = left && right
      t.paint([left, 'look'], [right, 'focus'])
      if (!left || !right) {
        t.say(5, t.root ? `Take ${key} away. It had only one side, and that is the new tree. Its root is ${t.root.key}.` : `Take ${key} away. The tree is empty now.`)
        t.paint()
        return t.say(0, `${key} is gone.`)
      }
      t.say(2, `Take ${key} away. Two trees are left. Every key in the left one is smaller than every key in the right one.`)
      let most = left
      while (most.right) most = most.right
      t.paint([most, 'move'])
      t.say(3, `The largest key on the left is ${most.key}. Bring it up to the root of the left tree. Then nothing is on its right.`)
      splay(most, 7)
      most.right = t.apart
      right.up = most
      t.apart = null
      t.paint([most, 'done'], [right, 'focus'])
      t.edges.add(right.key)
      t.say(4, `The right side of ${most.key} is empty, so the right tree goes there. ${key} is gone, and the tree is one piece again.`)
    },
  })
}

const splayCode = [
  'splay(node)',
  '  while node is not the root',
  '    if its parent is the root',
  '      rotate node up (zig)',
  '    else if both lean the same way',
  '      rotate parent up, then node (zig-zig)',
  '    else',
  '      rotate node up twice (zig-zag)',
]
const topic: Topic<OpsInput, TreeState> = {
  slug: 'splay-tree',
  title: 'Splay tree',
  input: treeInput,
  // Searching changes this tree, so a search is never dropped from the list.
  ops: { ...treeOps, actions: treeActions.map(({ looks: _, ...a }) => a) },
  start: { ops: [...inserts(50, 25, 75, 15, 35, 60, 90, 30), ['search', 15]] },
  legend: [['move', 'On its way to the root'], ['look', 'Its parent, or being checked'], ['focus', 'Its grandparent, or the right tree'], ['done', 'Result']],
  pseudo: codeFor({
    search: ['search(key)', '  node = the last node on the way to key', '  splay(node)', '', ...splayCode],
    insert: ['insert(key)', '  search for key', '  put it in the empty place', '  splay(node)', '', ...splayCode],
    delete: ['delete(key)', '  splay(the node with key)', '  take the root away, two trees are left', '  splay(the largest node on the left)', '  hang the right tree below it', '  if one side is empty, keep the other', '', ...splayCode],
  }, 'insert'),
  run,
  draw: (s, box) => drawSearchTree(s, box, false),
}
export default topic
