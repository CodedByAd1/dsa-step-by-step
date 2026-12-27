import type { Topic } from '../../engine/types.ts'
import { drawRank, RANK, type Rank, ranker, ranking, type RankState } from '../../engine/hunt.ts'
import { nth, plural } from '../../engine/record.ts'
import { between, lomuto } from '../../engine/sorter.ts'

function run(input: Rank) {
  const m = ranker(input)
  const { a, s, counts } = m
  const { k } = input

  /** Sorts a group of up to five in place, and returns how many comparisons insertion sort needed. */
  function sortFew(lo: number, hi: number) {
    for (let i = lo + 1; i <= hi; i++) for (let j = i; j > lo; j--) {
      counts.Comparisons++
      if (a[j - 1].v <= a[j].v) break
      m.swap(j - 1, j)
    }
  }

  /** Puts the number for this place there. `inner` is set while it looks for a pivot. */
  function select(lo: number, hi: number, place: number, inner: boolean) {
    const what = inner ? 'the median of the medians' : `the ${nth(k)} smallest`
    for (;;) {
      s.part = between(lo, hi)
      s.marks = s.spans = []
      s.focus = undefined
      if (hi - lo < 5) {
        sortFew(lo, hi)
        m.step(1, `${hi === lo ? 'Only one number is left here' : `Only ${hi - lo + 1} numbers are left here, so just sort them`}. ${what[0].toUpperCase()}${what.slice(1)} is ${a[place].v}.`, { move: a.slice(lo, hi + 1) })
        return
      }
      let front = lo
      for (let g = lo; g <= hi; g += 5) {
        const end = Math.min(g + 4, hi)
        const group = a.slice(g, end + 1)
        const before = group.map(b => b.v).join(', ')
        sortFew(g, end)
        const mid = Math.floor((g + end) / 2)
        s.spans = [{ id: 'group', text: 'group', from: g, to: end, lane: 0 }]
        s.focus = a[mid]
        m.step(2, group.length === 1 ? `The last group is only ${before}, so ${before} is its median.` : `Take the group ${before} and sort it. Its median, the number in the middle, is ${a[mid].v}.`, { look: a.slice(g, end + 1).filter(b => b !== a[mid]) })
        const other = a[front].v
        const now = m.swap(front, mid)
        m.step(3, front === mid ? `${other} is already at the front.` : `Swap the median ${a[front].v} to the front, where the medians gather.`, now)
        front++
      }
      s.spans = [{ id: 'group', text: 'medians', from: lo, to: front - 1, lane: 0 }]
      s.focus = undefined
      const middle = Math.floor((lo + front - 1) / 2)
      m.step(4, `The first ${front - lo} numbers are the medians. Find the median of these in the same way. It will be a good pivot.`)
      select(lo, front - 1, middle, true)
      s.part = between(lo, hi)
      s.done.clear()
      s.marks = s.spans = []
      s.focus = a[middle]
      const pivot = a[middle].v
      m.step(5, `Use ${pivot} as the pivot and move it to the end. At least about 3 in 10 numbers are not larger than it, and as many are not smaller.`, m.swap(middle, hi))
      const p = lomuto(m, lo, hi, { pivot: 6, compare: 6, swap: 6, place: 6 })
      if (p === place) {
        s.marks = s.spans = []
        m.step(7, `The pivot ${a[p].v} is at position ${p + 1}, which is the position we want. So ${what} is ${a[p].v}.`)
        return
      }
      const left = place < p
      const gone = left ? hi - p + 1 : p - lo + 1
      if (left) hi = p - 1
      else lo = p + 1
      s.part = between(lo, hi)
      m.step(left ? 8 : 9, `The pivot is at position ${p + 1}, and we want position ${place + 1}. Go on in the ${left ? 'left' : 'right'} part only. ${plural(gone, 'number')} can be left out.`)
    }
  }

  m.step(0, `Find the ${nth(k)} smallest of ${a.length} numbers. This method spends some work on a good pivot, so it is never slow.`)
  select(0, a.length - 1, k - 1, false)
  s.focus = undefined
  s.marks = s.spans = []
  s.part = () => false
  s.done.clear()
  s.done.add(a[k - 1])
  m.step(0, `The ${nth(k)} smallest number is ${a[k - 1].v}. It took ${plural(counts.Comparisons, 'comparison')}. On a short list like this one, plain quickselect often needs fewer.`)
  return m.frames
}

const topic: Topic<Rank, RankState> = {
  slug: 'kth-smallest-median-of-medians',
  title: 'Kth smallest: median of medians',
  ...ranking,
  start: { list: [...RANK.list, 71, 29, 84], k: 9 },
  legend: [['focus', 'Median or pivot'], ['look', 'Being compared'], ['move', 'Just moved'], ['done', 'In its final place'], ['dim', 'Not in this part']],
  pseudo: [
    'select(a, low, high, k)',
    '  if 5 or fewer are left, sort, return a[k]',
    '  for each group of 5: sort it',
    '    swap its median to the front',
    '  pivot = select(the medians, their middle)',
    '  swap the pivot to the end',
    '  p = partition(a, low, high)',
    '  if p = k, return a[p]',
    '  if k < p, select(a, low, p - 1, k)',
    '  else select(a, p + 1, high, k)',
  ],
  run,
  draw: drawRank,
}
export default topic
