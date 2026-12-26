import type { Topic } from '../../engine/types.ts'
import { drawChain, type Cell, type Chain, type Link } from '../../engine/links.ts'
import { parseNumbers } from '../../engine/parse.ts'
import { plural, recorder } from '../../engine/record.ts'

export interface Pair { a: number[]; b: number[] }

function run(input: Pair) {
  const lists = [input.a, input.b]
  /** The first node that is still waiting in each list. */
  const front = [0, 0]
  /** The merged list: which list each node came from, and its place there. */
  const merged: [side: number, i: number][] = []
  let marks: Record<string, Cell['tone']> = {}
  let hot = ''
  let over = false
  const id = (side: number, i: number) => `${'ab'[side]}${i}`

  const rec = recorder(['Comparisons', 'Links set'], (): Chain => {
    const cells: Cell[] = []
    const links: Link[] = []
    lists.forEach((list, side) => {
      const end = `end${side}`
      const waiting = front[side] < list.length
      for (let i = front[side]; i < list.length; i++) {
        cells.push({ id: id(side, i), lane: side, slot: i, text: String(list[i]), tone: marks[id(side, i)] ?? 'idle', name: i === front[side] ? 'ab'[side] : undefined })
        links.push({ from: id(side, i), to: i + 1 < list.length ? id(side, i + 1) : end })
      }
      if (!over) cells.push({ id: end, lane: side, slot: list.length, text: 'null', none: true, tone: 'soft', name: waiting ? undefined : 'ab'[side] })
    })
    const tail = merged.length
    cells.push({ id: 'dummy', lane: 2, slot: 0, text: '', tone: 'dim', name: tail ? 'dummy' : 'dummy, tail' })
    merged.forEach(([side, i], k) => {
      const me = id(side, i)
      cells.push({ id: me, lane: 2, slot: k + 1, text: String(lists[side][i]), tone: marks[me] ?? (over ? 'done' : 'idle'), name: k === tail - 1 && !over ? 'tail' : undefined })
      links.push({ from: k ? id(...merged[k - 1]) : 'dummy', to: me, tone: me === hot ? 'move' : 'soft' })
    })
    if (over) {
      cells.push({ id: 'end', lane: 2, slot: tail + 1, text: 'null', none: true, tone: 'soft' })
      links.push({ from: id(...merged[tail - 1]), to: 'end' })
    }
    return { cells, links, room: [input.a.length + 1, input.b.length + 1, input.a.length + input.b.length + 2], parts: 1, titles: ['first list', 'second list', 'merged list'] }
  })

  rec.step(0, `Two lists, each already in order: ${plural(input.a.length, 'node')} and ${plural(input.b.length, 'node')}. We join them into one sorted list.`)
  rec.step(1, 'Start with an empty dummy node. It saves us from treating the first node as a special case.')
  while (front[0] < input.a.length && front[1] < input.b.length) {
    const [x, y] = [input.a[front[0]], input.b[front[1]]]
    const side = x <= y ? 0 : 1
    marks = { [id(0, front[0])]: 'look', [id(1, front[1])]: 'look' }
    rec.counts.Comparisons++
    rec.step(3, `Compare the two front nodes, ${x} and ${y}. ${x === y ? 'They are equal, so take the one from the first list.' : `${Math.min(x, y)} is smaller.`}`)
    const me = id(side, front[side])
    const last = merged.length ? String(lists[merged.at(-1)![0]][merged.at(-1)![1]]) : 'the dummy node'
    merged.push([side, front[side]])
    front[side]++
    hot = me
    marks = { [me]: 'move' }
    rec.counts['Links set']++
    rec.step(side ? 6 : 4, `Point ${last} at ${[x, y][side]}, and move ${'ab'[side]} on to ${front[side] < lists[side].length ? lists[side][front[side]] : 'null'}.`)
  }
  const side = front[0] < input.a.length ? 0 : 1
  const rest = lists[side].length - front[side]
  const last = lists[merged.at(-1)![0]][merged.at(-1)![1]]
  marks = {}
  hot = id(side, front[side])
  const joined = lists[side][front[side]]
  for (; front[side] < lists[side].length; front[side]++) {
    merged.push([side, front[side]])
    marks[id(side, front[side])] = 'move'
  }
  over = true
  rec.counts['Links set']++
  rec.step(8, `The ${side ? 'first' : 'second'} list is empty. Point ${last} at ${joined}, and ${rest === 1 ? 'the last node joins' : `all ${rest} nodes that are left join at once`}. One link is enough.`)
  marks = {}
  hot = ''
  rec.step(9, `The list after the dummy node is the answer. It took ${plural(rec.counts.Comparisons, 'comparison')} and set ${plural(rec.counts['Links set'], 'link')}, and no node was copied.`)
  return rec.frames
}

const samples = [['8, 25, 42, 91', '17, 34, 53, 60'], ['3, 5, 7', '1, 40, 50, 60, 70'], ['10, 20, 30', '10, 20, 30'], ['50, 60, 70', '5, 6, 7']]

const topic: Topic<Pair, Chain> = {
  slug: 'merging-two-sorted-lists',
  title: 'Merging two sorted lists',
  input: { kind: 'text', min: 1, max: 8, phoneMax: 6 },
  text: {
    fields: ['First list', 'Second list'],
    samples,
    read(texts, max) {
      const [a, b] = texts.map(t => parseNumbers(t, 1, max))
      if (typeof a === 'string') return a
      if (typeof b === 'string') return b
      // The method only works on sorted lists, so put them in order for the reader.
      return { a: a.sort((x, y) => x - y), b: b.sort((x, y) => x - y) }
    },
    show: ({ a, b }) => [a.join(', '), b.join(', ')],
  },
  start: { a: [8, 25, 42, 91], b: [17, 34, 53, 60] },
  tall: true,
  legend: [['look', 'Being compared'], ['move', 'Just joined'], ['done', 'Merged']],
  pseudo: [
    'mergeLists(a, b)',
    '  dummy = new Node, tail = dummy',
    '  while a != null and b != null',
    '    if a.key <= b.key',
    '      tail.next = a, a = a.next',
    '    else',
    '      tail.next = b, b = b.next',
    '    tail = tail.next',
    '  tail.next = a if a != null, else b',
    '  return dummy.next',
  ],
  run,
  draw: (s, box) => drawChain(s, { x: 0, y: 0, ...box }),
}
export default topic
