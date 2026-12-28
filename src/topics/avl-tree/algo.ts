import type { OpsInput, Topic } from '../../engine/types.ts'
import { codeFor } from '../../engine/lists.ts'
import { drawSearchTree, inserts, missing, type Node, search, searchCode, searchTree, sideL, treeInput, treeOps, type TreeState } from '../../engine/searchtree.ts'
import { plural } from '../../engine/record.ts'

const height = (n: Node | null) => (n ? n.height : 0)
const balance = (n: Node) => height(n.left) - height(n.right)
const update = (n: Node) => { n.height = 1 + Math.max(height(n.left), height(n.right)) }
const signed = (b: number) => (b > 0 ? `+${b}` : String(b).replace('-', '−'))
const levels = (n: number) => (n ? plural(n, 'level') : 'empty')

function run({ ops }: OpsInput) {
  const t = searchTree(['Comparisons', 'Rotations'], n => ({ tag: signed(balance(n)) }))
  const lift = (n: Node) => {
    const parent = n.up!
    t.lift(n)
    update(parent)
    update(n)
  }

  /** Repairs every node from here up to the root. `at` is the first line of rebalance in the pseudocode. */
  function rebalance(from: Node | null, at: number) {
    for (let node = from; node; node = node.up) {
      update(node)
      const b = balance(node)
      t.paint([node, 'look'])
      const sides = `Left side of ${node.key}: ${levels(height(node.left))}. Right side: ${levels(height(node.right))}.`
      if (Math.abs(b) < 2) {
        t.say(at + 2, `${sides} The balance is ${signed(b)}, which is fine.`)
        continue
      }
      const leftHeavy = b > 1
      const child = (leftHeavy ? node.left : node.right)!
      const double = leftHeavy ? balance(child) < 0 : balance(child) > 0
      t.paint([node, 'move'])
      t.say(at + (leftHeavy ? 3 : 6), `${sides} The balance is ${signed(b)}, so ${node.key} leans too far ${leftHeavy ? 'left' : 'right'}.`)

      // The case is named after the two links on the taller side.
      const grandchild = (leftHeavy === double ? child.right : child.left)!
      const [first, last] = leftHeavy ? ['left', 'right'] : ['right', 'left']
      t.paint([node, 'move'], [child, 'focus'], [grandchild, 'focus'])
      const kind = t.letters(child, grandchild)
      const why = balance(child) ? `the taller side of ${child.key} is ${sideL(grandchild)}` : `both sides of ${child.key} are equal, which counts as ${sideL(grandchild)}`
      t.say(at + (leftHeavy ? 5 : 8) - Number(double), `The taller side of ${node.key} is ${sideL(child)}, and ${why}. This is the ${kind} case: rotate ${double ? `${child.key} ${first}, then ` : ''}${node.key} ${last}.`)
      let top = child
      if (double) {
        top = grandchild
        lift(top)
        t.paint([node, 'move'], [child, 'focus'], [top, 'focus'])
        const now = t.letters(top, child)
        t.say(at + (leftHeavy ? 4 : 7), `First rotation of the ${kind} case: rotate ${child.key} ${first}. ${top.key} moves up. Now both letters are ${now[0]}, as in the ${now} case.`)
      }
      lift(top)
      t.paint([node, 'move'], [top, 'done'])
      t.say(at + (leftHeavy ? 5 : 8), `${double ? `Second rotation of the ${kind} case` : `${kind} case`}: rotate ${node.key} ${last}. ${top.key} moves up and ${node.key} moves down, so this part is balanced again.`)
      node = top
    }
  }

  return t.play(ops, {
    search: search(t),
    insert(key) {
      const { last, found } = t.walk(key, 1, true)
      if (found) {
        t.paint([key, 'done'])
        return t.say(1, `${key} is already in the tree, so nothing changes.`)
      }
      t.put(key, last)
      t.say(2, last ? `The ${key < last.key ? 'left' : 'right'} side of ${last.key} is empty, so ${key} goes there.` : `The tree is empty, so ${key} becomes the root.`)
      t.edges.clear()
      rebalance(last, 5)
      t.paint([key, 'done'])
      t.say(0, `${key} is in the tree, and every node is balanced.`)
    },
    delete(key) {
      const { last, found } = t.walk(key, 1)
      if (!found) {
        t.paint()
        return t.say(1, missing(key))
      }
      rebalance(t.cut(last!, 1, 3, 4).from, 7)
      t.paint()
      t.say(0, t.root ? `${key} is gone, and every node is balanced.` : `${key} is gone. The tree is empty now.`)
    },
  })
}

const rebalanceCode = [
  '',
  'rebalance(node)',
  '  update the height of node',
  '  balance = height(left) - height(right)',
  '  if balance > 1',
  '    if left leans right (LR), rotateLeft(left)',
  '    rotateRight(node)',
  '  if balance < -1',
  '    if right leans left (RL), rotateRight(right)',
  '    rotateLeft(node)',
]
const topic: Topic<OpsInput, TreeState> = {
  slug: 'avl-tree',
  title: 'AVL tree',
  input: treeInput,
  ops: treeOps,
  start: { ops: inserts(50, 25, 75, 15, 35, 60, 90, 30, 40, 45) },
  legend: [['look', 'Being checked'], ['move', 'New, or out of balance'], ['focus', 'Taking part in the change'], ['done', 'Result']],
  pseudo: codeFor({
    search: searchCode,
    insert: ['insert(key)', '  search for key, stop at an empty place', '  put the new node there', '  rebalance each node on the way back up', ...rebalanceCode],
    delete: ['delete(key)', '  search for key', '  if it has two children', '    the next larger key takes its place', '  else its only child takes its place', '  rebalance each node on the way back up', ...rebalanceCode],
  }, 'insert'),
  run,
  draw: (s, box) => drawSearchTree(s, box),
}
export default topic
