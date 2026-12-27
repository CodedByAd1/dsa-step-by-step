import { type Seg, shared, touch } from '../../engine/geometry.ts'
import { names } from '../../engine/network.ts'
import { drawPlane, type Plane } from '../../engine/plane.ts'
import { plural } from '../../engine/record.ts'
import { above, fromLeft, lining, type Stop, sweeper } from '../../engine/sweep.ts'
import { letter } from '../../engine/table.ts'
import type { Topic } from '../../engine/types.ts'

function run(input: Seg[]) {
  const segs = fromLeft(input)
  const { look, step, counts, frames } = sweeper(segs, ['Pairs checked'])
  const all = (segs.length * (segs.length - 1)) / 2
  // At the same x, lines come in before others go out. So lines that only touch are found too.
  look.stops = segs.flatMap((s, a): Stop[] => [{ x: s[0][0], y: s[0][1], name: `${letter(a)} in`, kind: 'in', a, b: a }, { x: s[1][0], y: s[1][1], name: `${letter(a)} out`, kind: 'out', a, b: a }])
    .sort((p, q) => p.x - q.x || Number(p.kind === 'out') - Number(q.kind === 'out') || p.y - q.y)
  step(0, `Do any two of these ${segs.length} lines meet? Checking all ${plural(all, 'pair')} would work, but most of them are far apart.`)
  step(1, 'Move a red line from left to right. It stops only where a line begins or ends. These stops are sorted by x.')
  /** Checks neighbours, and stops the search if two of them meet. */
  const check = (pairs: [number, number][], line: number, before: string) => {
    const fine: string[] = []
    for (const [i, j] of pairs) {
      counts['Pairs checked']++
      if (!touch(segs[i], segs[j])) {
        fine.push(`${letter(i)} and ${letter(j)}`)
        continue
      }
      look.tones.set(i, 'done').set(j, 'done')
      look.crossed.push({ at: shared(segs[i], segs[j]), name: 'here' })
      step(line, `${before} Check ${letter(i)} and ${letter(j)}: they meet! That is enough, so stop. ${plural(counts['Pairs checked'], 'pair')} of ${all} ${counts['Pairs checked'] === 1 ? 'was' : 'were'} checked.`)
      return true
    }
    step(line, `${before}${fine.length ? ` Check ${fine.join(', then ')}: they do not meet.` : ''}`)
    return false
  }
  while (look.stops.length) {
    const { x, kind, a } = look.stops[0]
    look.x = x
    look.tones.clear()
    const { status } = look
    if (kind === 'in') {
      const k = status.filter(i => above(segs[i], segs[a][0]) > 0).length
      const [under, over] = [status[k - 1], status[k]]
      status.splice(k, 0, a)
      look.tones.set(a, 'look')
      const beside = [over, under].filter(i => i !== undefined)
      const where = beside.length > 1 ? `between ${letter(over)} and ${letter(under)}` : over !== undefined ? `below ${letter(over)}` : under !== undefined ? `above ${letter(under)}` : ''
      if (check(beside.map(i => [a, i]), 5, `${letter(a)} begins. ${where ? `It comes in ${where}.` : 'It is the only line here, so there is nothing to check.'}`)) return frames
    } else {
      const k = status.indexOf(a)
      const [under, over] = [status[k - 1], status[k + 1]]
      status.splice(k, 1)
      look.past.add(a)
      const both = under !== undefined && over !== undefined
      if (check(both ? [[over, under]] : [], 8, `${letter(a)} ends. ${both ? `${letter(over)} and ${letter(under)} are neighbours now.` : 'No two lines become neighbours, so there is nothing to check.'}`)) return frames
    }
    look.stops.shift()
  }
  look.x = null
  look.tones.clear()
  step(9, `The red line has passed ${names(segs.map((_, i) => letter(i)))}, and no two of them meet. ${plural(counts['Pairs checked'], 'pair')} of ${all} ${counts['Pairs checked'] === 1 ? 'was' : 'were'} checked.`)
  return frames
}

const topic: Topic<Seg[], Plane> = {
  slug: 'any-intersection-shamos-hoey-sweep',
  title: 'Any intersection',
  ...lining([
    ['6 46 44 52 / 14 12 50 24 / 22 34 62 38 / 34 6 76 12 / 56 22 90 50 / 66 48 94 26'],
    ['8 10 50 14 / 14 30 60 22 / 24 50 80 40 / 60 10 92 24'], ['10 10 90 50 / 10 50 90 10'],
    ['5 8 30 14 / 8 52 40 44 / 12 30 36 26 / 34 8 64 16 / 42 36 70 28 / 46 54 88 50 / 68 10 95 22 / 74 40 96 30'],
  ], [[[6, 46], [44, 52]], [[14, 12], [50, 24]], [[22, 34], [62, 38]], [[34, 6], [76, 12]], [[56, 22], [90, 50]], [[66, 48], [94, 26]]]),
  legend: [['red', 'Sweep line'], ['focus', 'Under it now'], ['look', 'New'], ['done', 'They meet']],
  pseudo: [
    'anyCross(lines)',
    '  stops = all ends, sorted by x',
    '  active = empty   // sorted by height',
    '  for each stop',
    '    if line s begins',
    '      add s, check it with both neighbours',
    '    if line s ends',
    '      remove s',
    '      check the lines above and below it',
    '  return no   // yes, if a check found one',
  ],
  run,
  draw: drawPlane,
}
export default topic
