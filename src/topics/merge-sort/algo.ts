import type { Tone, Topic } from '../../engine/types.ts'
import { type BarsState, drawBars } from '../../engine/bars.ts'
import { plural, recorder } from '../../engine/record.ts'

function run(values: number[]) {
  type Item = { id: number; v: number }
  const a: Item[] = values.map((v, id) => ({ id, v }))
  const n = a.length
  /** Where every bar is drawn. It differs from `a` only while two halves are lifted out. */
  const place = new Map(a.map((b, slot) => [b.id, { slot, lane: 0 as 0 | 1 }]))
  const tones = new Map<number, Tone>()
  let low = 0
  let high = n - 1
  let spans: BarsState['spans'] = []

  const rec = recorder(['Comparisons', 'Writes'], (): BarsState => ({
    lanes: 2,
    bars: values.map((v, id) => {
      const at = place.get(id)!
      return { id, v, ...at, tone: tones.get(id) ?? (at.slot >= low && at.slot <= high ? 'idle' : 'dim') }
    }),
    marks: [],
    spans,
  }))

  function merge(lo: number, mid: number, hi: number) {
    low = lo
    high = hi
    const last = lo === 0 && hi === n - 1
    const left = a.slice(lo, mid + 1)
    const right = a.slice(mid + 1, hi + 1)
    for (const b of [...left, ...right]) place.get(b.id)!.lane = 1
    rec.counts.Writes += hi - lo + 1
    const halves: BarsState['spans'] = [
      { id: 'left', text: 'left half', from: lo, to: mid, lane: 1 },
      { id: 'right', text: 'right half', from: mid + 1, to: hi, lane: 1 },
    ]
    spans = halves
    rec.step(8, `Copy both halves out. Each half is already sorted, so its smallest number is at the front.`)

    let k = lo
    let l = 0
    let r = 0
    const put = (b: Item, line: number, note: string) => {
      a[k] = b
      place.set(b.id, { slot: k, lane: 0 })
      rec.counts.Writes++
      tones.clear()
      if (last) for (let q = 0; q < k; q++) tones.set(a[q].id, 'done')
      tones.set(b.id, 'move')
      spans = [...halves, { id: 'merged', text: 'merged', from: lo, to: k, lane: 0 }]
      k++
      rec.step(line, note)
    }
    while (l < left.length && r < right.length) {
      const x = left[l]
      const y = right[r]
      for (const b of a) if (tones.get(b.id) === 'move') tones.delete(b.id)
      if (last && k > lo) tones.set(a[k - 1].id, 'done')
      tones.set(x.id, 'look')
      tones.set(y.id, 'look')
      rec.counts.Comparisons++
      const fromLeft = x.v <= y.v
      rec.step(11, `Compare the two front numbers, ${x.v} and ${y.v}. ${x.v === y.v ? 'They are equal, so the left one goes first.' : `${Math.min(x.v, y.v)} is smaller, so it goes first.`}`)
      if (fromLeft) put(left[l++], 12, `Move ${x.v} back up from the left half.`)
      else put(right[r++], 14, `Move ${y.v} back up from the right half.`)
    }
    while (l < left.length) put(left[l], 15, `The right half is empty, so ${left[l++].v} moves straight back up.`)
    while (r < right.length) put(right[r], 15, `The left half is empty, so ${right[r++].v} moves straight back up.`)
    tones.clear()
    spans = []
  }

  function sort(lo: number, hi: number) {
    if (lo >= hi) return
    const mid = Math.floor((lo + hi) / 2)
    low = lo
    high = hi
    tones.clear()
    spans = [
      { id: 'left', text: 'left half', from: lo, to: mid, lane: 0 },
      { id: 'right', text: 'right half', from: mid + 1, to: hi, lane: 0 },
    ]
    rec.step(2, `Split these ${hi - lo + 1} numbers in the middle: ${mid - lo + 1} on the left and ${hi - mid} on the right.`)
    sort(lo, mid)
    sort(mid + 1, hi)
    merge(lo, mid, hi)
  }

  rec.step(0, `Here are ${n} numbers to sort. Merge sort splits them until each part is one number, then joins the parts in order.`)
  sort(0, n - 1)
  low = 0
  high = n - 1
  for (const b of a) tones.set(b.id, 'done')
  rec.step(0, `Sorted. It took ${plural(rec.counts.Comparisons, 'comparison')} and ${plural(rec.counts.Writes, 'write')}.`)
  return rec.frames
}

const topic: Topic<number[], BarsState> = {
  slug: 'merge-sort',
  title: 'Merge sort',
  input: { kind: 'numbers', min: 2, max: 40, phoneMax: 20 },
  start: [42, 17, 68, 25, 91, 8, 53, 34, 76, 12, 60, 38],
  legend: [['look', 'Being compared'], ['move', 'Just moved'], ['done', 'In its final place'], ['dim', 'Not in this part']],
  pseudo: [
    'mergeSort(a, low, high)',
    '  if low < high',
    '    mid = middle of low and high',
    '    mergeSort(a, low, mid)',
    '    mergeSort(a, mid + 1, high)',
    '    merge(a, low, mid, high)',
    '',
    'merge(a, low, mid, high)',
    '  copy both halves out of a',
    '  while both halves have numbers',
    '    // compare the front numbers',
    '    if left front <= right front',
    '      move left front back into a',
    '    else',
    '      move right front back into a',
    '  move everything left over into a',
  ],
  run,
  draw: drawBars,
}
export default topic
