import type { OpsInput, Topic } from '../../engine/types.ts'
import { drawKeyTree, type KeyNode, type KeyState, keyTree } from '../../engine/keytree.ts'
import { codeFor } from '../../engine/lists.ts'
import { plural } from '../../engine/record.ts'
import { inserts, listed, missing, treeActions, treeInput, treeOps } from '../../engine/searchtree.ts'

const DEGREE = 4

function run({ ops, degree = DEGREE }: OpsInput) {
  /** A node of degree 4 has at most 4 links and 3 keys. Leaves and the nodes above must both be half full. */
  const MOST = degree - 1
  const least = (n: KeyNode) => (n.kids.length ? Math.ceil(degree / 2) - 1 : degree >> 1)
  const t = keyTree(true)
  return t.play(ops, {
    search(key) {
      const { node, found } = t.walk(key, 1)
      t.hand = null
      if (!node) return t.say(3, `The tree is empty, so ${key} is not in it.`)
      t.paint(found ? [node, 'done', key] : [node, 'look'])
      t.say(found ? 2 : 3, found
        ? `Found ${key} in its leaf after reading ${plural(t.edges.size + 1, 'node')}. The keys above are only guides, so every search goes down to a leaf.`
        : `${key} belongs in this leaf, but it is not here. So ${key} is not in the tree.`)
    },
    from(key) {
      const { node, at } = t.walk(key, 1)
      t.hand = null
      if (!node) return t.say(2, 'The tree is empty, so the list is empty too.')
      const leaves: KeyNode[] = []
      const gather = (n: KeyNode) => { n.kids.length ? n.kids.forEach(k => gather(k!)) : leaves.push(n) }
      gather(t.root!)
      const read: KeyNode[] = []
      const list: number[] = []
      for (const leaf of leaves.slice(leaves.indexOf(node))) {
        const keys = leaf === node ? leaf.keys.slice(at) : leaf.keys
        read.push(leaf)
        list.push(...keys)
        t.paint(...read.map((n): [KeyNode, 'done', ...number[]] => [n, 'done', ...n.keys.filter(k => k >= key)]))
        t.say(leaf === node ? 3 : 5, leaf === node
          ? `This is the leaf where ${key} belongs. ${keys.length ? `Read ${keys.join(', ')}.` : `Every key here is smaller than ${key}, so go on to the next leaf.`}`
          : `Follow the link to the next leaf and read ${keys.join(', ')}. There is no need to go back up.`)
      }
      t.say(4, list.length ? `The last leaf has no next link. The keys from ${key} on are ${listed(list)}.` : `The last leaf has no next link. No key is ${key} or larger.`)
    },
    insert(key) {
      const { node: leaf, at, found } = t.walk(key, 1, true)
      t.hand = null
      if (found) {
        t.paint([leaf, 'done', key])
        return t.say(1, `${key} is already in the tree, so nothing changes.`)
      }
      if (!leaf) {
        t.root = t.make([key])
        t.paint([t.root, 'done', key])
        return t.say(2, `The tree is empty, so ${key} goes into a new leaf. One node has room for ${MOST} keys.`)
      }
      leaf.keys.splice(at, 0, key)
      t.edges.clear()
      let node: KeyNode = leaf
      t.paint([node, 'move', key])
      t.say(2, `This is the leaf where ${key} belongs, so put it in. ${node.keys.length > MOST ? `Now the leaf has ${degree} keys, one too many.` : `The leaf has ${plural(node.keys.length, 'key')}, and there is room for ${MOST}.`}`)
      while (node.keys.length > MOST) {
        const isRoot = node === t.root
        const isLeaf = !node.kids.length
        const { up, right, parent } = t.split(node)
        t.paint([node, 'focus'], [right, 'focus', ...(isLeaf ? [up] : [])], [parent, 'look', up])
        t.say(isLeaf ? 4 : 5, isLeaf
          ? `Split the leaf in two. ${t.names(right)} ${right.keys.length > 1 ? 'go' : 'goes'} into a new leaf. A copy of ${up} goes up as a guide${isRoot ? ', in a new root' : ''}, and ${up} itself stays in the leaf.`
          : `The node above has ${degree} guides now, one too many. Split it. ${up} goes up ${isRoot ? 'into a new root' : 'to the parent'}. No copy stays behind, because a guide is needed only once.`)
        node = parent
      }
      t.paint()
      t.tones.set(`k:${key}`, 'done')
      t.say(0, `${key} is in the tree. Every key is in a leaf, and the leaves are linked from left to right.`)
    },
    delete(key) {
      const { node: leaf, at, found } = t.walk(key, 1)
      t.hand = null
      if (!found) {
        t.paint()
        return t.say(1, missing(key))
      }
      let node: KeyNode = leaf!
      t.edges.clear()
      t.paint([node, 'move', key])
      t.say(2, `Found ${key} in its leaf. Take it out.`)
      node.keys.splice(at, 1)
      t.paint([node, 'look'])
      if (!t.root!.keys.length) {
        t.root = null
        return t.say(2, `${key} is gone. The tree is empty now.`)
      }
      const guide = t.above(node) && isGuide(t.root!, key)
      t.say(2, `${key} is out. The leaf has ${plural(node.keys.length, 'key')} left.${guide ? ` The guide ${key} above may stay: it still shows the right way.` : ''}`)
      while (node !== t.root && node.keys.length < least(node)) {
        const isLeaf = !node.kids.length
        const { parent, at: i } = t.above(node)!
        const [left, right] = [parent.kids[i - 1], parent.kids[i + 1]]
        const rich = [left, right].find(m => m && m.keys.length > least(m))
        t.paint([node, 'move'], [rich ?? left ?? right, 'focus'], [parent, 'look'])
        t.say(rich ? 4 : 3, `${isLeaf ? 'A leaf' : 'A node above the leaves'} needs at least ${plural(least(node), isLeaf ? 'key' : 'guide')}, but this one has ${node.keys.length || 'none'}. ${rich ? `Its neighbour with ${t.names(rich)} has one to spare.` : 'No neighbour has one to spare.'}`)
        if (rich) {
          const down = parent.keys[rich === left ? i - 1 : i]
          const { spare, guide: now } = t.borrow(parent, i, rich === left)
          t.paint([node, 'done', isLeaf ? spare : down], [rich, 'focus'], [parent, 'done', now])
          t.say(5, isLeaf ? `${spare} moves over, and the guide between the two leaves becomes ${now}.` : `${down} comes down from the parent, and ${spare} goes up in its place. One link moves over too.`)
          break
        }
        const wasRoot = parent === t.root && parent.keys.length === 1
        const { node: joined, down } = t.merge(parent, left ? i - 1 : i)
        t.paint([joined, 'done'], [wasRoot ? null : parent, 'look'])
        t.say(6, isLeaf ? `Join the two leaves. The guide ${down} between them is not needed any more.` : `Join the two nodes, with the guide ${down} from the parent between them.`)
        if (wasRoot) t.say(7, 'The root has no guide left, so the joined node is the new root. The tree is one level lower now.')
        node = wasRoot ? joined : parent
      }
      t.paint()
      t.say(0, `${key} is gone. All leaves are on the same level and still linked in order.`)
    },
  })
}
const isGuide = (n: KeyNode, key: number): boolean => n.kids.length > 0 && (n.keys.includes(key) || n.kids.some(k => isGuide(k!, key)))

const topic: Topic<OpsInput, KeyState> = {
  slug: 'b-plus-tree',
  title: 'B+ tree',
  input: treeInput,
  ops: { ...treeOps, degree: DEGREE, room: d => (d === 3 ? 2 / 3 : 1), actions: [...treeActions, { op: 'from', label: 'List from key', takes: 'key', looks: true }] },
  start: { ops: inserts(50, 20, 80, 10, 30, 60, 90, 40, 70, 35, 45) },
  legend: [['look', 'Being read'], ['move', 'New, or too empty'], ['focus', 'Taking part'], ['done', 'Result'], ['sheet', 'Guide']],
  pseudo: input => codeFor({
    search: ['search(key)', '  go down to the leaf where key belongs', '  if key is in the leaf, return it', '  return not found'],
    from: ['listFrom(key)', '  go down to the leaf where key belongs', '  while leaf != null', '    read its keys that are not below key', '    // no need to go back up', '    leaf = next leaf'],
    insert: [
      'insert(key)',
      '  go down to the leaf where key belongs',
      '  put key in the leaf, in sorted order',
      `  while a node has ${input.degree ?? DEGREE} keys`,
      '    leaf: split it, copy the middle key up',
      '    else: split it, move the middle key up',
    ],
    delete: [
      'delete(key)',
      '  go down to the leaf where key belongs',
      '  take key out of the leaf',
      '  while a node has too few keys',
      '    if a neighbour has one to spare',
      '      borrow it, correct the guide, return',
      '    join the two nodes',
      '  if the root is empty, its child is the root',
    ],
  }, 'insert')(input),
  run,
  draw: drawKeyTree,
}
export default topic
