import type { Box, Shape, Topic } from '../../engine/types.ts'
import { brief } from '../../engine/chart.ts'
import { plural, recorder } from '../../engine/record.ts'

const WORK = ['1', 'n', 'n²']
export interface Tree { a: number; b: number; k: number; levels: number }
/** How many calls there are on each level, the size of one call, its own work, and the sum. */
export const rows = ({ a, b, k, levels }: Tree) => Array.from({ length: levels + 1 }, (_, i) => {
  const [calls, size] = [a ** i, b ** (levels - i)]
  return { calls, size, work: size ** k, sum: calls * size ** k }
})
interface State { tree: Tree; shown: number; lit: number; total: number | null }
const say = (v: number) => v.toLocaleString('en-GB')

function run(tree: Tree) {
  const { a, b, k, levels } = tree
  const all = rows(tree)
  const n = b ** levels
  let shown = 0
  let lit = 0
  let total: number | null = null
  const { step, frames, counts } = recorder(['Work so far'], (): State => ({ tree, shown, lit, total }))
  const rule = `${a === 1 ? '' : a}T(n/${b}) + ${WORK[k]}`
  const own = (r: { size: number; work: number }) => (k === 0 ? 'only 1 step' : k === 1 ? plural(r.work, 'step') : `${r.size}² = ${say(r.work)} steps`)
  all.forEach((r, i) => {
    shown = lit = i
    counts['Work so far'] += r.sum
    if (!i) step(1, `T(n) = ${rule}, with n = ${n}. The first call has ${own(r)} of its own, written into the box. Then it makes ${plural(a, 'call')} with n/${b}.`)
    else step(i < levels ? 2 : 3, `Level ${i}: ${plural(r.calls, 'call')} of size ${r.size}, each with ${own(r)}. Together ${r.calls} × ${say(r.work)} = ${say(r.sum)}. ${i === levels ? 'Size 1 is the end, so nothing is called any more.' : ''}`.trim())
  })
  lit = -1
  total = counts['Work so far']
  step(4, `Add up all levels: ${all.map(r => say(r.sum)).join(' + ')} = ${say(total)} steps.`)
  // Each level has a times as many calls, and each has b^k times less work.
  const [more, less] = [a, b ** k]
  const depth = `log${'₀₁₂₃₄'[b]} n`
  const name = (p: number) => (p === 0 ? '1' : p === 1 ? 'n' : p === 2 ? 'n²' : p === 3 ? 'n³' : `n^${brief(p)}`)
  if (more === less) step(5, `Every level has the same sum. So the total is the work of one level times the number of levels: Θ(${k ? `${WORK[k]} log n` : 'log n'}). There are ${depth} + 1 levels.`)
  else if (more > less) step(5, `The sums grow from level to level. So the last level decides. It has one call for each of the a^(${depth}) leaves, and the total is Θ(${name(Math.log(a) / Math.log(b))}).`)
  else step(5, `The sums shrink from level to level. So the first call decides, and the rest adds only a fixed factor. The total is Θ(${WORK[k]}).`)
  return frames
}

function draw(s: State, box: Box): Shape[] {
  const all = rows(s.tree)
  const tight = box.w < 420
  const right = tight ? 112 : 172
  const w = box.w - right - 8
  const lines = all.length + 1
  const gap = Math.min(64, (box.h - 6) / lines)
  const top = (box.h - gap * lines) / 2
  const y = (i: number) => top + (i + 0.5) * gap
  const h = Math.min(28, gap * 0.62)
  const x = (level: number, i: number) => 4 + (w * (i + 0.5)) / all[level].calls
  const out: Shape[] = []
  for (let i = 1; i <= s.shown; i++) for (let c = 0; c < all[i].calls; c++) out.push({ id: `e${i}:${c}`, kind: 'line', x: x(i - 1, Math.floor(c / s.tree.a)), y: y(i - 1) + h / 2, x2: x(i, c), y2: y(i) - h / 2, tone: i === s.lit ? 'look' : 'line', width: 2 })
  for (let i = 0; i <= s.shown; i++) {
    const text = String(all[i].work)
    const wide = Math.min(58, w / all[i].calls - 3)
    const size = Math.min(15, h * 0.62, (wide - 2) / (text.length * 0.56))
    for (let c = 0; c < all[i].calls; c++) out.push({ id: `n${i}:${c}`, kind: 'box', x: x(i, c), y: y(i), w: wide, h, r: Math.min(5, wide / 4), tone: i === s.lit ? 'look' : i === s.shown && s.total !== null ? 'done' : 'focus', text: size >= 6 ? text : undefined, size })
    const sum = tight ? `= ${say(all[i].sum)}` : `${all[i].calls} × ${say(all[i].work)} = ${say(all[i].sum)}`
    out.push({ id: `s${i}`, kind: 'box', x: box.w - right / 2 - 2, y: y(i), w: right - 6, h: Math.min(26, gap - 4), r: 5, tone: i === s.lit ? 'look' : 'dim', text: sum, size: Math.min(14, (right - 14) / (sum.length * 0.54)) })
  }
  if (s.total !== null) {
    const text = `total ${say(s.total)}`
    out.push({ id: 'total', kind: 'box', x: box.w - right / 2 - 2, y: y(all.length), w: right - 6, h: Math.min(28, gap - 4), r: 5, tone: 'done', text, size: Math.min(15, (right - 14) / (text.length * 0.54)) })
  }
  return out
}

const topic: Topic<Tree, State> = {
  slug: 'recursion-tree-method',
  title: 'Recursion tree method',
  input: { kind: 'text', min: 1, max: 27, phoneMax: 16 },
  text: {
    fields: ['Calls a', 'Divide by b', ['Own work', WORK], 'Levels'],
    samples: [['2', '2', 'n', '4'], ['3', '2', 'n', '2'], ['2', '2', 'n²', '3'], ['1', '2', '1', '4'], ['2', '4', 'n', '3'], ['4', '2', 'n', '2'], ['2', '3', '1', '4']],
    read([a, b, work, levels], max) {
      const ok = (t: string, low: number) => /^\s*[1-4]\s*$/.test(t) && Number(t) >= low
      if (!ok(a, 1)) return 'Choose 1 to 4 calls for a.'
      if (!ok(b, 2)) return 'Choose 2, 3 or 4 for b. The calls must get smaller.'
      if (!ok(levels, 1)) return 'Choose 1 to 4 levels below the first call.'
      const leaves = Number(a) ** Number(levels)
      return leaves > max ? `${a.trim()} calls and ${levels.trim()} levels give ${leaves} calls at the bottom. There is room for ${max}, so use fewer levels.` : { a: Number(a), b: Number(b), k: Math.max(0, WORK.indexOf(work)), levels: Number(levels) }
    },
    show: ({ a, b, k, levels }) => [String(a), String(b), WORK[k], String(levels)],
    size: ({ a, levels }) => a ** levels,
  },
  start: { a: 2, b: 2, k: 1, levels: 4 },
  legend: [['focus', 'One call'], ['look', 'This level'], ['done', 'Total']],
  pseudo: [
    'solve(n)   // T(n) = aT(n/b) + own work',
    '  do the own work of this call',
    '  if n > 1, call solve(n/b) a times',
    '  if n = 1, stop',
    'total = sum of the work of all levels',
    '  // the largest level decides',
  ],
  tall: true,
  run,
  draw,
}
export default topic
