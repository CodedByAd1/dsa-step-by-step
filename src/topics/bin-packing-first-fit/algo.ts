import type { Box, Shape, Tone, Topic } from '../../engine/types.ts'
import { names } from '../../engine/network.ts'
import { pickInt } from '../../engine/random.ts'
import { clamp, nth, plural, recorder } from '../../engine/record.ts'

export interface Load { sizes: number[]; room: number }
interface State { sizes: number[]; room: number; bins: number[][]; now: number; at: number; full: number[]; most: number; over: boolean }

/** Packs into the first bin with enough room. Returns the things in each bin. */
export function firstFit(sizes: number[], room: number) {
  const bins: number[][] = []
  sizes.forEach((v, i) => {
    const bin = bins.find(b => b.reduce((sum, k) => sum + sizes[k], v) <= room)
    if (bin) bin.push(i)
    else bins.push([i])
  })
  return bins
}
/** The fewest bins, by trying all useful ways. */
function fewest(sizes: number[], room: number) {
  const list = sizes.slice().sort((a, b) => b - a)
  let best = firstFit(list, room).length
  const least = Math.ceil(list.reduce((a, b) => a + b, 0) / room)
  const pack = (i: number, left: number[]) => {
    if (left.length >= best) return
    if (i === list.length) { best = left.length; return }
    left.forEach((v, k) => { if (v >= list[i] && left.indexOf(v) === k && best > least) pack(i + 1, left.with(k, v - list[i])) })
    pack(i + 1, [...left, room - list[i]])
  }
  pack(0, [])
  return best
}

function run({ sizes, room }: Load) {
  const bins: number[][] = []
  const most = firstFit(sizes, room).length
  let now = -1
  let at = -1
  let full: number[] = []
  let over = false
  const { step, counts, frames } = recorder(['Bins used', 'Bins looked at'], (): State => ({ sizes, room, bins: bins.map(b => b.slice()), now, at, full, most, over }))
  const free = (b: number[]) => room - b.reduce((sum, k) => sum + sizes[k], 0)
  step(1, `Pack ${plural(sizes.length, 'thing')} into bins. Each bin has room for ${room}. We want as few bins as possible. First fit takes the things in the order in which they come.`)
  sizes.forEach((v, i) => {
    now = i
    const k = bins.findIndex(b => free(b) >= v)
    full = Array.from({ length: k < 0 ? bins.length : k }, (_, b) => b)
    counts['Bins looked at'] += full.length + (k < 0 ? 0 : 1)
    const why = full.length ? `${full.length === 1 ? 'Bin 1 has' : `Bins ${names(full.map(b => String(b + 1)))} have`} too little room. ` : ''
    if (k < 0) {
      bins.push([i])
      counts['Bins used']++
      at = bins.length - 1
      step(5, `The ${nth(i + 1)} thing has size ${v}. ${why}${full.length ? `So open bin ${bins.length}, and put it in there.` : 'Open the first bin, and put it in there.'}`)
    } else {
      bins[k].push(i)
      at = k
      step(4, `The ${nth(i + 1)} thing has size ${v}. ${why}Bin ${k + 1} is the first with enough room, so put it in there. Now ${free(bins[k])} ${free(bins[k]) === 1 ? 'is' : 'are'} free.`)
    }
  })
  now = at = -1
  full = []
  over = true
  const sum = sizes.reduce((a, b) => a + b, 0)
  const least = Math.ceil(sum / room)
  step(6, `First fit used ${plural(bins.length, 'bin')}. All sizes together are ${sum}, so at least ${plural(least, 'bin')} of size ${room} ${least === 1 ? 'is' : 'are'} needed. First fit never uses more than 1.7 times the fewest.`)
  const best = fewest(sizes, room)
  if (best === bins.length) step(6, `We tried all other ways, too: ${plural(best, 'bin')} ${best === 1 ? 'is' : 'are'} really needed. So this packing is as good as possible.`)
  else {
    const sorted = firstFit(sizes.slice().sort((a, b) => b - a), room).length
    step(6, `But ${plural(best, 'bin')} would be enough. ${sorted < bins.length ? `Small things came first and took good places. With the largest things first, first fit uses ${sorted}.` : 'Here, even taking the largest things first does not help.'}`)
  }
  return frames
}

function draw(s: State, box: Box): Shape[] {
  const out: Shape[] = []
  const high = 26
  const chip = Math.min(40, (box.w - 12) / s.sizes.length)
  const top = high + 12
  const foot = 18
  const tall = box.h - top - foot - 4
  const pitch = Math.min(92, (box.w - 12) / s.most)
  const left = (box.w - pitch * s.most) / 2
  const unit = tall / s.room
  const w = pitch - 8
  for (let b = 0; b < s.most; b++) {
    const x = left + (b + 0.5) * pitch
    const used = s.bins[b]?.reduce((sum, k) => sum + s.sizes[k], 0)
    out.push({ id: `b:${b}`, kind: 'box', x, y: top + tall / 2, w: w + 4, h: tall + 4, r: 5, tone: b === s.at ? 'look' : s.full.includes(b) ? 'red' : used === undefined ? 'line' : 'soft', hollow: true, width: used === undefined ? 1 : 2.5, dash: used === undefined })
    const text = used === undefined ? '' : pitch > 74 ? `bin ${b + 1}: ${s.room - used} free` : pitch > 46 ? `${s.room - used} free` : String(s.room - used)
    if (text) out.push({ id: `t:${b}`, kind: 'text', x, y: box.h - 9, tone: 'soft', text, size: clamp(w / (text.length * 0.5), 9, 12.5) })
  }
  const place = new Map<number, { x: number; y: number; w: number; h: number }>()
  s.bins.forEach((bin, b) => {
    let base = top + tall
    for (const k of bin) {
      const h = s.sizes[k] * unit
      place.set(k, { x: left + (b + 0.5) * pitch, y: base - h / 2, w, h: Math.max(3, h - 2) })
      base -= h
    }
  })
  const start = (box.w - chip * s.sizes.length) / 2
  s.sizes.forEach((v, k) => {
    const at = place.get(k) ?? { x: start + (k + 0.5) * chip, y: 4 + high / 2, w: chip - 4, h: high }
    const tone: Tone = k === s.now ? 'look' : s.over ? 'done' : place.has(k) ? 'focus' : 'idle'
    out.push({ id: `v:${k}`, kind: 'box', ...at, r: Math.min(4, at.h / 3), tone, text: at.h > 7 ? String(v) : undefined, size: clamp(at.h * 0.75, 7, 15) })
  })
  return out
}

const topic: Topic<Load, State> = {
  slug: 'bin-packing-first-fit',
  title: 'Bin packing, first fit',
  input: { kind: 'text', min: 2, max: 14, phoneMax: 10 },
  text: {
    fields: ['Sizes of the things', 'Size of a bin'],
    samples: [
      ['4 8 1 4 2 1', '10'], ['3 3 3 7 7 7', '10'], ['2 5 4 7 1 3 8', '10'],
      ['6 6 6 6 6 6', '10'], ['9 8 2 2 5 4', '15'], ['1 1 1 3 3 3 6 6 6', '10'],
    ],
    read([text, size], max) {
      const room = /^\s*\d{1,2}\s*$/.test(size) ? Number(size) : 0
      if (room < 2 || room > 20) return 'Choose a size from 2 to 20 for the bins.'
      const list = text.split(/[\s,]+/).filter(Boolean)
      const bad = list.find(v => !/^\d{1,2}$/.test(v) || Number(v) < 1)
      if (bad !== undefined) return `“${bad.slice(0, 12)}” will not work. Use whole numbers from 1 to ${room}.`
      if (list.length < 2 || list.length > max) return `Enter 2 to ${max} things. You have ${list.length}.`
      const large = list.find(v => Number(v) > room)
      return large ? `A thing of size ${large} does not fit into a bin of size ${room}.` : { sizes: list.map(Number), room }
    },
    show: ({ sizes, room }) => [sizes.join(' '), String(room)],
    make: n => ({ sizes: Array.from({ length: n }, () => pickInt(1, 8)), room: 10 }),
    size: ({ sizes }) => sizes.length,
  },
  start: { sizes: [3, 3, 3, 7, 7, 7], room: 10 },
  legend: [['look', 'Being packed'], ['red', 'Too full'], ['focus', 'Packed'], ['done', 'Ready']],
  pseudo: [
    'firstFit(things)',
    '  start without any bin',
    '  for each thing, in the given order',
    '    look at the bins from the first on',
    '    if it fits, put it in and stop looking',
    '    if it fits nowhere, open a new bin',
    '  return the bins',
  ],
  tall: true,
  run,
  draw,
}
export default topic
