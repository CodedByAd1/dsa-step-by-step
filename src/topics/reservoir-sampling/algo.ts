import type { Topic } from '../../engine/types.ts'
import { drawRow, type Item, type Slots } from '../../engine/cells.ts'
import { parseNumbers } from '../../engine/parse.ts'
import { fromSeed, numbers, pickInt, readSeed, SEED } from '../../engine/random.ts'
import { nth, plural, recorder } from '../../engine/record.ts'

export interface Stream { list: number[]; k: number; seed: number }
interface State { stream: Slots; kept: Slots }

function run({ list, k, seed }: Stream) {
  const rnd = fromSeed(seed)
  const n = list.length
  const kept: (Item | null)[] = Array(k).fill(null)
  let now = -1
  let spot = -1
  let fresh = false
  let over = false
  const { step, counts, frames } = recorder(['Seen', 'Random numbers'], (): State => ({
    stream: {
      title: 'stream: each number comes by only once', marks: now < 0 || over ? [] : [['i', now]],
      items: list.map((v, i) => ({ id: `s${i}`, text: String(v), tone: i === now && !over ? 'look' : i < now || over ? 'dim' : 'idle' })),
    },
    kept: { title: `reservoir with ${plural(k, 'place')}`, marks: spot >= 0 ? [['j', spot]] : [], items: kept.map((c, i) => c && { ...c, tone: over ? 'done' : fresh && i === spot ? 'move' : 'focus' }) },
  }))
  step(0, `Numbers come by one after the other, and nobody says how many there will be. Keep ${k} of them, so that each number has the same chance. There is only room for ${k}.`)
  list.forEach((v, i) => {
    now = i
    fresh = true
    counts.Seen++
    if (i < k) {
      spot = i
      kept[i] = { id: `k${i}`, text: String(v) }
      step(2, `The ${nth(i + 1)} number is ${v}. The reservoir still has room, so keep it.`)
      return
    }
    const j = pickInt(0, i, rnd)
    counts['Random numbers']++
    const chance = `${k} in ${i + 1}`
    if (j < k) {
      const old = kept[j]!.text
      spot = j
      kept[j] = { id: `k${i}`, text: String(v) }
      step(5, `The ${nth(i + 1)} number is ${v}. Draw a random number from 0 to ${i}: ${j}. That is a place in the reservoir, so ${v} replaces ${old}. The chance for this was ${chance}.`)
    } else {
      spot = -1
      step(4, `The ${nth(i + 1)} number is ${v}. Draw a random number from 0 to ${i}: ${j}. The reservoir has no such place, so let ${v} go. It had a chance of ${chance}.`)
    }
  })
  over = true
  spot = -1
  step(6, n > k
    ? `The stream ends after ${n} numbers. The sample is ${kept.map(c => c!.text).join(', ')}. Each of the ${n} numbers had the same chance to be in it: ${k} in ${n}.`
    : `The stream ends after ${plural(n, 'number')}. All of them fit into the reservoir, so no luck was needed.`)
  return frames
}

const topic: Topic<Stream, State> = {
  slug: 'reservoir-sampling',
  title: 'Reservoir sampling',
  input: { kind: 'text', min: 2, max: 18, phoneMax: 11 },
  text: {
    fields: ['Stream of numbers', 'Keep', 'Seed'],
    samples: [['12 45 7 88 23 56 31 94 60 18', '3', '6'], ['5 10 15 20 25 30 35 40', '1', '4'], ['1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18', '4', '3'], ['42 17 68', '5', '1']],
    read([text, room, luck], max) {
      const list = parseNumbers(text, 2, max)
      if (typeof list === 'string') return list
      if (!/^\s*[1-6]\s*$/.test(room)) return 'Keep 1 to 6 numbers.'
      return readSeed(luck) ? { list, k: Number(room), seed: readSeed(luck) } : SEED
    },
    show: ({ list, k, seed }) => [list.join(' '), String(k), String(seed)],
    make: n => ({ list: numbers(n, 'random'), k: pickInt(1, Math.min(4, n - 1)), seed: pickInt(1, 999) }),
    size: ({ list }) => list.length,
  },
  start: { list: [12, 45, 7, 88, 23, 56, 31, 94, 60, 18], k: 3, seed: 6 },
  legend: [['look', 'Comes by now'], ['move', 'Just kept'], ['focus', 'In the reservoir'], ['done', 'Sample']],
  pseudo: [
    'sample(stream, k)',
    '  for i = 0, 1, 2, ... while numbers come',
    '    if i < k, keep it in place i',
    '    else',
    '      j = random number from 0 to i',
    '      if j < k, it replaces place j',
    '  return the k places',
  ],
  run,
  draw: (s, box) => [
    ...drawRow(s.stream, { x: 0, y: 4, w: box.w, h: box.h * 0.48 }, 's'),
    ...drawRow(s.kept, { x: 0, y: box.h * 0.52, w: box.w, h: box.h * 0.48 - 4 }, 'k'),
  ],
}
export default topic
