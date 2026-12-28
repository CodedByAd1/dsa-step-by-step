import type { OpsInput, Topic } from '../../engine/types.ts'
import { codeFor } from '../../engine/lists.ts'
import { chance } from '../../engine/random.ts'
import { drawSearchTree, inserts, missing, type Node, search, searchCode, searchTree, sideL, treeInput, treeOps, type TreeState } from '../../engine/searchtree.ts'

const drawn = Array.from({ length: 99 }, (_, i) => i + 1).sort((a, b) => chance(a) - chance(b))
/** A priority from 1 to 99. A key always gets the same one, so that going back a step never changes the tree. */
export const priority = (key: number) => drawn.indexOf(key) + 1
const of = (n: Node) => priority(n.key)

function run({ ops }: OpsInput) {
  const t = searchTree(['Comparisons', 'Rotations'], n => ({ tag: String(of(n)) }))
  return t.play(ops, {
    search: search(t),
    insert(key) {
      const { last, found } = t.walk(key, 1, true)
      if (found) {
        t.paint([key, 'done'])
        return t.say(1, `${key} is already in the tree, so nothing changes.`)
      }
      const node = t.put(key, last)
      t.say(3, `${last ? `The ${key < last.key ? 'left' : 'right'} side of ${last.key} is empty, so ${key} goes there.` : `The tree is empty, so ${key} becomes the root.`} The computer draws a random priority for it: ${of(node)}.`)
      t.edges.clear()
      while (node.up && of(node) > of(node.up)) {
        const parent = node.up
        t.paint([node, 'move'], [parent, 'look'])
        t.letters(node)
        t.say(4, `${key} has priority ${of(node)}, and its parent ${parent.key} has only ${of(parent)}, so ${key} must go up. It is the ${sideL(node)} child, so rotate it to the ${parent.left === node ? 'right' : 'left'}.`)
        t.lift(node)
        t.paint([node, 'move'], [parent, 'focus'])
        t.say(5, `Rotate ${key} above ${parent.key}. The keys are still in sorted order from left to right.`)
      }
      t.paint([node, 'done'])
      t.say(4, node.up ? `${key} has priority ${of(node)}, and its parent ${node.up.key} has ${of(node.up)}, so ${key} stays here.` : `${key} is the root, so it stays here.`)
    },
    delete(key) {
      const { last: node, found } = t.walk(key, 1)
      if (!found) {
        t.paint()
        return t.say(1, missing(key))
      }
      t.edges.clear()
      t.paint([node, 'move'])
      t.say(1, `Found ${key}. ${node!.left || node!.right ? 'Rotate it down until nothing hangs below it. Then it is easy to remove.' : 'Nothing hangs below it, so it is easy to remove.'}`)
      while (node!.left || node!.right) {
        const { left, right } = node!
        const up = !right || (left && of(left) >= of(right)) ? left! : right
        t.paint([node, 'move'], [left, 'look'], [right, 'look'])
        t.letters(up)
        t.say(3, `${left && right ? `Its children are ${left.key} with priority ${of(left)} and ${right.key} with priority ${of(right)}. The higher one, ${up.key}, must go up.` : `Its only child, ${up.key}, must go up.`} It is the ${sideL(up)} child, so rotate it to the ${up === left ? 'right' : 'left'}.`)
        t.lift(up)
        t.paint([node, 'move'], [up, 'focus'])
        t.say(4, `Rotate ${up.key} above ${key}, so ${key} goes down one level.`)
      }
      t.swap(node!, null)
      t.paint()
      t.say(5, `Nothing hangs below ${key} now, so just remove it.${t.root ? '' : ' The tree is empty now.'}`)
    },
  })
}

const topic: Topic<OpsInput, TreeState> = {
  slug: 'treap',
  title: 'Treap',
  input: treeInput,
  ops: treeOps,
  start: { ops: inserts(50, 25, 75, 15, 35, 60, 90, 30, 40, 22) },
  legend: [['look', 'Being checked'], ['move', 'New, or being deleted'], ['focus', 'Changed places with it'], ['done', 'Result']],
  pseudo: codeFor({
    search: searchCode,
    insert: ['insert(key)', '  search for key, stop at an empty place', '  priority = a random number', '  put the new node there', '  while priority > priority of its parent', '    rotate the new node up'],
    delete: ['delete(key)', '  search for key', '  while node has a child', '    child = the one with higher priority', '    rotate child up, so node goes down', '  remove node'],
  }, 'insert'),
  run,
  draw: (s, box) => drawSearchTree(s, box),
}
export default topic
