import { meeting, type Seg, touch } from '../../engine/geometry.ts'
import { names } from '../../engine/network.ts'
import { drawPlane, type Plane } from '../../engine/plane.ts'
import { plural } from '../../engine/record.ts'
import { above, fromLeft, lining, special, type Stop, sweeper } from '../../engine/sweep.ts'
import { letter } from '../../engine/table.ts'
import type { Topic } from '../../engine/types.ts'

function run(input: Seg[]) {
  const segs = fromLeft(input)
  const { look, step, counts, frames } = sweeper(segs, ['Pairs checked', 'Crossings'])
  const { status } = look
  const all = (segs.length * (segs.length - 1)) / 2
  const add = (s: Stop) => { look.stops.push(s); look.stops.sort((p, q) => p.x - q.x) }
  segs.forEach((s, a) => {
    add({ x: s[0][0], y: s[0][1], name: `${letter(a)} in`, kind: 'in', a, b: a })
    add({ x: s[1][0], y: s[1][1], name: `${letter(a)} out`, kind: 'out', a, b: a })
  })
  const seen = new Set<string>()
  /** Checks two neighbours. If they cross further on, the crossing becomes a stop. */
  const check = (i: number | undefined, j: number | undefined) => {
    if (i === undefined || j === undefined) return ''
    const [a, b] = i < j ? [i, j] : [j, i]
    const name = `${letter(a)}×${letter(b)}`
    if (seen.has(name)) return ` ${letter(a)} and ${letter(b)} were checked before.`
    seen.add(name)
    counts['Pairs checked']++
    if (!touch(segs[a], segs[b])) return ` ${letter(a)} and ${letter(b)} do not cross.`
    const [x, y] = meeting(segs[a], segs[b])
    add({ x, y, name, kind: 'cross', a, b })
    return ` ${letter(a)} and ${letter(b)} cross further on, so add the stop ${name}.`
  }
  step(0, `Find every place where two of these ${segs.length} lines cross. Checking all ${plural(all, 'pair')} would work, but it takes long for many lines.`)
  step(1, 'Move a red line from left to right. It stops where a line begins or ends. Crossings that we find on the way become stops too.')
  while (look.stops.length) {
    const { x, y, kind, a, b, name } = look.stops[0]
    look.x = x
    look.tones.clear()
    if (kind === 'in') {
      const k = status.filter(i => above(segs[i], segs[a][0]) > 0).length
      status.splice(k, 0, a)
      look.tones.set(a, 'look')
      const said = check(a, status[k + 1]) + check(a, status[k - 1])
      step(5, `${letter(a)} begins.${said || ' It is the only line here.'}`)
    } else if (kind === 'out') {
      const k = status.indexOf(a)
      status.splice(k, 1)
      look.past.add(a)
      step(7, `${letter(a)} ends.${check(status[k], status[k - 1]) || ' No two lines become neighbours.'}`)
    } else {
      const k = Math.min(status.indexOf(a), status.indexOf(b))
      ;[status[k], status[k + 1]] = [status[k + 1], status[k]]
      counts.Crossings++
      look.crossed.push({ at: [x, y], name })
      look.tones.set(a, 'done').set(b, 'done')
      step(9, `${letter(a)} and ${letter(b)} cross here, so they change places: now ${letter(status[k + 1])} is above ${letter(status[k])}.${check(status[k + 1], status[k + 2])}${check(status[k], status[k - 1])}`)
    }
    look.stops.shift()
  }
  look.x = null
  look.tones.clear()
  const found = look.crossed.map(c => c.name)
  step(11, `${found.length ? `The lines cross in ${plural(found.length, 'place')}: ${names(found)}.` : 'No two lines cross.'} ${plural(counts['Pairs checked'], 'pair')} of ${all} ${counts['Pairs checked'] === 1 ? 'was' : 'were'} checked.`)
  return frames
}

const topic: Topic<Seg[], Plane> = {
  slug: 'all-intersections-bentley-ottmann-sweep',
  title: 'All intersections',
  ...lining([
    ['6 12 70 46 / 12 50 56 14 / 26 6 92 20 / 48 52 88 30 / 62 10 94 44'],
    ['8 10 50 14 / 14 30 60 22 / 24 50 80 40 / 60 10 92 24'], ['10 10 90 50 / 10 48 90 12 / 20 5 60 55'],
    ['5 8 60 50 / 8 52 40 10 / 12 30 80 26 / 34 8 90 45 / 46 54 88 6 / 68 10 95 22'],
  ], [[[6, 12], [70, 46]], [[12, 50], [56, 14]], [[26, 6], [92, 20]], [[48, 52], [88, 30]], [[62, 10], [94, 44]]], special),
  legend: [['red', 'Sweep line'], ['focus', 'Under it now'], ['look', 'New'], ['done', 'They cross here'], ['line', 'Finished']],
  pseudo: [
    'allCrossings(lines)',
    '  stops = all ends, sorted by x',
    '  active = empty   // sorted by height',
    '  while there are stops, take the first',
    '    if line s begins',
    '      add s, check it with both neighbours',
    '    if line s ends',
    '      remove s, check its old neighbours',
    '    if a and b cross: report it',
    '      swap a and b, check new neighbours',
    '  // a check adds a crossing to the stops',
    '  return all crossings',
  ],
  run,
  draw: drawPlane,
}
export default topic
