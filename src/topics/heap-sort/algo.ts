import type { Box, Topic } from '../../engine/types.ts'
import type { BarsState } from '../../engine/bars.ts'
import { drawListAndTree } from '../../engine/listtree.ts'
import { between, siftDown, sorter, START } from '../../engine/sorter.ts'
import type { TreeDot } from '../../engine/tree.ts'

interface HeapState extends BarsState { size: number }

function run(values: number[]) {
  let size = values.length
  const k = sorter(values, 1, undefined, () => ({ size }))
  const { a, s } = k
  const n = a.length
  const sift = (root: number) => siftDown(k, root, size - 1, 0, { child: 9, compare: 10, swap: 11 })

  k.step(0, `Here are ${n} numbers to sort. The tree shows the same list: the children of position i are at 2i + 1 and 2i + 2.`)
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    s.focus = a[i]
    k.step(2, `Start with ${a[i].v} at position ${i}. Make sure it is at least as large as everything below it.`)
    sift(i)
  }
  k.step(3, `Every parent is now at least as large as its children. This is a max heap, so the largest number, ${a[0].v}, is at the top.`)
  while (size > 1) {
    const [top, last] = [a[0], a[size - 1]]
    const now = k.swap(0, --size)
    s.done.add(top)
    s.part = between(0, size - 1)
    k.step(4, `Swap ${top.v}, the largest number in the heap, with ${last.v}, the last one. ${top.v} is in its final place and leaves the heap.`, now)
    if (size > 1) sift(0)
  }
  return k.finish()
}

/** Place of each position when the tree is read from left to right. */
function orders(n: number) {
  const order: number[] = []
  let next = 0
  const walk = (i: number) => {
    if (i >= n) return
    walk(2 * i + 1)
    order[i] = next++
    walk(2 * i + 2)
  }
  walk(0)
  return order
}

function draw(s: HeapState, box: Box) {
  const order = orders(s.bars.length)
  const nodes = s.bars.map((b): TreeDot => ({
    id: String(b.slot),
    key: `n:${b.id}`,
    text: String(b.v),
    order: order[b.slot],
    depth: Math.floor(Math.log2(b.slot + 1)),
    parent: b.slot && b.slot < s.size ? String(Math.floor((b.slot - 1) / 2)) : undefined,
    tone: b.tone,
  }))
  return drawListAndTree(s.bars, nodes, box)
}

const topic: Topic<number[], HeapState> = {
  slug: 'heap-sort',
  title: 'Heap sort',
  input: { kind: 'numbers', min: 2, max: 31, phoneMax: 15 },
  start: START,
  legend: [['focus', 'Moving down'], ['look', 'Being compared'], ['move', 'Just swapped'], ['done', 'In its final place']],
  pseudo: [
    'heapSort(a)',
    '  for i = last parent down to 0',
    '    siftDown(a, i, n)',
    '  for end = n - 1 down to 1',
    '    swap a[0] and a[end]',
    '    siftDown(a, 0, end)',
    '',
    'siftDown(a, i, size)',
    '  while i has a child before size',
    '    child = the larger child of i',
    '    if a[child] <= a[i], return',
    '    swap a[i] and a[child]',
    '    i = child',
  ],
  tall: true,
  run,
  draw,
}
export default topic
