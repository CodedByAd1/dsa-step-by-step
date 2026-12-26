import type { OpsInput, Topic } from '../../engine/types.ts'
import { drawKeyTree, type KeyNode, keySearch, keySearchCode, type KeyState, keyTree } from '../../engine/keytree.ts'
import { codeFor } from '../../engine/lists.ts'
import { plural } from '../../engine/record.ts'
import { inserts, missing, treeInput, treeOps } from '../../engine/searchtree.ts'

/** A node of order 4 has at most 4 links and 3 keys. */
const MOST = 3

function run({ ops }: OpsInput) {
  const t = keyTree()
  return t.play(ops, {
    search: keySearch(t),
    insert(key) {
      const { node, at, found } = t.walk(key, 1, true)
      t.hand = null
      if (found) {
        t.paint([node, 'done', key])
        return t.say(1, `${key} is already in the tree, so nothing changes.`)
      }
      if (!node) {
        t.root = t.make([key], [null, null])
        t.paint([t.root, 'done', key])
        return t.say(3, `The tree is empty, so ${key} goes into a new root. A node of order 4 has room for ${MOST} keys and 4 links.`)
      }
      if (node.keys.length < MOST) {
        node.keys.splice(at, 0, key)
        node.kids.splice(at, 0, null)
        t.paint([node, 'done', key])
        return t.say(2, `The link where ${key} belongs is null, and this node still has room. Put ${key} in, between its neighbours. The node has ${plural(node.keys.length, 'key')} now.`)
      }
      const fresh = t.make([key], [null, null])
      node.kids[at] = fresh
      t.edges.add(fresh)
      t.paint([node, 'look'], [fresh, 'done', key])
      t.say(3, `The link where ${key} belongs is null, but this node already has ${MOST} keys. So hang a new node with ${key} on that link. Nothing keeps this tree level, so it can grow long on one side.`)
    },
    delete(key) {
      const { node: home, at: i, found } = t.walk(key, 1)
      t.hand = null
      if (!found) {
        t.paint()
        return t.say(1, missing(key))
      }
      t.edges.clear()
      let [node, at]: [KeyNode, number] = [home!, i]
      t.paint([node, 'move', key])
      if (node.kids[at] && node.kids[at + 1]) {
        let from = node.kids[at]!
        while (from.kids.at(-1)) from = from.kids.at(-1)!
        const next = from.keys.at(-1)!
        t.paint([node, 'move', key], [from, 'focus', next])
        t.say(2, `Found ${key}. There are nodes on both sides of it, so another key must stand there. The largest key on its left is ${next}.`)
        node.keys[at] = next
        // The last link of this node is null, so its last key can leave.
        from.keys.pop()
        from.kids.splice(-1, 1)
        t.paint([node, 'done', next], [from, 'look'])
        t.say(3, `${next} takes the place of ${key}. Its old node has ${plural(from.keys.length, 'key')} left.`)
        node = from
      } else {
        t.say(4, `Found ${key}. ${node.kids[at] ?? node.kids[at + 1] ? 'Only one side of it has nodes below' : 'Nothing hangs beside it'}, so it can simply be taken out.`)
        node.keys.splice(at, 1)
        node.kids.splice(node.kids[at] ? at + 1 : at, 1)
        t.paint([node, 'look'])
        if (node.keys.length) t.say(4, `${key} is out. The node has ${plural(node.keys.length, 'key')} left.`)
      }
      if (!node.keys.length) {
        const [child] = node.kids
        const place = t.above(node)
        if (place) place.parent.kids[place.at] = child
        else t.root = child
        t.paint([child, 'done'])
        t.say(5, child ? `The node is empty now, so remove it. Its only child takes its place.` : 'The node is empty now, so remove it.')
      }
      t.paint()
      t.say(0, t.root ? `${key} is gone. The other keys are still in sorted order from left to right.` : `${key} is gone. The tree is empty now.`)
    },
  })
}

const topic: Topic<OpsInput, KeyState> = {
  slug: 'multi-way-search-tree',
  title: 'Multi-way search tree',
  input: treeInput,
  ops: treeOps,
  start: { ops: inserts(50, 20, 80, 10, 30, 60, 70, 90, 35, 40, 37) },
  legend: [['look', 'Being read'], ['move', 'On its way, or being deleted'], ['focus', 'Takes its place'], ['done', 'Result']],
  pseudo: codeFor({
    search: keySearchCode,
    insert: ['insert(key)', '  go down until the link for key is null', '  if that node has room, put key in it', '  else hang a new node there'],
    delete: ['delete(key)', '  search for key', '  if it has nodes on both sides', '    the largest key on its left moves here', '  else take the key out', '  if a node is empty, its child moves up'],
  }, 'insert'),
  run,
  draw: drawKeyTree,
}
export default topic
