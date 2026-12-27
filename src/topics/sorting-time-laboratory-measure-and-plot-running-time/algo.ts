import type { Tone, Topic } from '../../engine/types.ts'
import { brief, type Chart, drawChart, nice } from '../../engine/chart.ts'
import { fixed, pickInt, shuffle } from '../../engine/random.ts'
import { recorder } from '../../engine/record.ts'

const ORDERS = ['Random order', 'Sorted already', 'Backwards', 'Few values']
const SIZES = ['80', '160', '400']
const POINTS = 8
export interface Lab { order: number; most: number }
type Less = (x: number, y: number) => boolean

/** Five sorting methods. They only compare with `less`, so that the comparisons can be counted. */
export const sorts: [name: string, tone: Tone, sort: (a: number[], less: Less) => number[]][] = [
  ['Selection', 'red', (a, less) => {
    for (let i = 0; i < a.length - 1; i++) {
      let least = i
      for (let j = i + 1; j < a.length; j++) if (less(a[j], a[least])) least = j
      ;[a[i], a[least]] = [a[least], a[i]]
    }
    return a
  }],
  ['Insertion', 'move', (a, less) => {
    for (let i = 1; i < a.length; i++) for (let j = i; j > 0 && less(a[j], a[j - 1]); j--) [a[j], a[j - 1]] = [a[j - 1], a[j]]
    return a
  }],
  ['Quick', 'look', (a, less) => {
    const ranges = [[0, a.length - 1]]
    while (ranges.length) {
      const [low, high] = ranges.pop()!
      if (low >= high) continue
      let split = low
      for (let j = low; j < high; j++) if (less(a[j], a[high])) {
        ;[a[j], a[split]] = [a[split], a[j]]
        split++
      }
      ;[a[split], a[high]] = [a[high], a[split]]
      ranges.push([low, split - 1], [split + 1, high])
    }
    return a
  }],
  ['Heap', 'focus', (a, less) => {
    const sink = (i: number, n: number) => {
      for (let child = 2 * i + 1; child < n; child = 2 * i + 1) {
        if (child + 1 < n && less(a[child], a[child + 1])) child++
        if (!less(a[i], a[child])) return
        ;[a[i], a[child]] = [a[child], a[i]]
        i = child
      }
    }
    for (let i = (a.length >> 1) - 1; i >= 0; i--) sink(i, a.length)
    for (let n = a.length - 1; n > 0; n--) {
      ;[a[0], a[n]] = [a[n], a[0]]
      sink(0, n)
    }
    return a
  }],
  ['Merge', 'done', function merge(a, less): number[] {
    if (a.length < 2) return a
    const [l, r] = [merge(a.slice(0, a.length >> 1), less), merge(a.slice(a.length >> 1), less)]
    const out: number[] = []
    let [i, j] = [0, 0]
    while (i < l.length && j < r.length) out.push(less(r[j], l[i]) ? r[j++] : l[i++])
    return [...out, ...l.slice(i), ...r.slice(j)]
  }],
]
export function list(n: number, order: number) {
  const rnd = fixed(n)
  if (order === 3) return Array.from({ length: n }, () => pickInt(1, 4, rnd))
  const a = Array.from({ length: n }, (_, i) => i)
  return order === 0 ? shuffle(a, rnd) : order === 2 ? a.reverse() : a
}
/** The comparisons of each method for each size. */
export const measure = ({ order, most }: Lab) => sorts.map(([, , sort]) => Array.from({ length: POINTS }, (_, i): [number, number] => {
  const n = ((i + 1) * most) / POINTS
  let count = 0
  sort(list(n, order), (x, y) => (count++, x < y))
  return [n, count]
}))

function run(input: Lab) {
  const { order, most } = input
  const all = measure(input)
  let shown = 0
  let top = nice(Math.max(...all.map(l => l.at(-1)![1])))
  let title = 'comparisons for n numbers'
  const { step, frames } = recorder([], (): Chart => ({
    title, left: 0, right: most, top,
    key: sorts.slice(0, shown).map(([text, tone]) => ({ text, tone })),
    xs: all[0].map(([n]) => ({ at: n, text: n === most ? `n = ${n}` : String(n) })).filter((_, i) => i % 2 === 1),
    lines: sorts.slice(0, shown).map(([name, tone], i) => ({ id: name, points: [[0, 0], ...all[i]], tone, dots: i === shown - 1 && shown < sorts.length })),
  }))
  const what = ['in random order', 'that are sorted already', 'that stand backwards', 'with only four different values'][order]
  step(0, `Which sorting method is the quickest? Let us measure it. We sort lists ${what}, with ${most / POINTS} to ${most} numbers. We count comparisons, because they are the same on every computer.`)
  const why = [
    () => 'It always looks through the whole rest, so the order of the list does not matter.',
    () => (order === 1 ? 'Every number is in its place already, so one look at each is enough.' : order === 2 ? 'Every number has to travel all the way to the front. This is its worst case.' : 'Each number travels past about half of the sorted ones.'),
    () => (order === 0 ? 'Its pivot cuts most ranges well, so there are few rounds.' : order === 3 ? 'Equal numbers all land on the same side, so it cuts badly.' : 'Its pivot is the last number. Here that is always the smallest or largest one, so it cuts off only one number. This is its worst case.'),
    () => 'Each number sinks down a tree with few levels.',
    () => 'It halves the list again and again, and merges with few comparisons.',
  ]
  sorts.forEach(([name], i) => {
    shown = i + 1
    const [half, full] = [all[i][POINTS / 2 - 1][1], all[i][POINTS - 1][1]]
    step([1, 1, 2, 2, 2][i], `${name} sort: ${full.toLocaleString('en-GB')} comparisons for ${most} numbers. ${why[i]()} Twice as many numbers need ${brief(full / half)} times the work.`)
  })
  const ends = all.map(l => l.at(-1)![1])
  const ranked = sorts.map(([name], i) => ({ name, v: ends[i] })).sort((a, b) => a.v - b.v)
  step(3, `Compare the shapes. A line that bends upwards grows like n²: twice the numbers, 4 times the work. An almost straight line grows like n log n or n: little more than twice the work.`)
  // Only the methods that stay far below the slowest one.
  const quick = ends.filter(v => v < ends[0] / 2)
  if (quick.length) {
    top = nice(Math.max(...quick))
    title = 'the same, but closer'
    step(4, `Look closer at the quick ones. The others leave the picture at the top. ${ranked[0].name} sort needs the fewest comparisons here: ${ranked[0].v.toLocaleString('en-GB')}. ${ranked[4].name} sort needs ${brief(ranked[4].v / ranked[0].v)} times as many.`)
  }
  step(5, `One test is not enough. Choose another order and see how the lines change. The programs below the picture measure the real time on your own computer.`)
  return frames
}

const topic: Topic<Lab, Chart> = {
  slug: 'sorting-time-laboratory-measure-and-plot-running-time',
  title: 'Sorting time laboratory',
  input: { kind: 'text', min: 80, max: 400, phoneMax: 400 },
  text: {
    fields: [['Order of the list', ORDERS], ['Largest list', SIZES]],
    samples: [['Random order', '160'], ['Sorted already', '160'], ['Backwards', '160'], ['Few values', '160'], ['Random order', '400']],
    read: ([order, most]) => ({ order: Math.max(0, ORDERS.indexOf(order)), most: SIZES.includes(most) ? Number(most) : 160 }),
    show: ({ order, most }) => [ORDERS[order], String(most)],
  },
  start: { order: 0, most: 160 },
  legend: [],
  pseudo: [
    'for each size n, make a list',
    '  measure(selectionSort), (insertionSort)',
    '  measure(quickSort), (heapSort), (mergeSort)',
    'draw a line for each method',
    'look closer at the quick ones',
    'try again with another order',
  ],
  tall: true,
  run,
  draw: (s, box) => drawChart(s, { x: 0, y: 0, ...box }),
}
export default topic
