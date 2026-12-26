import type { Topic } from '../../engine/types.ts'
import { type BinsState, drawBins } from '../../engine/bins.ts'
import { clamp, plural } from '../../engine/record.ts'
import { insert, sorter, START } from '../../engine/sorter.ts'

function run(values: number[]) {
  const n = values.length
  const low = Math.min(...values)
  const high = Math.max(...values)
  // shortcut: at most 10 buckets, because more would be too narrow to read on a phone
  const count = clamp(Math.ceil(n / 2), 1, 10)
  const width = Math.floor((high - low) / count) + 1
  const labels = Array.from({ length: count }, (_, i) => (width === 1 ? String(low + i) : `${low + i * width}–${low + (i + 1) * width - 1}`))
  let open = -1
  const k = sorter(values, 2, undefined, () => ({ labels, open }))
  const { a, rows, bins, s, counts } = k
  for (let i = 0; i < count; i++) bins.push([])

  k.step(0, `Here are ${n} numbers to sort. Bucket sort groups numbers that are close together, sorts each small group, and joins the groups.`)
  k.step(1, `The numbers run from ${low} to ${high}. Share that range between ${plural(count, 'bucket')}, so each one covers ${plural(width, 'value')}.`)
  for (let i = 0; i < n; i++) {
    const b = a[i]
    open = Math.floor((b.v - low) / width)
    rows[0][i] = undefined
    bins[open].push(b)
    counts.Writes++
    k.step(3, `${b.v} belongs in the bucket for ${labels[open]}.`, { move: [b] })
  }
  for (open = 0; open < count; open++) {
    const bin = bins[open]
    if (bin.length > 1) k.step(5, `Sort the ${bin.length} numbers in the bucket for ${labels[open]}, using insertion sort.`)
    for (let i = 1; i < bin.length; i++) insert(k, bin, i, 0, 1, { take: 5, compare: 5, shift: 5, drop: 5 }, ['back', 'on'])
  }
  let at = 0
  for (open = 0; open < count; open++) {
    const batch = bins[open].splice(0)
    if (!batch.length) continue
    for (const b of batch) {
      rows[0][at++] = b
      counts.Writes++
      s.done.add(b)
    }
    k.step(7, `Move the bucket for ${labels[open]} back into the list: ${batch.map(b => b.v).join(', ')}.`, { move: batch })
  }
  open = -1
  return k.finish()
}

const topic: Topic<number[], BinsState> = {
  slug: 'bucket-sort',
  title: 'Bucket sort',
  input: { kind: 'numbers', min: 2, max: 30, phoneMax: 16 },
  start: START,
  legend: [['focus', 'Taken out'], ['look', 'Being compared, or bucket in use'], ['move', 'Just moved'], ['done', 'In its final place']],
  pseudo: [
    'bucketSort(a)',
    '  make n / 2 empty buckets',
    '  for each v in a',
    '    put v in the bucket for its range',
    '  for each bucket',
    '    insertionSort(bucket)',
    '  for each bucket, lowest range first',
    '    move its numbers back into a',
  ],
  tall: true,
  run,
  draw: drawBins,
}
export default topic
