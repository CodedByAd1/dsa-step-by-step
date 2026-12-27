import { apart, pointing, short, TOP } from '../../engine/geometry.ts'
import { names } from '../../engine/network.ts'
import type { Cut, P, Plane, Zone } from '../../engine/plane.ts'
import { clamp, plural, recorder } from '../../engine/record.ts'
import { letter } from '../../engine/table.ts'
import type { Tone, Topic } from '../../engine/types.ts'

type Pair = { a: number; b: number; d: number }

function run(points: P[]) {
  const order = points.map((_, i) => i).sort((a, b) => points[a][0] - points[b][0] || points[a][1] - points[b][1])
  const tones = new Map<number, Tone>()
  let part: [number, number] | null = null
  let strip: Zone | null = null
  let border: number | null = null
  const lines: Cut[] = []
  let best: Pair | null = null
  const x = (k: number) => points[order[k]][0]
  const { step, counts, frames } = recorder(['Pairs measured'], (): Plane => ({
    top: TOP,
    spots: points.map((p, i) => ({ p, name: letter(i), tone: best && (best.a === i || best.b === i) ? 'done' : tones.get(i) ?? 'idle' })),
    zones: [
      ...(part ? [{ id: 'part', low: [clamp(x(part[0]) - 3, 0, 100), 0] as P, high: [clamp(x(part[1]) + 3, 0, 100), TOP] as P, tone: 'focus' as const, alpha: 0.13 }] : []),
      ...(strip ? [strip] : []),
    ],
    cuts: [
      ...(border !== null ? [{ id: 'border', from: [border, 0] as P, to: [border, TOP] as P, tone: 'soft' as const, dash: true }] : []),
      ...lines,
      ...(best ? [{ id: 'best', from: points[best.a], to: points[best.b], tone: 'done' as const, width: 4 }] : []),
    ],
    rows: [
      { name: 'from left to right', room: points.length, items: order.map((i, k) => ({ id: `o${i}`, text: letter(i), tone: part && (k < part[0] || k > part[1]) ? 'dim' : 'idle' })) },
      { name: 'closest pair of this part', room: 1, chars: 12, items: best ? [{ id: 'best', text: `${letter(best.a)}–${letter(best.b)}: ${short(best.d)}`, tone: 'done' }] : [] },
    ],
  }))
  const measure = (a: number, b: number): Pair => {
    counts['Pairs measured']++
    lines.push({ id: `${letter(a)}${letter(b)}`, from: points[a], to: points[b], tone: 'look', width: 2.5 })
    return { a, b, d: apart(points[a], points[b]) }
  }
  const all = (points.length * (points.length - 1)) / 2
  step(1, `Which two points are closest? There are ${plural(all, 'pair')}. To save work, sort the points from left to right first.`)
  const find = (lo: number, hi: number): Pair => {
    part = [lo, hi]
    strip = border = null
    lines.length = 0
    best = null
    tones.clear()
    const here = order.slice(lo, hi + 1)
    const said = names(here.map(letter))
    if (here.length <= 3) {
      const pairs = here.flatMap((a, i) => here.slice(i + 1).map(b => measure(a, b)))
      best = pairs.reduce((p, q) => (q.d < p.d ? q : p))
      step(3, pairs.length > 1 ? `Only ${said}: measure all ${pairs.length} pairs. ${letter(best.a)}–${letter(best.b)} is the closest, at ${short(best.d)}.` : `Only ${said}: they are ${short(best.d)} apart.`)
      return best
    }
    const mid = Math.floor((lo + hi) / 2)
    border = (x(mid) + x(mid + 1)) / 2
    step(4, `${plural(here.length, 'point')}: ${said}. Cut them into two halves, and find the closest pair of each half first.`)
    const [l, r] = [find(lo, mid), find(mid + 1, hi)]
    part = [lo, hi]
    lines.length = 0
    tones.clear()
    best = r.d < l.d ? r : l
    border = (x(mid) + x(mid + 1)) / 2
    const d = best.d
    const middle = border
    const near = here.filter(i => Math.abs(points[i][0] - middle) < d).sort((a, b) => points[a][1] - points[b][1])
    strip = { id: 'strip', low: [clamp(border - d, 0, 100), 0], high: [clamp(border + d, 0, 100), TOP], tone: 'look', alpha: 0.28 }
    near.forEach(i => tones.set(i, 'look'))
    step(6, `Left: ${short(l.d)}. Right: ${short(r.d)}. A closer pair must have one point on each side, both less than ${short(d)} from the border. ${near.length ? `Only ${names(near.map(letter))} ${near.length > 1 ? 'are' : 'is'} in this strip.` : 'But no point is in this strip.'}`)
    const before = best
    near.forEach((a, i) => {
      for (const b of near.slice(i + 1)) {
        if (points[b][1] - points[a][1] >= best!.d) break
        const p = measure(a, b)
        if (p.d < best!.d) best = p
      }
    })
    if (near.length > 1) {
      step(8, `${lines.length ? `From bottom to top, measure only pairs that differ by less than ${short(d)} in height: ${plural(lines.length, 'pair')}.` : `No two points of the strip are close enough in height, so nothing has to be measured.`} ${best === before ? `${letter(best.a)}–${letter(best.b)} is still the closest.` : `${letter(best.a)}–${letter(best.b)} is closer, at ${short(best.d)}.`}`)
    }
    return best
  }
  const { a, b, d } = find(0, points.length - 1)
  part = strip = border = null
  lines.length = 0
  tones.clear()
  step(9, `The closest pair is ${letter(a)} and ${letter(b)}, ${short(d)} apart. ${counts['Pairs measured']} of ${plural(all, 'pair')} ${counts['Pairs measured'] === 1 ? 'was' : 'were'} measured.`)
  return frames
}

const topic: Topic<P[], Plane> = {
  slug: 'closest-pair-of-points',
  title: 'Closest pair of points',
  ...pointing,
  start: [[8, 40], [16, 14], [28, 50], [34, 22], [43, 36], [54, 12], [57, 32], [68, 52], [74, 20], [80, 42]],
  legend: [['focus', 'This part'], ['look', 'Near the border'], ['done', 'Closest so far']],
  pseudo: [
    'closest(points)',
    '  sort the points by x  // only once',
    'find(part)',
    '  if at most 3 points: measure all pairs',
    '  cut the part into two halves',
    '  d = min(find(left), find(right))',
    '  strip = points nearer than d to the border',
    '  for each pair in strip, height below d',
    '    measure it, keep the closest pair',
    '  return the closest pair',
  ],
  run,
}
export default topic
