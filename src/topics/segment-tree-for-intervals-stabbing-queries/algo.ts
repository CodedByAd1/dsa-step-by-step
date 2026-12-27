import { names } from '../../engine/network.ts'
import { places } from '../../engine/ranges.ts'
import { plural, recorder } from '../../engine/record.ts'
import { drawSpanTree, rowFor, span, type SpanNode } from '../../engine/spantree.ts'
import { type Bar, drawIntervals, END, type Stab, stabbing, stabStart } from '../../engine/stabs.ts'
import { letter } from '../../engine/table.ts'
import type { Box, Shape, Topic } from '../../engine/types.ts'

interface State { bars: Bar[]; boxes: SpanNode[]; point: number | null }

function run({ spans, point }: Stab) {
  const boxes: (SpanNode & { kept: string[] })[] = []
  const plan = (lo: number, hi: number, row: number) => {
    boxes.push({ lo, hi, row, text: '', tone: 'idle', kept: [] })
    if (lo === hi) return
    plan(lo, Math.floor((lo + hi) / 2), row + 1)
    plan(Math.floor((lo + hi) / 2) + 1, hi, row + 1)
  }
  plan(1, END, 0)
  const bars: Bar[] = spans.map(([from, to], i) => ({ name: letter(i), from, to, tone: 'idle' }))
  let at: number | null = null
  let way: SpanNode[] = []
  const { step, counts, frames } = recorder(['Names stored', 'Nodes read'], (): State => ({
    bars: bars.map(b => ({ ...b })), point: at,
    // An empty node is only filled with colour where the search passes.
    boxes: boxes.map(x => ({ ...x, text: x.kept.join(' ') || (way.includes(x) ? '–' : '') })),
  }))
  step(0, `Each node stands for the places under it. An interval is written into the largest nodes that lie completely inside it.`)
  for (const b of bars) {
    boxes.forEach(x => { x.tone = 'idle' })
    bars.forEach(x => { x.tone = 'idle' })
    b.tone = 'move'
    const used: SpanNode[] = []
    const put = (k: number, lo: number, hi: number) => {
      const x = boxes[k]
      if (hi < b.from || b.to < lo) return
      if (b.from <= lo && hi <= b.to) {
        x.kept.push(b.name)
        x.tone = 'move'
        used.push(x)
        counts['Names stored']++
        return
      }
      const mid = Math.floor((lo + hi) / 2)
      put(boxes.findIndex(y => y.lo === lo && y.hi === mid), lo, mid)
      put(boxes.findIndex(y => y.lo === mid + 1 && y.hi === hi), mid + 1, hi)
    }
    put(0, 1, END)
    step(3, `${b.name} goes ${b.from === b.to ? `only over place ${b.from}` : `from ${b.from} to ${b.to}`}. ${used.length > 1 ? `These ${used.length} nodes` : 'This one node'} cover${used.length > 1 ? '' : 's'} it exactly: ${used.map(x => (x.lo === x.hi ? x.lo : `${x.lo}–${x.hi}`)).join(', ')}.`)
  }
  boxes.forEach(x => { x.tone = 'idle' })
  bars.forEach(x => { x.tone = 'idle' })
  at = point
  step(5, `Which intervals contain place ${point}? Go down from the top node to place ${point}, and collect all names on the way.`)
  const found: string[] = []
  for (const x of boxes.filter(x => x.lo <= point && point <= x.hi)) {
    way = [...way, x]
    counts['Nodes read']++
    x.tone = x.kept.length ? 'done' : 'focus'
    found.push(...x.kept)
    for (const b of bars) if (x.kept.includes(b.name)) b.tone = 'done'
    step(7, `${places(x.lo, x.hi)}: ${x.kept.length ? `${names(x.kept)} ${x.kept.length > 1 ? 'are' : 'is'} written here, so ${x.kept.length > 1 ? 'they contain' : 'it contains'} place ${point}.` : 'no name is written here. Go on.'}`)
  }
  step(8, `${found.length ? `${names(found.sort())} contain${found.length > 1 ? '' : 's'} place ${point}.` : `No interval contains place ${point}.`} Only ${plural(way.length, 'node')} had to be read, and no interval was checked for nothing.`)
  return frames
}

function draw(s: State, box: Box): Shape[] {
  // On the smallest pictures there is only room for the tree.
  const low = box.h < 200 ? 0 : Math.min(box.h * 0.46, s.bars.length * 24 + 20)
  const { shapes, x, pitch } = drawIntervals(s.bars, s.point, { x: 0, y: box.h - (low || 20), w: box.w, h: low || 20 })
  const row = rowFor(box.h - (low || 18), 5)
  return [...(low ? shapes : shapes.filter(p => p.id.startsWith('at:')).map(p => ({ ...p, y: box.h - 8 }))), ...drawSpanTree(s.boxes, { x, pitch, top: 0, row, name: span })]
}

const topic: Topic<Stab, State> = {
  slug: 'segment-tree-for-intervals-stabbing-queries',
  title: 'Segment tree for intervals',
  ...stabbing,
  start: stabStart,
  legend: [['move', 'Being stored'], ['focus', 'Read, but empty'], ['done', 'Contains the place'], ['look', 'The place']],
  pseudo: [
    'store(node, interval)',
    '  if they do not touch, return',
    '  if the node is inside the interval',
    '    write the name of the interval into it',
    '  else store it in both halves',
    'find(node, place)',
    '  result = names written in this node',
    '  add find(half with the place, place)',
    '  return result',
  ],
  run,
  draw,
}
export default topic
