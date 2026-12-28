import type { OpsInput, Topic } from '../../engine/types.ts'
import { codeFor } from '../../engine/lists.ts'
import { drawSearchTree, inserts, missing, type Node, search, type SearchTree, searchCode, searchTree, sideL, treeInput, treeOps, type TreeState } from '../../engine/searchtree.ts'
import { plural } from '../../engine/record.ts'

const red = (n: Node | null | undefined) => !!n?.red
/** Black nodes on any way down from here. */
const blacks = (n: Node | null): number => (n ? blacks(n.left) + (n.red ? 0 : 1) : 0)

function run({ ops }: OpsInput) {
  const t: SearchTree = searchTree(['Comparisons', 'Rotations'], (n, tone) => ({ tone: n.red ? 'red' : 'black', ring: tone ?? 'line', tag: t.sides.size ? undefined : n.red ? 'R' : 'B' })) // R must not mean both red and right

  function repair(node: Node) {
    while (red(node.up)) {
      const parent = node.up!
      const top = parent.up!
      const left = parent === top.left
      const uncle = left ? top.right : top.left
      t.paint([node, 'look'], [parent, 'look'], [uncle, 'focus'])
      const clash = `${node.key} and its parent ${parent.key} are both red, which is not allowed. Look at the uncle, the other child of ${top.key}.`
      if (red(uncle)) {
        t.say(4, `${clash} ${uncle!.key} is red too, so changing colours is enough.`)
        parent.red = uncle!.red = false
        top.red = true
        t.paint([parent, 'done'], [uncle, 'done'], [top, 'look'])
        t.say(5, `Colour ${parent.key} and ${uncle!.key} black and ${top.key} red. Every way down still has the same number of black nodes. Now check ${top.key}.`)
        node = top
        continue
      }
      t.say(7, `${clash} ${uncle ? `${uncle.key} is black` : 'That place is empty, which counts as black'}, so a rotation is needed.`)
      const double = (node === parent.left) !== left
      t.paint([node, 'look'], [parent, 'look'], [top, 'focus'])
      const kind = t.letters(parent, node)
      t.say(double ? 8 : 9, `From ${top.key}, go ${sideL(parent)} to ${parent.key}, then ${sideL(node)} to ${node.key}. This is the ${kind} case: rotate ${double ? `${node.key} above ${parent.key}, then above ${top.key}` : `${parent.key} above ${top.key}`}.`)
      let middle = parent
      if (double) {
        t.lift(node)
        middle = node
        t.paint([node, 'look'], [parent, 'look'], [top, 'focus'])
        const now = t.letters(node, parent)
        t.say(8, `First rotation of the ${kind} case: rotate ${node.key} above ${parent.key}. Now both letters are ${now[0]}, as in the ${now} case.`)
      }
      t.lift(middle)
      middle.red = false
      top.red = true
      t.paint([middle, 'done'], [top, 'focus'])
      t.say(9, `${double ? `Second rotation of the ${kind} case` : `${kind} case`}: rotate ${middle.key} above ${top.key} and swap their colours. ${middle.key} is black now, so no red node has a red child here.`)
      break
    }
    if (t.root!.red) {
      t.root!.red = false
      t.paint([t.root, 'done'])
      t.say(10, `The root must always be black, so colour ${t.root!.key} black.`)
    }
  }

  /** The side of `top` where a black node was lost is one short. */
  function refill(top: Node | null, left: boolean) {
    for (;;) {
      if (!top) return
      let mate = (left ? top.right : top.left)!
      const side = left ? 'left' : 'right'
      t.paint([top, 'look'], [mate, 'focus'])
      t.say(7, `The ${side} side of ${top.key} is now one black node short. Its other child, ${mate.key}, can help.`)
      if (mate.red) {
        t.paint([top, 'look'], [mate, 'focus'])
        t.letters(mate)
        t.say(8, `${mate.key} is red, so it has to go up first. It is the ${sideL(mate)} child of ${top.key}, so rotate it to the ${side}.`)
        t.lift(mate)
        mate.red = false
        top.red = true
        t.paint([mate, 'done'], [top, 'look'])
        t.say(8, `Rotate ${mate.key} above ${top.key} and swap their colours. That repairs nothing yet, but ${top.key} now has a black child to work with.`)
        mate = (left ? top.right : top.left)!
      }
      const [near, far] = left ? [mate.left, mate.right] : [mate.right, mate.left]
      if (!red(near) && !red(far)) {
        mate.red = true
        t.paint([mate, 'focus'], [top, 'look'])
        t.say(10, `${mate.key} has no red child, so colour it red. Now both sides of ${top.key} have the same number of black nodes.`)
        if (top.red) {
          top.red = false
          t.paint([top, 'done'])
          return t.say(11, `${top.key} is red, so colour it black. That brings back the missing black node.`)
        }
        if (!top.up) return t.say(12, `${top.key} is the root, so every way down lost one black node. They are all equal, and that is allowed.`)
        left = top.up.left === top
        top = top.up
        continue
      }
      const double = !red(far)
      const child = (double ? near : far)!
      t.paint([top, 'look'], [mate, 'focus'], [child, 'focus'])
      const kind = t.letters(mate, child)
      t.say(double ? 14 : 15, `From ${top.key}, go ${sideL(mate)} to ${mate.key}, then ${sideL(child)} to its red child ${child.key}. This is the ${kind} case: rotate ${double ? `${child.key} above ${mate.key}, then above ${top.key}` : `${mate.key} above ${top.key}`}.`)
      if (double) {
        t.lift(near!)
        near!.red = false
        mate.red = true
        t.paint([near, 'focus'], [mate, 'focus'], [top, 'look'])
        const now = t.letters(near!, mate)
        t.say(14, `First rotation of the ${kind} case: rotate ${near!.key} above ${mate.key} and swap their colours. Now both letters are ${now[0]}, as in the ${now} case.`)
        mate = near!
      }
      const outer = (left ? mate.right : mate.left)!
      t.lift(mate)
      mate.red = top.red
      top.red = outer.red = false
      t.paint([mate, 'done'], [top, 'focus'], [outer, 'focus'])
      return t.say(15, `${double ? `Second rotation of the ${kind} case` : `${kind} case`}: rotate ${mate.key} above ${top.key}. ${mate.key} takes the colour of ${top.key}, and ${top.key} and ${outer.key} become black. The ${side} side has its black node back.`)
    }
  }

  const rules = () => `No red node has a red child, and every way down passes ${plural(blacks(t.root), 'black node')}.`
  return t.play(ops, {
    search: search(t),
    insert(key) {
      const { last, found } = t.walk(key, 1, true, 'red')
      if (found) {
        t.paint([key, 'done'])
        return t.say(1, `${key} is already in the tree, so nothing changes.`)
      }
      const node = t.put(key, last)
      t.paint([node, 'look'])
      t.say(2, `${last ? `The ${key < last.key ? 'left' : 'right'} side of ${last.key} is empty, so ${key} goes there.` : `The tree is empty, so ${key} becomes the root.`} A new node is always red, because a black one would make this way down longer than the others.`)
      t.edges.clear()
      repair(node)
      t.paint([key, 'done'])
      t.say(0, `${key} is in the tree. ${rules()}`)
    },
    delete(key) {
      const { last, found } = t.walk(key, 1)
      if (!found) {
        t.paint()
        return t.say(1, missing(key))
      }
      const { from, left, child, red: wasRed } = t.cut(last!, 1, 3, 4)
      if (wasRed) t.say(5, 'The node that was cut out was red, so no way down lost a black node. Nothing needs repair.')
      else if (red(child)) {
        child!.red = false
        t.paint([child, 'done'])
        t.say(6, `The node that was cut out was black. ${child!.key} took its place and is red, so colour it black. That brings back the missing black node.`)
      } else refill(from, left)
      t.paint()
      t.say(0, t.root ? `${key} is gone. ${rules()}` : `${key} is gone. The tree is empty now.`)
    },
  })
}

const topic: Topic<OpsInput, TreeState> = {
  slug: 'red-black-tree',
  title: 'Red-black tree',
  input: treeInput,
  ops: treeOps,
  start: { ops: inserts(50, 25, 75, 15, 35, 60, 90, 30, 40, 45) },
  legend: [['red', 'Red node'], ['black', 'Black node'], ['look', 'Being checked'], ['focus', 'Taking part'], ['done', 'Repaired']],
  pseudo: codeFor({
    search: searchCode,
    insert: [
      'insert(key)',
      '  search for key, stop at an empty place',
      '  put a red node there',
      '  while node and its parent are red',
      '    if the uncle is red',
      '      swap colours with the grandparent',
      '      node = grandparent',
      '    else',
      '      if LR or RL, rotate node up',
      '      rotate the upper one up, swap colours',
      '  colour the root black',
    ],
    delete: [
      'delete(key)',
      '  search for key',
      '  if it has two children',
      '    the next larger key takes its place',
      '  cut the node out, its child moves up',
      '  if the node was red, return',
      '  if the child is red, make it black, return',
      '  while one side is a black node short',
      '    if the sibling is red, rotate it up',
      '    if the sibling has no red child',
      '      colour the sibling red',
      '      if the parent is red, make it black, return',
      '      go one level up',
      '    else',
      '      if LR or RL, rotate the red child up',
      '      rotate the upper one up, recolour, return',
    ],
  }, 'insert'),
  run,
  draw: (s, box) => drawSearchTree(s, box),
}
export default topic
