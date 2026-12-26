import type { Box, Shape, Topic } from '../../engine/types.ts'
import { type BinsState, drawBins } from '../../engine/bins.ts'
import { plural } from '../../engine/record.ts'
import { sorter, START } from '../../engine/sorter.ts'

interface RadixState extends BinsState { digit: number }

const labels = Array.from({ length: 10 }, (_, d) => String(d))
const names = ['ones', 'tens']

function run(values: number[]) {
  let open = -1
  let digit = -1
  const k = sorter(values, 2, undefined, () => ({ labels, open, digit }))
  const { a, rows, bins, s, counts } = k
  const n = a.length
  const passes = Math.max(...values) > 9 ? 2 : 1
  for (let d = 0; d < 10; d++) bins.push([])

  k.step(0, `Here are ${n} numbers to sort. Radix sort never compares two of them. It sorts by one digit at a time, starting with the ones.`)
  for (digit = 0; digit < passes; digit++) {
    k.step(2, digit ? 'Now look only at the tens digit. Numbers that share it will keep the order they have now.' : 'Make 10 empty buckets, one for each digit from 0 to 9. Look only at the ones digit.')
    for (let i = 0; i < n; i++) {
      const b = a[i]
      const d = Math.floor(b.v / 10 ** digit) % 10
      rows[0][i] = undefined
      bins[d].push(b)
      counts.Writes++
      open = d
      k.step(4, b.v < 10 ** digit ? `${b.v} has no ${names[digit]} digit, so count it as 0. Drop it in bucket 0.` : `The ${names[digit]} digit of ${b.v} is ${d}, so drop it in bucket ${d}.`, { move: [b] })
    }
    let at = 0
    for (let d = 0; d < 10; d++) {
      if (!bins[d].length) continue
      const batch = bins[d].splice(0)
      for (const b of batch) {
        rows[0][at++] = b
        counts.Writes++
        if (digit === passes - 1) s.done.add(b)
      }
      open = d
      k.step(5, `Empty bucket ${d} back into the list, first in, first out: ${batch.map(b => b.v).join(', ')}.`, { move: batch })
    }
    open = -1
  }
  digit = -1
  return k.finish(`Sorted without comparing any two numbers. It took ${passes === 1 ? '1 pass' : `${passes} passes`} and ${plural(counts.Writes, 'write')}.`)
}

/** Shows the digit in use in full colour and fades the other one. */
function draw(s: RadixState, box: Box): Shape[] {
  return drawBins(s, box).flatMap(p => {
    if (s.digit < 0 || !p.id.startsWith('v:') || p.text!.length < 2) return [p]
    const side = p.size! * 0.28
    return [
      { ...p, x: p.x - side, text: p.text![0], tone: s.digit ? 'ink' : 'soft', alpha: s.digit ? 1 : 0.55 },
      { ...p, id: `o${p.id}`, x: p.x + side, text: p.text![1], tone: s.digit ? 'soft' : 'ink', alpha: s.digit ? 0.55 : 1 },
    ]
  })
}

const topic: Topic<number[], RadixState> = {
  slug: 'radix-sort',
  title: 'Radix sort',
  input: { kind: 'numbers', min: 2, max: 30, phoneMax: 16 },
  start: START,
  legend: [['look', 'Bucket in use'], ['move', 'Just moved'], ['done', 'In its final place']],
  pseudo: [
    'radixSort(a)',
    '  for each digit, from the ones up',
    '    make 10 empty buckets, 0 to 9',
    '    for each v in a',
    '      put v in the bucket for its digit',
    '    empty buckets 0 to 9 back into a',
  ],
  tall: true,
  run,
  draw,
}
export default topic
