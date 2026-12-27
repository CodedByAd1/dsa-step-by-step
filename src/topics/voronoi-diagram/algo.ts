import { apart, pointed, short, TOP } from '../../engine/geometry.ts'
import { names } from '../../engine/network.ts'
import type { Cut, P, Plane } from '../../engine/plane.ts'
import { recorder } from '../../engine/record.ts'
import { letter } from '../../engine/table.ts'
import type { Tone, Topic } from '../../engine/types.ts'

/** Keeps the part of the cell that is nearer to p than to q. */
function cutOff(cell: P[], p: P, q: P): P[] {
  const mid: P = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
  // Above 0 for places nearer to q.
  const side = (c: P) => (c[0] - mid[0]) * (q[0] - p[0]) + (c[1] - mid[1]) * (q[1] - p[1])
  return cell.flatMap((a, i) => {
    const b = cell[(i + 1) % cell.length]
    const [s, t] = [side(a), side(b)]
    const out = s <= 0 ? [a] : []
    if (s * t < 0) out.push([a[0] + ((b[0] - a[0]) * s) / (s - t), a[1] + ((b[1] - a[1]) * s) / (s - t)])
    return out
  })
}

function run(points: P[]) {
  const cells: P[][] = []
  const tones = new Map<number, Tone>()
  let cell: P[] | null = null
  let at = 0
  let cut: number | null = null
  const { step, counts, frames } = recorder(['Cells finished', 'Cuts'], (): Plane => ({
    top: TOP,
    spots: points.map((p, i) => ({ p, name: letter(i), tone: tones.get(i) ?? 'idle' })),
    fields: [
      ...cells.map((corners, i) => ({ id: `c${i}`, corners, tone: 'done' as const, alpha: i % 2 ? 0.14 : 0.22 })),
      ...cells.map((corners, i) => ({ id: `b${i}`, corners, tone: 'done' as const, line: true, width: 2.5 })),
      ...(cell ? [{ id: 'now', corners: cell, tone: 'look' as const, alpha: 0.4 }, { id: 'border', corners: cell, tone: 'look' as const, line: true, width: 3 }] : []),
    ],
    cuts: cut === null ? [] : border(points[at], points[cut]),
  }))
  /** The line on which both points are equally far away, and the way between them. */
  const border = (p: P, q: P): Cut[] => {
    const mid: P = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
    const k = 150 / apart(p, q)
    const [dx, dy] = [(q[1] - p[1]) * k, (p[0] - q[0]) * k]
    return [{ id: 'way', from: p, to: q, tone: 'line', dash: true }, { id: 'border', from: [mid[0] - dx, mid[1] - dy], to: [mid[0] + dx, mid[1] + dy], tone: 'move', width: 3 }]
  }
  step(0, 'Imagine a school at each point. Every child goes to the nearest school. Which area belongs to which school?')
  points.forEach((p, i) => {
    at = i
    tones.clear()
    tones.set(i, 'look')
    cell = [[0, 0], [100, 0], [100, TOP], [0, TOP]]
    if (!i) step(2, `Begin with ${letter(i)}. As long as we know no other school, the whole map belongs to it.`)
    const others = points.map((_, j) => j).filter(j => j !== i).sort((a, b) => apart(p, points[a]) - apart(p, points[b]))
    const used: number[] = []
    for (const [k, j] of others.entries()) {
      const reach = Math.max(...cell.map(c => apart(p, c)))
      // The border to j is half of the way there. If no corner is that far away, neither j nor any later one can cut.
      if (apart(p, points[j]) / 2 >= reach) {
        cut = null
        if (!i) step(4, `The farthest corner of the area is ${short(reach)} away. ${names(others.slice(k).map(letter))} ${others.length - k > 1 ? 'are' : 'is'} more than twice as far away, so no cut can reach it.`)
        break
      }
      const next = cutOff(cell, p, points[j])
      const changed = next.length !== cell.length || next.some((c, n) => apart(c, cell![n]) > 1e-9)
      if (changed) {
        used.push(j)
        counts.Cuts++
        cell = next
      }
      if (i) continue
      cut = j
      step(5, changed ? `${letter(j)}: draw the line exactly in the middle between ${letter(i)} and ${letter(j)}. Everything beyond it is nearer to ${letter(j)}, so cut it off.` : `${letter(j)}: the line in the middle does not reach the area. Nothing changes.`)
    }
    cut = null
    cells.push(cell)
    cell = null
    counts['Cells finished']++
    tones.set(i, 'done')
    step(6, i ? `The same for ${letter(i)}: begin with the whole map, and cut it with ${names(used.map(letter))}. What is left is the area of ${letter(i)}.` : `What is left is the area of ${letter(i)}: every place in it is nearer to ${letter(i)} than to any other school.`)
  })
  tones.clear()
  step(7, 'The areas fit together without gaps. On a border, two schools are equally near. At a corner where borders meet, three are.')
  return frames
}

const topic: Topic<P[], Plane> = {
  slug: 'voronoi-diagram',
  title: 'Voronoi diagram',
  ...pointed(12, 9),
  legend: [['look', 'Area being cut'], ['move', 'Middle line'], ['done', 'Finished']],
  pseudo: [
    'voronoi(points)',
    '  for each point p',
    '    cell = the whole map',
    '    for each other point q, nearest first',
    '      if q is too far away, stop',
    '      cut off what is nearer to q',
    '    keep cell as the area of p',
    '  return all cells',
  ],
  run,
}
export default topic
