import type { Box, Topic } from '../../engine/types.ts'
import type { BarsState } from '../../engine/bars.ts'
import { drawListAndTree } from '../../engine/listtree.ts'
import { plural } from '../../engine/record.ts'
import { siftDown, sorter } from '../../engine/sorter.ts'
import { heapNodes } from '../../engine/tree.ts'

/** How many comparisons it takes to insert the numbers one after the other. */
export function oneByOne(values: number[]) {
  const a: number[] = []
  let count = 0
  for (const v of values) {
    let i = a.push(v) - 1
    while (i) {
      const p = (i - 1) >> 1
      count++
      if (a[i] <= a[p]) break
      ;[a[i], a[p]] = [a[p], a[i]]
      i = p
    }
  }
  return count
}

function run(values: number[]) {
  const k = sorter(values, 1, ['Comparisons', 'Swaps'])
  const { a, s } = k
  const n = a.length
  // This page counts swaps, and not two writes for each.
  k.swap = (p, q) => {
    ;[a[p], a[q]] = [a[q], a[p]]
    k.counts.Swaps++
    return { move: [a[p], a[q]] }
  }
  const last = Math.floor(n / 2) - 1
  k.step(0, `Here are ${n} numbers in any order. The tree shows the same list: the children of position i are at 2i + 1 and 2i + 2.`)
  a.slice(last + 1).forEach(it => s.done.add(it))
  k.step(1, `Positions ${last + 1}${last + 1 < n - 1 ? ` to ${n - 1}` : ''} have no children, so each is a small heap already. Half of all numbers need no work at all.`)
  for (let i = last; i >= 0; i--) {
    s.focus = a[i]
    k.step(2, `Go back to position ${i}, where ${a[i].v} is. Everything below it is in order, so only ${a[i].v} can be out of place.`)
    siftDown(k, i, n - 1, 0, { child: 6, compare: 7, swap: 8 })
    s.done.add(a[i])
    // Everything below position i is in order as well.
    for (let j = i; j < n; j++) s.done.add(a[j])
    k.step(3, `The part of the tree below position ${i} is a heap now, with ${a[i].v} on top.`)
  }
  const { Comparisons: made } = k.counts
  k.step(0, `Done. The largest number, ${a[0].v}, is at the root. This took ${plural(made, 'comparison')}, and it never takes more than 2n = ${2 * n}. Inserting the numbers one by one would take ${oneByOne(values)}.`)
  return k.frames
}

const draw = (s: BarsState, box: Box) => drawListAndTree(s.bars, heapNodes(s.bars, s.bars.length), box)

const topic: Topic<number[], BarsState> = {
  slug: 'building-a-heap-in-linear-time',
  title: 'Building a heap in linear time',
  input: { kind: 'numbers', min: 2, max: 31, phoneMax: 15 },
  // Numbers in rising order are the hard case for inserting one by one.
  start: [8, 12, 17, 25, 34, 38, 42, 53, 60, 68, 76, 91],
  legend: [['focus', 'Moving down'], ['look', 'Being compared'], ['move', 'Just swapped'], ['done', 'In a finished heap']],
  pseudo: [
    'buildHeap(a)',
    '  leaves are heaps already',
    '  for i = last parent down to 0',
    '    siftDown(i), now i is the root of a heap',
    '',
    'siftDown(i)',
    '  while i has a child, take the larger one',
    '    if it is not larger than a[i], stop',
    '    swap them, i = position of the child',
  ],
  tall: true,
  run,
  draw,
}
export default topic
