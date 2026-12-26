import type { OpsInput, Topic } from '../../engine/types.ts'
import { codeFor } from '../../engine/lists.ts'
import { drawSearchTree, inserts, missing, search, searchCode, searchTree, treeInput, treeOps, type TreeState } from '../../engine/searchtree.ts'
import { plural } from '../../engine/record.ts'

function run({ ops }: OpsInput) {
  const t = searchTree(['Comparisons'])
  return t.play(ops, {
    search: search(t),
    insert(key) {
      const { last, found, seen } = t.walk(key, 4, true)
      if (found) {
        t.paint([key, 'done'])
        return t.say(3, `${key} is already in the tree, so nothing changes.`)
      }
      t.put(key, last)
      t.say(5, last ? `The ${key < last.key ? 'left' : 'right'} side of ${last.key} is empty, so ${key} goes there.` : `The tree is empty, so ${key} becomes the root.`)
      t.edges.clear()
      t.paint([key, 'done'])
      t.say(5, `${key} is ${last ? `${plural(seen, 'link')} below the root` : 'the root'}, so finding it takes ${plural(seen + 1, 'comparison')}. ${seen > 4 && seen + 1 >= t.size() ? 'Every node has only one child, so this tree is as slow as a list.' : 'Nothing else had to move.'}`)
    },
    delete(key) {
      const { last, found } = t.walk(key, 1)
      if (!found) {
        t.paint()
        return t.say(1, missing(key))
      }
      t.cut(last!, 1, 3, 5)
      t.paint()
      t.say(0, t.root ? `${key} is gone. The other keys are still in sorted order from left to right.` : `${key} is gone. The tree is empty now.`)
    },
  })
}

const topic: Topic<OpsInput, TreeState> = {
  slug: 'binary-search-tree',
  title: 'Binary search tree',
  input: treeInput,
  ops: treeOps,
  start: { ops: inserts(50, 30, 70, 20, 40, 60, 80, 35) },
  legend: [['look', 'Being checked'], ['move', 'New, or being deleted'], ['focus', 'Takes its place'], ['done', 'Result']],
  pseudo: codeFor({
    search: searchCode,
    insert: ['insert(key)', '  node = root', '  while node != null', '    if key = node.key, return', '    go left if key is smaller, else right', '  put key in the empty place'],
    delete: ['delete(key)', '  search for key', '  if it has two children', '    the next larger key takes its place', '  else', '    its only child, if any, takes its place'],
  }, 'insert'),
  run,
  draw: (s, box) => drawSearchTree(s, box, false),
}
export default topic
