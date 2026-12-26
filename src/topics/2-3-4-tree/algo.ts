import type { OpsInput, Topic } from '../../engine/types.ts'
import { drawKeyTree, type KeyNode, keySearch, keySearchCode, type KeyState, keyTree } from '../../engine/keytree.ts'
import { codeFor } from '../../engine/lists.ts'
import { plural } from '../../engine/record.ts'
import { inserts, treeInput, treeOps } from '../../engine/searchtree.ts'

function run({ ops }: OpsInput) {
  const t = keyTree()

  /** Gives a node with one key a second one, before the deletion goes into it. */
  function grow(parent: KeyNode, i: number) {
    const node = parent.kids[i]!
    const [left, right] = [parent.kids[i - 1], parent.kids[i + 1]]
    const rich = [left, right].find(m => m && m.keys.length > 1)
    const mate = rich ?? left ?? right!
    t.paint([node, 'move', ...node.keys], [mate, 'focus'], [parent, 'look'])
    t.say(6, `The next node has only one key, ${node.keys[0]}. Taking a key from it could leave it empty, so make it larger first.`)
    if (rich) {
      const down = parent.keys[rich === left ? i - 1 : i]
      const { spare } = t.borrow(parent, i, rich === left)
      t.paint([node, 'done', down], [rich, 'focus'], [parent, 'done', spare])
      t.say(7, `Its neighbour can spare a key. ${spare} goes up to the parent, and ${down} comes down from there.`)
      return node
    }
    const lower = parent === t.root && parent.keys.length === 1
    const { node: joined, down } = t.merge(parent, left ? i - 1 : i)
    t.paint([joined, 'done', down])
    t.say(8, `Its neighbour has only one key too. Join both, with ${down} from the parent between them.${lower ? ' The root is used up, so the tree is one level lower now.' : ''}`)
    return joined
  }

  return t.play(ops, {
    search: keySearch(t),
    insert(key) {
      let node = t.root
      if (!node) {
        t.root = node = t.make([key])
        t.paint([node, 'move', key])
        return t.say(4, `The tree is empty, so ${key} goes into a new root. One node has room for 3 keys.`)
      }
      const has = (n: KeyNode): boolean => n.keys.includes(key) || n.kids.some(k => has(k!))
      const isNew = !has(node)
      for (;;) {
        if (node.keys.length === 3) {
          const isRoot = node === t.root
          t.hand = null
          t.paint([node, 'move', node.keys[1]])
          t.say(3, `This node has 3 keys, so it is full. Split it now, on the way down. Then there is always room when a key goes up.`)
          const { up, right, parent } = t.split(node)
          t.paint([node, 'focus'], [right, 'focus'], [parent, 'done', up])
          t.say(3, `${up} goes up${isRoot ? ' and becomes the new root, so the tree is one level higher' : ' to the parent'}. ${node.keys[0]} and ${right.keys[0]} are two separate nodes now.`)
          if (key === up) {
            t.edges.clear()
            t.paint([parent, 'done', key])
            return t.say(4, `${key} is already in the tree, so it is not added again.`)
          }
          if (key > up) node = right
          t.edges.add(node)
        }
        const { at, found, where } = t.look(node, key, isNew)
        if (found) {
          t.edges.clear()
          t.paint([node, 'done', key])
          return t.say(4, `${key} is already in the tree, so it is not added again.`)
        }
        if (!node.kids.length) {
          t.hand = null
          node.keys.splice(at, 0, key)
          t.edges.clear()
          t.paint([node, 'done', key])
          return t.say(4, `This is a leaf, and it has room. Put ${key} in. The leaf has ${plural(node.keys.length, 'key')} now, and nothing above it has to change.`)
        }
        t.say(5, where)
        node = node.kids[at]!
        t.edges.add(node)
      }
    },
    delete(key) {
      if (!t.root) return t.say(0, 'The tree is empty, so there is nothing to delete.')
      let node: KeyNode = t.root
      /** Where the key was, while a neighbour in sorted order is fetched to take its place. */
      let hole: { node: KeyNode; at: number; left: boolean } | null = null
      let moved = false
      for (;;) {
        let at: number
        if (hole) at = hole.left ? node.kids.length - 1 : 0
        else {
          const seen = t.look(node, key)
          at = seen.at
          t.hand = null
          if (seen.found) {
            t.edges.clear()
            t.paint([node, 'move', key])
            if (!node.kids.length) {
              node.keys.splice(at, 1)
              t.paint([node, 'done'])
              if (!node.keys.length) t.root = null
              return t.say(2, t.root ? `Found ${key} in a leaf that has another key, so it can simply be taken out.` : `${key} is gone. The tree is empty now.`)
            }
            const [left, right] = [node.kids[at]!, node.kids[at + 1]!]
            if (left.keys.length === 1 && right.keys.length === 1) {
              t.say(3, `Found ${key}, but not in a leaf. The nodes on both sides, ${left.keys[0]} and ${right.keys[0]}, have only one key.`)
              const lower: boolean = node === t.root && node.keys.length === 1
              node = t.merge(node, at).node
              moved = true
              t.paint([node, 'move', key])
              t.say(8, `Join them, with ${key} between them.${lower ? ' The root is used up, so the tree is one level lower now.' : ''} Now ${key} is one level lower.`)
              continue
            }
            hole = { node, at, left: left.keys.length > 1 }
            node = hole.left ? left : right
            t.paint([hole.node, 'move', key], [node, 'focus'])
            t.edges.add(node)
            t.say(3, `Found ${key}, but not in a leaf. Fetch the ${hole.left ? 'largest key on its left' : 'smallest key on its right'} to take its place.`)
            continue
          }
          if (!node.kids.length) {
            t.edges.clear()
            t.paint()
            return t.say(2, `${key} is not in the tree, so there is nothing to delete.${moved ? ' Only the nodes on the way were rearranged.' : ''}`)
          }
          t.paint([node, 'look', ...node.keys.slice(0, at + 1)])
          t.say(5, seen.where)
        }
        if (hole && !node.kids.length) {
          const next = hole.left ? node.keys.pop()! : node.keys.shift()!
          hole.node.keys[hole.at] = next
          t.edges.clear()
          t.paint([node, 'look'], [hole.node, 'done', next])
          return t.say(4, `${next} is the ${hole.left ? 'next smaller' : 'next larger'} key. It takes the place of ${key}, so ${key} is gone. The leaf still has ${plural(node.keys.length, 'key')}.`)
        }
        const next: KeyNode = node.kids[at]!
        if (next.keys.length === 1) {
          node = grow(node, at)
          moved = true
        } else node = next
        t.edges.add(node)
        if (hole) {
          t.paint([hole.node, 'move', key], [node, 'focus'])
          t.say(5, `Go on down to the ${hole.left ? 'last' : 'first'} leaf of this part.`)
        }
      }
    },
  })
}

const topic: Topic<OpsInput, KeyState> = {
  slug: '2-3-4-tree',
  title: '2-3-4 tree',
  input: treeInput,
  ops: treeOps,
  start: { ops: inserts(50, 20, 80, 10, 30, 60, 90, 40, 70, 35, 95, 37) },
  legend: [['look', 'Being read'], ['move', 'Too full or too empty, or being deleted'], ['focus', 'Taking part'], ['done', 'Result']],
  pseudo: codeFor({
    search: keySearchCode,
    insert: [
      'insert(key)',
      '  node = root',
      '  repeat',
      '    if node has 3 keys, split it',
      '    if node is a leaf, put key in, return',
      '    node = the child where key belongs',
    ],
    delete: [
      'delete(key)',
      '  repeat, starting with node = root',
      '    if key is in a leaf, take it out, return',
      '    if key is in node, but not in a leaf',
      '      the nearest key below takes its place',
      '    node = the child where key belongs',
      '    if node has only 1 key',
      '      borrow one from a neighbour',
      '      or join node with a neighbour',
    ],
  }, 'insert'),
  run,
  draw: drawKeyTree,
}
export default topic
