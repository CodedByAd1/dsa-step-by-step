import type { Topic } from '../../engine/types.ts'
import { type BarsState, drawBars } from '../../engine/bars.ts'
import { plural } from '../../engine/record.ts'
import { type Item, sorter } from '../../engine/sorter.ts'

/** Numbers that fit in memory at once. One place is kept for the number going out, so 3 runs merge at a time. */
const MEMORY = 4
const WAYS = MEMORY - 1

function run(values: number[]) {
  const k = sorter(values, 3, ['Disk reads', 'Disk writes'])
  const { a, rows, s, counts } = k
  const n = a.length
  const desk = Math.max(0, Math.floor((n - MEMORY) / 2))
  const list = (items: Item[]) => items.map(b => b.v).join(', ').replace(/, (\d+)$/, ' and $1')
  let runs: { name: number; from: number; to: number }[] = []
  const show = (out?: { from: number; to: number }) => (s.spans = [
    ...runs.map(r => ({ id: `run${r.from}`, text: `run ${r.name}`, from: r.from, to: r.to - 1, lane: 0 as const })),
    { id: 'memory', text: 'memory', from: desk, to: desk + Math.min(MEMORY, n) - 1, lane: 1 },
    ...(out ? [{ id: 'out', text: 'output', from: out.from, to: out.to - 1, lane: 2 as const }] : []),
  ])

  show()
  k.step(0, `Here is a file of ${n} numbers on a disk. Memory has room for only ${MEMORY}, so the file cannot be sorted in one go.`)
  for (let from = 0; from < n; from += MEMORY) {
    const to = Math.min(from + MEMORY, n)
    const part = a.slice(from, to)
    part.forEach((b, q) => {
      rows[0][from + q] = undefined
      rows[1][desk + q] = b
    })
    counts['Disk reads'] += part.length
    k.step(2, `Read the next ${plural(part.length, 'number')} into memory: ${list(part)}.`, { move: part })
    part.sort((x, y) => x.v - y.v)
    part.forEach((b, q) => (rows[1][desk + q] = b))
    k.step(3, 'Sort them in memory. This is quick, because memory is far faster than a disk.', { look: part })
    part.forEach((b, q) => {
      rows[1][desk + q] = undefined
      rows[0][from + q] = b
    })
    counts['Disk writes'] += part.length
    runs.push({ name: runs.length + 1, from, to })
    show()
    k.step(4, `Write them back to the disk as run ${runs.length}. A run is a part of the file that is in order.`, { move: part })
  }

  while (runs.length > 1) {
    const next: typeof runs = []
    const round = runs
    for (let g = 0; g < round.length; g += WAYS) {
      const group = round.slice(g, g + WAYS)
      const [from, to] = [group[0].from, group.at(-1)!.to]
      next.push({ name: next.length + 1, from, to })
      if (group.length === 1) continue
      const last = group.length === round.length
      const at = group.map(r => r.from)
      const memory: (Item | undefined)[] = group.map((r, i) => {
        const b = a[at[i]++]
        rows[0][r.from] = undefined
        return (rows[1][desk + i] = b)
      })
      counts['Disk reads'] += group.length
      k.step(7, `Merge ${group.length === 2 ? `runs ${group[0].name} and ${group[1].name}` : `runs ${group[0].name}, ${group[1].name} and ${group[2].name}`}. Read only the first number of each into memory: ${list(memory as Item[])}.`, { move: memory as Item[] })
      for (let p = from; p < to; p++) {
        const front = memory.filter(b => b !== undefined)
        const best = front.reduce((x, y) => (y.v < x.v ? y : x))
        const i = memory.indexOf(best)
        memory[i] = rows[1][desk + i] = undefined
        rows[2][p] = best
        counts['Disk writes']++
        if (last) s.done.add(best)
        show({ from, to: p + 1 })
        const empty = at[i] === group[i].to
        k.step(9, `${front.length > 1 ? `The smallest of ${list(front)} is ${best.v}` : `Only ${best.v} is in memory`}, so write it to the output.${empty ? ` Run ${group[i].name} is now empty.` : ''}`, { look: front, move: [best] })
        if (empty) continue
        const b = a[at[i]]
        rows[0][at[i]++] = undefined
        memory[i] = rows[1][desk + i] = b
        counts['Disk reads']++
        k.step(10, `${best.v} came from run ${group[i].name}, so read the next number of that run, ${b.v}.`, { move: [b] })
      }
    }
    runs = next
    if (runs.length > 1) {
      const moved: Item[] = []
      rows[2].forEach((b, slot) => {
        if (!b) return
        rows[0][slot] = b
        rows[2][slot] = undefined
        moved.push(b)
      })
      show()
      k.step(5, `There are still ${runs.length} runs, so the output becomes the input of another round.`, { move: moved })
    }
  }
  return k.finish(`Sorted, with never more than ${MEMORY} numbers in memory. It took ${plural(counts['Disk reads'], 'disk read')} and ${plural(counts['Disk writes'], 'disk write')}.`)
}

const topic: Topic<number[], BarsState> = {
  slug: 'external-merge-sort',
  title: 'External merge sort',
  input: { kind: 'numbers', min: 2, max: 27, phoneMax: 16 },
  start: [42, 17, 68, 25, 91, 8, 53, 34, 76, 12, 60, 38],
  legend: [['look', 'In memory, being compared'], ['move', 'Just moved'], ['done', 'In its final place']],
  pseudo: [
    'externalSort(file)',
    '  while the file has numbers left',
    '    read 4 numbers into memory',
    '    sort them in memory',
    '    write them to the disk as a run',
    '  while there are two or more runs',
    '    for each group of 3 runs',
    '      read the first number of each run',
    '      while memory has numbers',
    '        write the smallest one to the output',
    '        read the next number of its run',
  ],
  tall: true,
  run,
  draw: drawBars,
}
export default topic
