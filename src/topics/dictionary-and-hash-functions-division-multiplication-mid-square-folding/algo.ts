import type { Box, Shape, Tone, Topic } from '../../engine/types.ts'
import { chip } from '../../engine/hashing.ts'
import { recorder } from '../../engine/record.ts'

const METHODS = ['division', 'multiplication', 'mid-square', 'folding']
const A = 0.6180339887
interface Job { key: number; method: string; m: number }
/** One line of the calculation. */
interface Row { title: string; parts: { text: string; tone: Tone }[] }
interface Sheet { rows: Row[] }

/** Digits needed to write the largest place. */
const width = (m: number) => String(m - 1).length

export function hash({ key, method, m }: Job): number {
  const r = width(m)
  if (method === 'division') return key % m
  if (method === 'multiplication') return Math.floor(((key * A) % 1) * m)
  if (method === 'mid-square') return middle(key, r).digits % m
  return pieces(key, r).reduce((a, b) => a + Number(b), 0) % m
}
function middle(key: number, r: number) {
  const text = String(key * key)
  const from = Math.max(0, Math.floor((text.length - r) / 2))
  return { text, from, digits: Number(text.slice(from, from + r)) }
}
const pieces = (key: number, r: number) => String(key).match(new RegExp(`\\d{1,${r}}`, 'g'))!

function run(job: Job) {
  const { key, method, m } = job
  const r = width(m)
  const place = hash(job)
  const rows: Row[] = [{ title: 'key', parts: [...String(key)].map(text => ({ text, tone: 'idle' })) }]
  const rec = recorder([], (): Sheet => ({ rows: rows.map(w => ({ ...w, parts: w.parts.map(p => ({ ...p })) })) }))
  const add = (title: string, ...parts: [string, Tone][]) => rows.push({ title, parts: parts.map(([text, tone]) => ({ text, tone })) })
  const digits = r === 1 ? 'digit' : `${r} digits`

  rec.step(0, `A dictionary stores things under a key. The table has ${m} places, from 0 to ${m - 1}, and a hash function turns ${key} into one of them.`)
  if (method === 'division') {
    add(`${key} / ${m}`, [`${Math.floor(key / m)}`, 'dim'], [`rest ${place}`, 'look'])
    rec.step(1, `Divide ${key} by ${m}. It goes in ${Math.floor(key / m)} times, and ${place} is left over. The rest is always from 0 to ${m - 1}.`)
  } else if (method === 'multiplication') {
    const x = key * A
    const part = (x % 1).toFixed(4)
    add(`${key} × 0.6180339887`, [`${Math.floor(x)}`, 'idle'], [part.slice(1), 'idle'])
    rec.step(1, `Multiply ${key} by 0.6180339887. This number is known to spread keys well.`)
    rows.at(-1)!.parts = [{ text: `${Math.floor(x)}`, tone: 'dim' }, { text: part.slice(1), tone: 'look' }]
    rec.step(2, `Throw the whole part ${Math.floor(x)} away and keep only what is after the point: 0${part.slice(1)}.`)
    const y = (x % 1) * m
    add(`0${part.slice(1)} × ${m}`, [`${place}`, 'look'], [(y % 1).toFixed(2).slice(1), 'dim'])
    rec.step(3, `Multiply that by the ${m} places and round down. The result is ${place}.`)
  } else if (method === 'mid-square') {
    const { text, from, digits: cut } = middle(key, r)
    add(`${key} × ${key}`, ...[...text].map((d): [string, Tone] => [d, 'idle']))
    rec.step(1, `Multiply the key by itself: ${key} × ${key} = ${text}.`)
    rows.at(-1)!.parts.forEach((p, i) => { p.tone = i >= from && i < from + r ? 'look' : 'dim' })
    rec.step(2, `Take the ${digits} in the middle: ${text.slice(from, from + r)}. Every digit of the key has an influence on them.`)
    add(`${cut} mod ${m}`, [`${place}`, 'look'])
    rec.step(3, `The place must be from 0 to ${m - 1}, so take the rest after dividing by ${m}: ${cut} mod ${m} = ${place}.`)
  } else {
    const parts = pieces(key, r)
    add(`parts of up to ${digits}`, ...parts.map((p): [string, Tone] => [p, 'look']))
    rec.step(1, `The largest place, ${m - 1}, has ${digits === 'digit' ? '1 digit' : digits}. So cut the key into parts that long: ${parts.join(', ')}.`)
    const sum = parts.reduce((a, b) => a + Number(b), 0)
    add(parts.map(Number).join(' + '), [`${sum}`, 'look'])
    rec.step(2, `Add the parts: ${parts.map(Number).join(' + ')} = ${sum}. So every part of the key has an influence.`)
    add(`${sum} mod ${m}`, [`${place}`, 'look'])
    rec.step(3, `The place must be from 0 to ${m - 1}, so take the rest after dividing by ${m}: ${sum} mod ${m} = ${place}.`)
  }
  const end = method === 'division' ? 1 : 3
  for (const p of rows.at(-1)!.parts) if (p.tone === 'look') p.tone = 'done'
  rec.step(end, `So ${key} goes to place ${place}. A search for ${key} does the same calculation and looks there at once, without going through the other keys.`)
  const next = [1, 2, 3].map(d => key + d)
  add('the next keys and their places', ...next.map((k): [string, Tone] => [`${k}: ${hash({ key: k, method, m })}`, 'idle']))
  const near = next.every((k, i) => hash({ key: k, method, m }) === (place + i + 1) % m)
  rec.step(end, `Try the keys after ${key} too. ${near ? 'With this method, keys that follow each other also get places that follow each other.' : 'Keys that follow each other land in different parts of the table.'}`)
  return rec.frames
}

function draw(s: Sheet, box: Box): Shape[] {
  // Four rows of calculation at most, and one for the next keys.
  const row = Math.min(62, box.h / Math.max(4, s.rows.length))
  const h = Math.min(34, row - 17)
  const top = (box.h - row * Math.max(4, s.rows.length)) / 2
  return s.rows.flatMap((w, i): Shape[] => {
    const y = top + i * row
    const size = Math.min(34, (box.w - 20) / Math.max(1, w.parts.reduce((n, p) => n + Math.max(1, p.text.length * 0.62 + 0.4), 0)))
    const widths = w.parts.map(p => size * Math.max(1, p.text.length * 0.62 + 0.4))
    let x = (box.w - widths.reduce((a, b) => a + b, 0)) / 2
    return [
      { id: `t:${i}`, kind: 'text', x: box.w / 2, y: y + 8, tone: 'soft', text: w.title, size: 13 },
      ...w.parts.map((p, k): Shape => {
        x += widths[k]
        return chip({ id: `${i}:${k}`, text: p.text, tone: p.tone }, x - widths[k] / 2, y + 16 + h / 2, widths[k] - 4, h)
      }),
    ]
  })
}

const codes: Record<string, string[]> = {
  division: ['hash(key)', '  return key mod m'],
  multiplication: ['hash(key)', '  x = key * 0.6180339887', '  f = x without its whole part', '  return f * m, rounded down'],
  'mid-square': ['hash(key)', '  s = key * key', '  t = the middle digits of s', '  return t mod m'],
  folding: ['hash(key)', '  cut key into parts as long as m - 1', '  s = the sum of the parts', '  return s mod m'],
}

const topic: Topic<Job, Sheet> = {
  slug: 'dictionary-and-hash-functions-division-multiplication-mid-square-folding',
  title: 'Dictionary and hash functions',
  input: { kind: 'text', min: 1, max: 6, phoneMax: 6 },
  text: {
    fields: ['Key', ['Method', METHODS], 'Places in the table'],
    samples: [['52418', 'multiplication', '100'], ['52418', 'mid-square', '100'], ['524187', 'folding', '100'], ['3000', 'division', '100'], ['3000', 'division', '97'], ['52418', 'division', '97']],
    read([key, method, m], max) {
      if (!/^\s*\d+\s*$/.test(key) || Number(key) < 1 || String(Number(key)).length > max) return `Use a whole number with 1 to ${max} digits as the key.`
      if (!/^\s*\d+\s*$/.test(m) || Number(m) < 2 || Number(m) > 1000) return 'A table can have 2 to 1000 places.'
      return { key: Number(key), method, m: Number(m) }
    },
    show: ({ key, method, m }) => [String(key), method, String(m)],
  },
  start: { key: 52418, method: 'division', m: 97 },
  legend: [['look', 'Being used'], ['dim', 'Thrown away'], ['done', 'Place in the table']],
  pseudo: ({ method }) => codes[method],
  tall: true,
  run,
  draw,
}
export default topic
