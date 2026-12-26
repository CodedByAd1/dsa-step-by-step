import type { Topic } from '../../engine/types.ts'
import { type BarsState, drawBars } from '../../engine/bars.ts'
import { between, insert, type Item, sorter } from '../../engine/sorter.ts'

/** Real libraries use 32 to 64. A small number shows every stage with a short list. */
const SHORT = 4

function run(values: number[]) {
  const k = sorter(values, 2)
  const { a, rows, s, counts } = k
  const n = a.length
  /** Finished runs, as [start, end). */
  const runs: [number, number][] = []
  const size = (i: number) => runs[i][1] - runs[i][0]
  const label = (from: number, to: number, text = `run of ${to - from}`): BarsState['spans'][number] => ({ id: `r${from}`, text, from, to: to - 1, lane: 0 })
  const ready = () => runs.map(([from, to]) => label(from, to))

  function findRun(i: number) {
    let end = i + 1
    if (end === n) {
      s.spans = [...ready(), label(i, end)]
      k.step(3, `${a[i].v} is the last number, so it is a run of 1.`)
      return end
    }
    const falls = a[end].v < a[i].v
    s.spans = [...ready(), label(i, end + 1)]
    k.compare(3, `A new run starts at ${a[i].v}. The next number, ${a[end].v}, is ${falls ? 'smaller, so this run falls' : 'not smaller, so this run rises'}.`, a[i], a[end])
    for (end++; end < n; end++) {
      const [x, y] = [a[end - 1], a[end]]
      const goes = falls ? y.v < x.v : y.v >= x.v
      if (goes) s.spans = [...ready(), label(i, end + 1)]
      k.compare(3, goes ? `${y.v} comes after ${x.v}, so the run keeps ${falls ? 'falling' : 'rising'}.` : `${y.v} comes after ${x.v}, so the run ends before ${y.v}.`, x, y)
      if (!goes) break
    }
    if (falls) {
      const part = a.slice(i, end).reverse()
      const moved = part.filter((b, q) => a[i + q] !== b)
      part.forEach((b, q) => (a[i + q] = b))
      counts.Writes += moved.length
      k.step(4, `The run falls from ${part.at(-1)!.v} to ${part[0].v}, so turn it round. Now it rises.`, { move: moved })
    }
    return end
  }

  function merge(at: number) {
    const [[lo, mid], [, hi]] = [runs[at], runs[at + 1]]
    const last = lo === 0 && hi === n
    const left = a.slice(lo, mid)
    const others = runs.filter((_, i) => i !== at && i !== at + 1).map(([from, to]) => label(from, to))
    const show = (to: number, r: number) => (s.spans = [
      ...others,
      ...(to > lo ? [label(lo, to, 'merged')] : []),
      ...(r < hi ? [{ ...label(r, hi, 'second run'), id: 'second' }] : []),
      { id: 'first', text: 'first run', from: lo, to: mid - 1, lane: 1 as const },
    ])
    s.part = between(lo, hi - 1)
    left.forEach((b, q) => {
      rows[0][lo + q] = undefined
      rows[1][lo + q] = b
    })
    counts.Writes += left.length
    show(lo, mid)
    k.step(13, `Merge the run of ${mid - lo} with the run of ${hi - mid} after it. Copy the first run out to make room.`, { move: left })
    let p = lo
    let l = 0
    let r = mid
    const put = (b: Item) => {
      a[p] = b
      if (last) s.done.add(b)
      p++
    }
    while (l < left.length && r < hi) {
      const [x, y] = [left[l], a[r]]
      k.compare(15, `Compare the two front numbers, ${x.v} and ${y.v}. ${x.v === y.v ? 'They are equal, so the first run goes first.' : `${Math.min(x.v, y.v)} is smaller, so it goes first.`}`, x, y)
      if (x.v <= y.v) rows[1][lo + l++] = undefined
      else rows[0][r++] = undefined
      const b = x.v <= y.v ? x : y
      put(b)
      counts.Writes++
      show(p, r)
      k.step(16, `Move ${b.v} into place.`, { move: [b] })
    }
    const rest = left.slice(l)
    rest.forEach((b, q) => {
      rows[1][lo + l + q] = undefined
      put(b)
    })
    counts.Writes += rest.length
    if (last) for (const b of a) s.done.add(b)
    runs.splice(at, 2, [lo, hi])
    s.spans = ready()
    k.step(17, rest.length ? `The second run is empty, so the rest of the first run goes in as it is.` : `The first run is empty, and the rest of the second run is already in place.`, { move: rest })
  }

  k.step(0, `Here are ${n} numbers to sort. Timsort looks for runs, which are parts already in order, and merges them.`)
  for (let i = 0; i < n;) {
    s.part = slot => slot >= i
    let end = findRun(i)
    for (const goal = Math.min(i + SHORT, n); end < goal; end++) {
      s.spans = [...ready(), label(i, end + 1)]
      insert(k, a, end, i, 1, { take: 6, compare: 6, shift: 6, drop: 6 })
    }
    runs.push([i, end])
    s.spans = ready()
    k.step(7, `The run from ${a[i].v} to ${a[end - 1].v} is ready. It has ${end - i === 1 ? '1 number' : `${end - i} numbers`}.`)
    i = end
    while (runs.length > 1) {
      const last = runs.length - 1
      const crowded = (j: number) => j >= 2 && size(j - 2) <= size(j - 1) + size(j)
      if (crowded(last) || crowded(last - 1)) merge(size(last - 2) < size(last) ? last - 2 : last - 1)
      else if (size(last - 1) <= size(last)) merge(last - 1)
      else break
    }
  }
  while (runs.length > 1) {
    const last = runs.length - 1
    merge(last > 1 && size(last - 2) < size(last) ? last - 2 : last - 1)
  }
  return k.finish()
}

const topic: Topic<number[], BarsState> = {
  slug: 'timsort',
  title: 'Timsort',
  input: { kind: 'numbers', min: 2, max: 40, phoneMax: 20 },
  start: [12, 25, 38, 53, 91, 76, 60, 34, 17, 42, 8, 68, 71, 85],
  legend: [['focus', 'Taken out'], ['look', 'Being compared'], ['move', 'Just moved'], ['done', 'In its final place'], ['dim', 'Not in this part']],
  pseudo: [
    'timSort(a)',
    '  i = 0',
    '  while i < n',
    '    find the run that starts at i',
    '    if it falls, turn it round',
    '    while the run has fewer than 4 numbers',
    '      insert the next number into it',
    '    add the run to the waiting runs',
    '    while the last waiting runs are too alike in size',
    '      merge(two of them)',
    '    i = end of the run',
    '  while two or more runs wait, merge(two of them)',
    '',
    'merge(first, second)',
    '  while both runs have numbers',
    '    compare the front numbers',
    '    move the smaller one into place',
    '  move everything left over into place',
  ],
  run,
  draw: drawBars,
}
export default topic
