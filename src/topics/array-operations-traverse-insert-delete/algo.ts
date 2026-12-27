import type { Topic } from '../../engine/types.ts'
import { drawRow, type Item, SIZE, type Slots } from '../../engine/cells.ts'
import { parseNumbers } from '../../engine/parse.ts'
import { plural, recorder } from '../../engine/record.ts'

const WHAT = ['Insert', 'Delete', 'Traverse'] as const
export interface Job { list: number[]; what: typeof WHAT[number]; place: number; value: number }

function run({ list, what, place, value }: Job) {
  const a: (Item | null)[] = Array.from({ length: SIZE }, (_, i) => (i < list.length ? { id: String(i), text: String(list[i]) } : null))
  let n = list.length
  let marks: Slots['marks'] = []
  let hand: Slots['hand'] = null
  let lit: Record<string, Item['tone']> = {}
  const tint = (i: Item) => ({ ...i, tone: lit[i.id] })
  const { step, counts, frames } = recorder([what === 'Traverse' ? 'Values read' : 'Values moved'], (): Slots => ({
    items: a.map(i => i && tint(i)), marks: [...marks], hand: hand && { ...hand, item: tint(hand.item) },
  }))
  if (what === 'Traverse') {
    let sum = 0
    step(0, `Visit every value once, from place 0 to place ${n - 1}. Here we add them all up.`)
    for (let i = 0; i < n; i++) {
      marks = [['i', i]]
      lit = { [a[i]!.id]: 'look' }
      sum += list[i]
      counts['Values read']++
      step(2, `Place ${i} holds ${list[i]}. The sum is now ${sum}.`)
    }
    marks = []
    lit = {}
    step(3, `The end is reached after ${plural(n, 'value')}. The sum is ${sum}.`)
    return frames
  }
  if (what === 'Insert') {
    const item: Item = { id: 'new', text: String(value) }
    lit = { new: 'move' }
    hand = { item, place }
    step(0, `Put ${value} into place ${place}. The values from there on have to make room.`)
    if (n === SIZE) {
      step(1, `All ${SIZE} places are taken, so there is no room. This is called overflow.`)
      return frames
    }
    for (let i = n - 1; i >= place; i--) {
      a[i + 1] = a[i]
      a[i] = null
      marks = [['i', i]]
      lit = { new: 'move', [a[i + 1]!.id]: 'look' }
      counts['Values moved']++
      step(3, `${i === n - 1 ? 'Start at the end, so that nothing is overwritten. ' : ''}Move ${a[i + 1]!.text} from place ${i} to place ${i + 1}.`)
    }
    a[place] = item
    n++
    hand = null
    marks = []
    lit = { new: 'done' }
    step(4, `Place ${place} is free. Write ${value} there. The array now holds ${plural(n, 'value')}, and ${plural(counts['Values moved'], 'value')} had to move.`)
    return frames
  }
  const gone = a[place]!
  lit = { [gone.id]: 'look' }
  marks = [['place', place]]
  step(0, `Delete the value in place ${place}. That is ${gone.text}.`)
  a[place] = null
  hand = { item: gone, place }
  lit = { [gone.id]: 'move' }
  step(1, `Take out ${gone.text}. An array may not have a hole, so the values after it move up.`)
  for (let i = place; i < n - 1; i++) {
    a[i] = a[i + 1]
    a[i + 1] = null
    hand = null
    marks = [['i', i]]
    lit = { [a[i]!.id]: 'look' }
    counts['Values moved']++
    step(3, `Move ${a[i]!.text} from place ${i + 1} to place ${i}.`)
  }
  n--
  hand = null
  marks = []
  lit = {}
  step(4, `${gone.text} is gone. The array now holds ${plural(n, 'value')}, and ${plural(counts['Values moved'], 'value')} had to move.`)
  return frames
}

const topic: Topic<Job, Slots> = {
  slug: 'array-operations-traverse-insert-delete',
  title: 'Array operations',
  input: { kind: 'text', min: 1, max: SIZE, phoneMax: SIZE },
  text: {
    fields: ['Your array', ['What to do', [...WHAT]], 'Place', 'New value'],
    samples: [['42 17 68 25 91', 'Delete', '1', '50'], ['42 17 68 25 91', 'Traverse', '0', '50'], ['8 12 34 60 71 90', 'Insert', '6', '95'], ['8 12 34 60 71 90', 'Insert', '0', '3'], ['5 4 3 2 1', 'Delete', '4', '9'], ['1 2 3 4 5 6 7 8', 'Insert', '2', '9']],
    read([text, what, where, fresh], max) {
      const list = parseNumbers(text, 1, max)
      if (typeof list === 'string') return list
      const top = what === 'Insert' ? Math.min(list.length, SIZE - 1) : list.length - 1
      const place = /^\s*\d\s*$/.test(where) ? Number(where) : -1
      if (what !== 'Traverse' && (place < 0 || place > top)) return `Choose a place from 0 to ${top}. The first value stands in place 0.`
      const value = /^\s*\d{1,2}\s*$/.test(fresh) ? Number(fresh) : 0
      if (what === 'Insert' && !value) return 'Use a whole number from 1 to 99 as the new value.'
      return { list, what: what as Job['what'], place: Math.max(0, place), value }
    },
    show: ({ list, what, place, value }) => [list.join(' '), what, String(place), String(value)],
  },
  start: { list: [42, 17, 68, 25, 91], what: 'Insert', place: 2, value: 50 },
  legend: [['move', 'New, or taken out'], ['look', 'Being read or moved'], ['done', 'In its place']],
  pseudo: ({ what }) => what === 'Traverse' ? [
    'traverse(a, n)',
    '  for i = 0 to n - 1',
    '    visit a[i]',
    '  stop at the end',
  ] : what === 'Insert' ? [
    'insert(a, n, place, value)',
    '  if n = size, stop: overflow',
    '  for i = n - 1 down to place',
    '    a[i + 1] = a[i]',
    '  a[place] = value, n = n + 1',
  ] : [
    'delete(a, n, place)',
    '  value = a[place]',
    '  for i = place to n - 2',
    '    a[i] = a[i + 1]',
    '  n = n - 1, return value',
  ],
  run,
  draw: (s, box) => drawRow(s, { x: 0, y: 0, ...box }),
}
export default topic
