import { areaOf, holds, isOutline, meeting, onSeg, type Seg, touch, TOP } from '../../engine/geometry.ts'
import { names } from '../../engine/network.ts'
import { drawPlane, type P, type Plane, readPoints, writePoints } from '../../engine/plane.ts'
import { pickInt } from '../../engine/random.ts'
import { plural, recorder } from '../../engine/record.ts'
import { letter } from '../../engine/table.ts'
import type { Tone, Topic } from '../../engine/types.ts'

/** Two maps with one shape each: a field, and the area that a river floods. */
interface Maps { field: P[]; flood: P[] }
interface Region { corners: number[]; tone: Tone; size: number; hole: boolean }
const KINDS: [Tone, string][] = [['focus', 'only field'], ['move', 'only flood'], ['done', 'flooded field']]

const sides = (c: P[]) => c.map((p, i): Seg => [p, c[(i + 1) % c.length]])
/** A corner of one shape on a side of the other. */
const leans = ({ field, flood }: Maps) => sides(field).some(s => flood.some(p => onSeg(s, p))) || sides(flood).some(s => field.some(p => onSeg(s, p)))

function run({ field, flood }: Maps) {
  const all: P[] = [...field, ...flood]
  const name = (i: number) => (i < field.length + flood.length ? letter(i) : String(i - field.length - flood.length + 1))
  const edges = [...field.map((_, i) => ({ a: i, b: (i + 1) % field.length, tone: 'focus' as Tone })), ...flood.map((_, i) => ({ a: field.length + i, b: field.length + ((i + 1) % flood.length), tone: 'move' as Tone }))]
  const on = edges.map(() => [] as number[])
  let pieces: { a: number; b: number; tone: Tone }[] = edges
  const regions: Region[] = []
  const tones = new Map<number, Tone>()
  let walk: number[] | null = null
  const sum = (tone: Tone) => Math.round(regions.filter(r => r.tone === tone).reduce((n, r) => n + r.size, 0))
  const { step, counts, frames } = recorder(['Pairs checked', 'Crossings', 'Regions'], (): Plane => ({
    top: TOP,
    spots: all.map((p, i) => ({ p, name: name(i), tone: tones.get(i) ?? (i < field.length ? 'focus' : i < field.length + flood.length ? 'move' : 'done') })),
    fields: regions.length || walk
      ? [...regions].sort((a, b) => b.size - a.size).map(r => ({ id: r.corners.join(), corners: r.corners.map(i => all[i]), tone: r.tone, alpha: 0.35 }))
      : [{ id: 'field', corners: field, tone: 'focus', alpha: 0.18 }, { id: 'flood', corners: flood, tone: 'move', alpha: 0.18 }],
    cuts: [
      ...pieces.map(({ a, b, tone }) => ({ id: `${a}-${b}`, from: all[a], to: all[b], tone, width: 3 })),
      ...(walk ? walk.map((i, k) => ({ id: `walk${k}`, from: all[i], to: all[walk![(k + 1) % walk!.length]], tone: 'look' as const, width: 5, arrow: true })) : []),
    ],
    rows: [{ name: 'area so far', room: 3, chars: 19, items: KINDS.filter(([tone]) => regions.some(r => r.tone === tone)).map(([tone, text]) => ({ id: tone, text: `${text}: ${sum(tone)}`, tone })) }],
  }))
  step(0, 'One map shows a field, in blue. Another one shows where the river floods, in pink. Lay them on top of each other. Which part of the field is flooded?')
  for (let i = 0; i < field.length; i++) {
    const met: string[] = []
    for (let j = field.length; j < edges.length; j++) {
      counts['Pairs checked']++
      const [s, t]: Seg[] = [[all[edges[i].a], all[edges[i].b]], [all[edges[j].a], all[edges[j].b]]]
      if (!touch(s, t)) continue
      all.push(meeting(s, t))
      on[i].push(all.length - 1)
      on[j].push(all.length - 1)
      counts.Crossings++
      met.push(`${name(edges[j].a)}–${name(edges[j].b)} at ${name(all.length - 1)}`)
    }
    if (met.length) step(1, `Side ${name(edges[i].a)}–${name(edges[i].b)} of the field crosses ${names(met)}.`)
  }
  const crossed = counts.Crossings > 0
  if (!crossed) step(1, `None of the ${plural(counts['Pairs checked'], 'pair')} of sides crosses.`)
  pieces = edges.flatMap(({ a, b, tone }, i) => {
    const far = (k: number) => Math.hypot(all[k][0] - all[a][0], all[k][1] - all[a][1])
    const stops = [a, ...on[i].sort((p, q) => far(p) - far(q)), b]
    return stops.slice(1).map((p, k) => ({ a: stops[k], b: p, tone }))
  })
  step(2, crossed ? `Cut the sides at these points. So ${edges.length} sides become ${pieces.length} pieces, and all of them meet only at their ends.` : 'So no side has to be cut.')
  // Every piece can be walked in both directions. The region is always on the left.
  const near = all.map(() => [] as number[])
  for (const { a, b } of pieces) { near[a].push(b); near[b].push(a) }
  const angle = (i: number, j: number) => Math.atan2(all[j][1] - all[i][1], all[j][0] - all[i][0])
  near.forEach((list, i) => list.sort((p, q) => angle(i, p) - angle(i, q)))
  const used = new Set<string>()
  for (const [u, v] of pieces.flatMap(({ a, b }) => [[a, b], [b, a]])) {
    if (used.has(`${u},${v}`)) continue
    const corners: number[] = []
    for (let [a, b] = [u, v]; !used.has(`${a},${b}`);) {
      used.add(`${a},${b}`)
      corners.push(a)
      const list = near[b]
      ;[a, b] = [b, list[(list.indexOf(a) + list.length - 1) % list.length]]
    }
    const size = areaOf(corners.map(i => all[i]))
    if (size <= 0) continue // this walk went around the outside
    const [p, q] = [all[corners[0]], all[corners[1]]]
    const long = Math.hypot(q[0] - p[0], q[1] - p[1]) * 1e4
    const inner: P = [(p[0] + q[0]) / 2 - (q[1] - p[1]) / long, (p[1] + q[1]) / 2 + (q[0] - p[0]) / long]
    const [one, two] = [holds(field, inner), holds(flood, inner)]
    if (!one && !two) {
      walk = corners
      step(4, `Walk around ${corners.map(name).join(', ')}. This is a gap between the two shapes. It belongs to neither of them.`)
      walk = null
      continue
    }
    // If the shapes do not cross, one of them may be a hole in the other.
    const inHole = crossed ? null : [field, flood].find(c => Math.abs(areaOf(c)) < size - 1e-9 && holds(corners.map(i => all[i]), c[0]))
    const region: Region = { corners, tone: one && two ? 'done' : one ? 'focus' : 'move', size: size - (inHole ? Math.abs(areaOf(inHole)) : 0), hole: !!inHole }
    walk = corners
    counts.Regions++
    regions.push(region)
    step(one && two ? 6 : 5, `Walk from ${name(corners[0])}, and take the sharpest left turn at every point: ${corners.map(name).join(', ')}. ${one && two ? 'This region is in both maps: flooded field.' : `This region is only in the ${one ? 'field' : 'flood'}.`}${inHole ? ' The other shape is a hole in it.' : ''}`)
    walk = null
  }
  step(7, `Done. ${sum('done') ? `${sum('done')} of the ${Math.round(Math.abs(areaOf(field)))} units of the field are flooded.` : 'No part of the field is flooded.'} The new map has ${plural(regions.length, 'region')}, and each one knows what it was on both old maps.`)
  return frames
}

/** A shape around a middle point. Corners in the order of their angle never make crossing sides. */
const blob = (n: number, x: number): P[] => Array.from({ length: n }, (_, i): P => {
  const [a, r] = [((i + pickInt(-20, 20) / 100) / n) * 2 * Math.PI, pickInt(13, 27)]
  return [Math.round(x + r * 1.2 * Math.cos(a)), Math.round(30 + r * Math.sin(a))]
})

const topic: Topic<Maps, Plane> = {
  slug: 'map-overlay',
  title: 'Map overlay',
  input: { kind: 'text', min: 3, max: 10, phoneMax: 7 },
  text: {
    fields: ['Corners of the field: x y / next', 'Corners of the flood: x y / next'],
    samples: [
      ['10 12 / 60 8 / 66 34 / 44 52 / 14 46', '30 26 / 90 16 / 92 48 / 54 56 / 50 36'],
      ['10 10 / 60 10 / 60 45 / 10 45', '40 25 / 90 25 / 90 55 / 40 55'], ['10 8 / 90 8 / 90 54 / 10 54', '35 20 / 65 22 / 50 42'],
      ['8 10 / 40 12 / 24 48', '60 10 / 92 14 / 76 50'], ['10 20 / 90 20 / 90 40 / 10 40', '20 8 / 35 8 / 35 45 / 60 45 / 60 8 / 75 8 / 75 55 / 20 55'],
    ],
    read([one, two], max) {
      const [field, flood] = [one, two].map(t => readPoints(t, 3, max, letter, TOP))
      if (typeof field === 'string') return `Field: ${field}`
      if (typeof flood === 'string') return `Flood: ${flood}`
      for (const [c, what] of [[field, 'field'], [flood, 'flood']] as const) if (!isOutline(c)) return `The sides of the ${what} cross or touch each other. Write its corners in the order in which you walk around it.`
      return leans({ field, flood }) ? 'A corner of one shape lies exactly on a side of the other one. Move it a little.' : { field, flood }
    },
    show: ({ field, flood }) => [writePoints(field), writePoints(flood)],
    make(n) {
      for (;;) {
        const maps = { field: blob(n, 36), flood: blob(n, 62) }
        if (isOutline(maps.field) && isOutline(maps.flood) && !leans(maps)) return maps
      }
    },
    size: ({ field, flood }) => Math.max(field.length, flood.length),
  },
  start: { field: [[10, 12], [60, 8], [66, 34], [44, 52], [14, 46]], flood: [[30, 26], [90, 16], [92, 48], [54, 56], [50, 36]] },
  legend: [['focus', 'Only field'], ['move', 'Only flood'], ['done', 'Both'], ['look', 'Way around it']],
  pseudo: [
    'overlay(map1, map2)',
    '  find all crossings of their sides',
    '  cut the sides there into pieces',
    '  for each piece not walked yet',
    '    walk along, always sharpest left',
    '    back at the start: a region is found',
    '    note what it is on map1 and on map2',
    '  return the regions',
  ],
  tall: true,
  run,
  draw: drawPlane,
}
export default topic
