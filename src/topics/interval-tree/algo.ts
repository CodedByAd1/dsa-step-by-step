import { names } from '../../engine/network.ts'
import { plural, recorder } from '../../engine/record.ts'
import { type Bar, drawIntervals, type Stab, stabbing, stabStart } from '../../engine/stabs.ts'
import { letter } from '../../engine/table.ts'
import { drawTree, type TreeDot } from '../../engine/tree.ts'
import type { Area, Box, Shape, Topic } from '../../engine/types.ts'

interface Node { i: number; order: number; depth: number; most: number; parent?: string; left?: Node; right?: Node }
interface State { bars: Bar[]; dots: TreeDot[]; point: number | null; size: number }

function run({ spans, point }: Stab) {
  const bars: Bar[] = spans.map(([from, to], i) => ({ name: letter(i), from, to, tone: 'idle' }))
  const sorted = bars.map((_, i) => i).sort((p, q) => spans[p][0] - spans[q][0] || spans[p][1] - spans[q][1] || p - q)
  const dots: TreeDot[] = []
  let at: number | null = null
  const { step, counts, frames } = recorder(['Intervals checked', 'Parts skipped'], (): State => ({ bars: bars.map(b => ({ ...b })), dots: dots.map(d => ({ ...d })), point: at, size: bars.length }))
  const dot = (n: Node) => dots.find(d => d.id === bars[n.i].name)!
  step(1, `Sort the intervals by where they begin: ${sorted.map(i => bars[i].name).join(', ')}. The middle one becomes the root.`)
  const build = (lo: number, hi: number, depth: number, parent?: string): Node | undefined => {
    if (lo > hi) return undefined
    const mid = Math.floor((lo + hi) / 2)
    const b = bars[sorted[mid]]
    dots.push({ id: b.name, text: b.name, order: mid, depth, parent, tone: 'idle' })
    const n: Node = { i: sorted[mid], order: mid, depth, most: b.to, parent }
    n.left = build(lo, mid - 1, depth + 1, b.name)
    n.right = build(mid + 1, hi, depth + 1, b.name)
    for (const kid of [n.left, n.right]) if (kid) n.most = Math.max(n.most, kid.most)
    dot(n).tag = `≤${n.most}`
    return n
  }
  const root = build(0, bars.length - 1, 0)!
  step(4, `Those that begin earlier go to the left, the others to the right. ≤${root.most} under ${bars[root.i].name} means: nothing in this part of the tree ends after ${root.most}.`)
  at = point
  step(5, `Which intervals contain place ${point}? Begin at the root, ${bars[root.i].name}.`)
  const found: string[] = []
  const grey = (n?: Node) => {
    if (!n) return
    dot(n).tone = bars[n.i].tone = 'dim'
    grey(n.left)
    grey(n.right)
  }
  const search = (n: Node) => {
    const b = bars[n.i]
    const d = dot(n)
    d.tone = b.tone = 'look'
    if (n.left) {
      if (n.left.most < point) {
        counts['Parts skipped']++
        grey(n.left)
        step(7, `To the left of ${b.name}, everything ends at ${n.left.most} or earlier. So nothing there reaches ${point}. Skip the left part.`)
      } else {
        step(7, `To the left of ${b.name}, something ends at ${n.left.most}. That is not before ${point}, so look there first.`)
        d.tone = b.tone = 'focus'
        search(n.left)
        d.tone = b.tone = 'look'
      }
    }
    counts['Intervals checked']++
    const hit = b.from <= point && point <= b.to
    if (hit) found.push(b.name)
    d.tone = b.tone = hit ? 'done' : 'focus'
    step(9, `${b.name} goes from ${b.from} to ${b.to}. ${hit ? `It contains ${point}.` : `It ${b.from > point ? 'begins after' : 'ends before'} ${point}.`}`)
    if (!n.right) return
    if (b.from > point) {
      counts['Parts skipped']++
      grey(n.right)
      step(10, `To the right of ${b.name}, everything begins at ${b.from} or later. That is after ${point}, so skip the right part.`)
    } else if (n.right.most < point) {
      counts['Parts skipped']++
      grey(n.right)
      step(7, `To the right of ${b.name}, everything ends at ${n.right.most} or earlier, so nothing there reaches ${point}. Skip the right part.`)
    } else {
      step(10, `${b.name} begins at ${b.from}, not after ${point}. So those to the right of ${b.name} may contain ${point} too.`)
      search(n.right)
    }
  }
  if (root.most < point) {
    grey(root)
    counts['Parts skipped']++
    step(7, `Everything in the tree ends at ${root.most} or earlier, so nothing reaches ${point}.`)
  } else search(root)
  step(11, `${found.length ? `${names(found.sort())} contain${found.length > 1 ? '' : 's'} place ${point}.` : `No interval contains place ${point}.`} ${plural(counts['Intervals checked'], 'interval')} of ${bars.length} ${counts['Intervals checked'] === 1 ? 'was' : 'were'} checked.`)
  return frames
}

function draw(s: State, box: Box): Shape[] {
  const fit = { columns: s.size, levels: Math.floor(Math.log2(s.size)) }
  if (box.h < 200 && box.w < 480) return drawTree(s.dots, { x: 5, y: 0, w: box.w - 10, h: box.h }, fit)
  const wide = box.w > box.h * 1.6
  const tree: Area = wide ? { x: 5, y: 0, w: box.w * 0.44 - 10, h: box.h } : { x: 5, y: 0, w: box.w - 10, h: box.h * 0.52 }
  const bars: Area = wide ? { x: box.w * 0.44, y: 0, w: box.w * 0.56, h: box.h } : { x: 0, y: tree.h, w: box.w, h: box.h - tree.h }
  return [...drawTree(s.dots, tree, fit), ...drawIntervals(s.bars, s.point, bars).shapes]
}

const topic: Topic<Stab, State> = {
  slug: 'interval-tree',
  title: 'Interval tree',
  ...stabbing,
  start: stabStart,
  legend: [['look', 'Being checked'], ['focus', 'Does not contain it'], ['done', 'Contains the place'], ['dim', 'Skipped']],
  pseudo: [
    'build(intervals)',
    '  sort them by where they begin',
    '  root = the middle one',
    '  build both sides in the same way',
    '  last = latest end in this part of the tree',
    'find(node, place)',
    '  if node is empty, return',
    '  if last < place, return // skip this part',
    '  find(left child, place)',
    '  if node contains place, add it to result',
    '  if begin <= place, find(right child, place)',
    '  return result',
  ],
  run,
  draw,
}
export default topic
