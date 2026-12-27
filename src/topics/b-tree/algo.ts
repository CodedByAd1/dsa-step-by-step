import type { OpsInput, Topic } from '../../engine/types.ts'
import { drawKeyTree, type KeyNode, keySearch, keySearchCode, type KeyState, keyTree } from '../../engine/keytree.ts'
import { codeFor } from '../../engine/lists.ts'
import { plural } from '../../engine/record.ts'
import { inserts, missing, treeInput, treeOps } from '../../engine/searchtree.ts'

const DEGREE = 5
/** A node of degree 5 has at most 5 links and 4 keys, and at least 3 links and 2 keys. */
const limits = (degree = DEGREE) => ({ MOST: degree - 1, LEAST: Math.ceil(degree / 2) - 1 })

function run({ ops, degree }: OpsInput) {
  const { MOST, LEAST } = limits(degree)
  const t = keyTree()
  return t.play(ops, {
    search: keySearch(t),
    insert(key) {
      const { node: leaf, at, found } = t.walk(key, 1, true)
      t.hand = null
      if (found) {
        t.paint([leaf, 'done', key])
        return t.say(1, `${key} is already in the tree, so nothing changes.`)
      }
      if (!leaf) {
        t.root = t.make([key])
        t.paint([t.root, 'move', key])
        return t.say(2, `The tree is empty, so ${key} goes into a new root. One node has room for ${MOST} keys.`)
      }
      leaf.keys.splice(at, 0, key)
      t.edges.clear()
      let node: KeyNode = leaf
      t.paint([node, 'look', key])
      t.tones.set(`k:${key}`, 'move')
      t.say(2, `This is the leaf where ${key} belongs, so put it in. ${node.keys.length > MOST ? `Now the leaf has ${node.keys.length} keys, one too many.` : `The leaf has ${plural(node.keys.length, 'key')}, and there is room for ${MOST}.`}`)
      while (node.keys.length > MOST) {
        const middle = node.keys[node.keys.length >> 1]
        t.paint([node, 'move', middle])
        t.say(3, `A node of this tree may hold ${MOST} keys, but this one has ${node.keys.length}. ${MOST % 2 ? 'Take the larger one of the two in the middle:' : 'The middle one is'} ${middle}.`)
        const isRoot = node === t.root
        const { up, right, parent } = t.split(node)
        t.paint([node, 'focus'], [right, 'focus'], [parent, 'look', up])
        t.say(isRoot ? 6 : 5, `Split the node. ${t.names(node)} ${node.keys.length > 1 ? 'stay' : 'stays'}, ${t.names(right)} ${right.keys.length > 1 ? 'go' : 'goes'} into a new node, and ${up} goes up ${isRoot ? 'and becomes the new root. The tree is one level higher now' : 'to the parent'}.`)
        node = parent
      }
      t.paint()
      t.tones.set(`k:${key}`, 'done')
      t.say(0, `${key} is in the tree. All leaves are on the same level, as always.`)
    },
    delete(key) {
      const { node: home, at, found } = t.walk(key, 1)
      t.hand = null
      if (!found) {
        t.paint()
        return t.say(1, missing(key))
      }
      t.edges.clear()
      let node: KeyNode = home!
      t.paint([node, 'move', key])
      if (node.kids.length) {
        let leaf = node.kids[at + 1]!
        while (leaf.kids.length) leaf = leaf.kids[0]!
        const next = leaf.keys[0]
        t.paint([node, 'move', key], [leaf, 'focus', next])
        t.say(2, `Found ${key}, but not in a leaf. The next larger key is ${next}, and it always is in a leaf.`)
        leaf.keys.shift()
        node.keys[at] = next
        t.paint([leaf, 'look'], [node, 'done', next])
        t.say(3, `${next} takes the place of ${key}. Its leaf has ${plural(leaf.keys.length, 'key')} left.`)
        node = leaf
      } else {
        t.say(4, `Found ${key} in a leaf, so it can be taken out.`)
        node.keys.splice(at, 1)
        t.paint([node, 'look'])
        if (!t.root!.keys.length) {
          t.root = null
          return t.say(4, `${key} is gone. The tree is empty now.`)
        }
        t.say(4, `${key} is out. The leaf has ${plural(node.keys.length, 'key')} left${node === t.root ? ', and the root may have as few as 1' : ''}.`)
      }
      while (node !== t.root && node.keys.length < LEAST) {
        const { parent, at: i } = t.above(node)!
        const [left, right] = [parent.kids[i - 1], parent.kids[i + 1]]
        const rich = [left, right].find(m => m && m.keys.length > LEAST)
        t.paint([node, 'move'], [rich ?? left ?? right, 'focus'], [parent, 'look'])
        t.say(rich ? 6 : 5, `This node has ${node.keys.length ? `only ${plural(node.keys.length, 'key')}` : 'no keys'}, but every node except the root needs at least ${LEAST}. ${rich ? `Its neighbour with ${t.names(rich)} has one to spare.` : 'No neighbour has a key to spare.'}`)
        if (rich) {
          const down = parent.keys[rich === left ? i - 1 : i]
          const { spare } = t.borrow(parent, i, rich === left)
          t.paint([node, 'done', down], [rich, 'focus'], [parent, 'done', spare])
          t.say(7, `${spare} goes up to the parent, and ${down} comes down from there. The keys are still in order, and both nodes have enough.`)
          break
        }
        const wasRoot = parent === t.root && parent.keys.length === 1
        const { node: joined, down } = t.merge(parent, left ? i - 1 : i)
        t.paint([joined, 'done', down], [wasRoot ? null : parent, 'look'])
        t.say(8, `Join the two nodes, with ${down} from the parent between them.${wasRoot ? '' : ` The parent has ${plural(parent.keys.length, 'key')} left.`}`)
        if (wasRoot) t.say(9, 'The root has no keys left, so the joined node is the new root. The tree is one level lower now.')
        node = wasRoot ? joined : parent
      }
      t.paint()
      t.say(0, `${key} is gone. Every node except the root has ${LEAST} to ${MOST} keys, and all leaves are on the same level.`)
    },
  })
}

const topic: Topic<OpsInput, KeyState> = {
  slug: 'b-tree',
  title: 'B-tree',
  input: treeInput,
  ops: { ...treeOps, degree: DEGREE },
  start: { ops: inserts(50, 20, 80, 10, 30, 60, 90, 40, 70, 25, 35, 27, 15) },
  legend: [['look', 'Being read'], ['move', 'New, or too full or too empty'], ['focus', 'Taking part'], ['done', 'Result']],
  pseudo: input => codeFor({
    search: keySearchCode,
    insert: [
      'insert(key)',
      '  go down to the leaf where key belongs',
      '  put key in the leaf, in sorted order',
      `  while a node has ${limits(input.degree).MOST + 1} keys`,
      '    split it into two nodes',
      '    its middle key goes up to the parent',
      '    or becomes the new root',
    ],
    delete: [
      'delete(key)',
      '  search for key',
      '  if key is not in a leaf',
      '    the next larger key takes its place',
      '  take the key out of the leaf',
      `  while a node has fewer than ${plural(limits(input.degree).LEAST, 'key')}`,
      `    if a neighbour has more than ${plural(limits(input.degree).LEAST, 'key')}`,
      '      borrow one through the parent, return',
      '    join a neighbour and the key between',
      '  if the root is empty, its child is the root',
    ],
  }, 'insert')(input),
  run,
  draw: drawKeyTree,
}
export default topic
