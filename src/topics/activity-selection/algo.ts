import type { Tone, Topic } from '../../engine/types.ts'
import { drawSpans, type Spans } from '../../engine/spans.ts'
import { names } from '../../engine/network.ts'
import { plural, recorder } from '../../engine/record.ts'
import { letter } from '../../engine/table.ts'

type Times = [start: number, end: number][]

function run(times: Times) {
  let order = times.map(([from, to], i) => ({ name: letter(i), from, to }))
  const tones: Record<string, Tone> = {}
  const end = Math.max(...times.map(t => t[1]))
  let now: number | undefined
  const { step, counts, frames } = recorder(['Chosen', 'Comparisons'], (): Spans => ({ spans: order.map(a => ({ ...a, tone: tones[a.name] ?? 'idle' })), end, now, says: now === undefined ? undefined : `free from ${now}` }))
  step(0, `${plural(times.length, 'group')} want the same hall. Each bar shows from when to when. Only one group fits in at a time. How many can we say yes to?`)
  order = [...order].sort((a, b) => a.to - b.to || a.from - b.from)
  step(1, `Sort them by the end, the earliest first. ${order[0].name} is over first, at ${order[0].to}.`)
  const chosen: string[] = []
  let free = -1
  for (const a of order) {
    if (free < 0) {
      tones[a.name] = 'done'
      free = a.to
      chosen.push(a.name)
      counts.Chosen++
      now = free
      step(2, `Take ${a.name}. Whoever ends first leaves the most time for the others. The hall is free again at ${free}.`)
      continue
    }
    counts.Comparisons++
    tones[a.name] = 'look'
    if (a.from >= free) {
      step(4, `${a.name} begins at ${a.from}. The hall is free from ${free}, so this works.`)
      tones[a.name] = 'done'
      free = a.to
      chosen.push(a.name)
      counts.Chosen++
      now = free
      step(5, `Take ${a.name}. Now the hall is free from ${free}.`)
    } else {
      step(4, `${a.name} begins at ${a.from}, but the hall is only free from ${free}. They would overlap, so say no.`)
      tones[a.name] = 'dim'
    }
  }
  now = undefined
  step(6, `${names(chosen)} ${chosen.length > 1 ? 'fit one after the other' : 'is the only one that fits'}. That makes ${chosen.length}, and no other choice allows more.`)
  return frames
}

const topic: Topic<Times, Spans> = {
  slug: 'activity-selection',
  title: 'Activity selection',
  input: { kind: 'text', min: 1, max: 10, phoneMax: 8 },
  text: {
    fields: ['Times: start end / next one'],
    samples: [['1 4 / 3 5 / 0 6 / 5 7 / 3 8 / 5 9 / 6 10 / 8 11'], ['9 11 / 10 12 / 11 13 / 12 14 / 13 15'], ['0 12 / 1 3 / 3 5 / 5 8 / 8 12'], ['2 5 / 4 7 / 6 9 / 1 10'], ['8 9 / 9 10 / 10 11 / 8 11']],
    read([text], max) {
      const parts = text.split('/').map(p => p.trim().split(/[\s,-]+/).filter(Boolean))
      if (parts.length > max) return `Enter up to ${max} activities, with a / between them. You have ${parts.length}.`
      const odd = parts.findIndex(p => p.length !== 2 || p.some(v => !/^\d{1,2}$/.test(v) || Number(v) > 24))
      if (odd >= 0) return `Activity ${letter(odd)} needs a start and an end from 0 to 24, such as 9 11.`
      const wrong = parts.findIndex(([a, b]) => Number(a) >= Number(b))
      return wrong >= 0 ? `Activity ${letter(wrong)} has to end after it starts.` : parts.map(([a, b]) => [Number(a), Number(b)])
    },
    show: times => [times.map(t => t.join(' ')).join(' / ')],
  },
  start: [[1, 4], [3, 5], [0, 6], [5, 7], [3, 8], [5, 9], [6, 10], [8, 11]],
  legend: [['look', 'Being checked'], ['done', 'Chosen'], ['dim', 'Overlaps']],
  pseudo: [
    'selectActivities(activities)',
    '  sort them by end, earliest first',
    '  take the first, free = its end',
    '  for each other activity',
    '    if its start >= free',
    '      take it, free = its end',
    '  return the chosen ones',
  ],
  tall: true,
  run,
  draw: drawSpans,
}
export default topic
