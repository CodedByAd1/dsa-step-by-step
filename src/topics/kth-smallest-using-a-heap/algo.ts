import type { Box, Topic } from '../../engine/types.ts'
import { RANK, type Rank, ranker, ranking, type RankState } from '../../engine/hunt.ts'
import { drawListAndTree } from '../../engine/listtree.ts'
import { nth, plural } from '../../engine/record.ts'
import { between, siftDown } from '../../engine/sorter.ts'
import { heapNodes } from '../../engine/tree.ts'

function run(input: Rank) {
  const m = ranker(input)
  const { a, s, counts } = m
  const { k } = input
  const n = a.length
  const line = { child: 7, compare: 8, swap: 9 }
  s.part = between(0, k - 1)
  m.step(0, `Find the ${nth(k)} smallest of ${n} numbers. Keep the ${k === 1 ? 'smallest number' : `${k} smallest numbers`} seen so far in a heap, with the largest of them on top.`)
  m.step(1, `Put the first ${plural(k, 'number')} in the heap.`, { move: a.slice(0, k) })
  for (let i = Math.floor(k / 2) - 1; i >= 0; i--) {
    s.focus = a[i]
    m.step(1, `Make it a max heap: check that ${a[i].v} is greater than or equal to everything below it.`)
    siftDown(m, i, k - 1, 0, line)
  }
  for (let i = k; i < n; i++) {
    const [top, x] = [a[0], a[i]]
    s.part = slot => slot < k || slot === i
    const small = x.v < top.v
    m.compare(3, small ? `Is ${x.v} smaller than the top, ${top.v}? Yes, so ${top.v} cannot be among the ${k} smallest any more.` : `Is ${x.v} smaller than the top, ${top.v}? No, so ${x.v} is not among the ${k} smallest. Leave it out.`, x, top)
    if (!small) continue
    m.step(4, `${x.v} takes the place of ${top.v} at the top of the heap.`, m.swap(0, i))
    s.part = between(0, k - 1)
    siftDown(m, 0, k - 1, 0, line)
  }
  s.part = between(0, k - 1)
  s.done.add(a[0])
  m.step(5, `The heap holds the ${plural(k, 'smallest number')} of all ${n}, and ${a[0].v} is the largest of them. So ${a[0].v} is the ${nth(k)} smallest. It took ${plural(counts.Comparisons, 'comparison')}.`)
  return m.frames
}

const draw = (s: RankState, box: Box) => drawListAndTree(s.bars, heapNodes(s.bars.filter(b => b.slot < s.k), s.k), box)

const topic: Topic<Rank, RankState> = {
  slug: 'kth-smallest-using-a-heap',
  title: 'Kth smallest: using a heap',
  ...ranking,
  start: RANK,
  legend: [['look', 'Being compared'], ['focus', 'Moving down'], ['move', 'Just moved'], ['done', 'Answer'], ['dim', 'Not in the heap']],
  pseudo: [
    'kthSmallest(a, k)',
    '  heap = max heap of the first k numbers',
    '  for each number x after them',
    '    if x < heap top',
    '      put x at the top, siftDown(top)',
    '  return heap top',
    '',
    'siftDown(i): look at the children of i',
    '  if the larger one is <= a[i], return',
    '  swap them and go on from the child',
  ],
  tall: true,
  run,
  draw,
}
export default topic
