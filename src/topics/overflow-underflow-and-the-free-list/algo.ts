import type { Box, OpsInput, Shape, Tone, Topic } from '../../engine/types.ts'
import { drawChain, type Cell, type Link } from '../../engine/links.ts'
import { replay } from '../../engine/record.ts'

/** Memory cells in the picture. */
const SIZE = 6
interface State { info: (number | null)[]; link: (number | null)[]; list: number[]; free: number[]; names: [string, number | null][]; tones: Tone[]; hot: number | null }

const pseudo = [
  'insertFirst(key)',
  '  if avail = null, return overflow',
  '  new = avail',
  '  avail = link[avail]',
  '  info[new] = key',
  '  link[new] = start, start = new',
  '',
  'deleteFirst()',
  '  if start = null, return underflow',
  '  old = start',
  '  start = link[old]',
  '  link[old] = avail, avail = old',
  '',
  'delete(key)',
  '  prev = null, old = start',
  '  while old != null and info[old] != key',
  '    prev = old, old = link[old]',
  '  if old = null, return',
  '  if prev = null, start = link[old]',
  '  else link[prev] = link[old]',
  '  link[old] = avail, avail = old',
]

function run({ ops }: OpsInput) {
  const info: (number | null)[] = Array(SIZE).fill(null)
  // At first every cell is free, and each one points at the next.
  const link: (number | null)[] = info.map((_, i) => (i + 1 < SIZE ? i + 1 : null))
  let start: number | null = null
  let avail: number | null = 0
  let extra: Record<string, number | null> = {}
  let marks: Partial<Record<Tone, number | null>> = {}
  /** The cell whose link was just written. */
  let hot: number | null = null
  let taken: number | null = null

  const chain = (from: number | null) => {
    const cells: number[] = []
    for (let i = from; i !== null; i = link[i]) cells.push(i)
    return cells
  }
  const { say: record, run: play } = replay(() => ({ 'Cells in use': chain(start).length + (taken === null ? 0 : 1), 'Free cells': chain(avail).length }), (): State => ({
    info: info.slice(), link: link.slice(), hot,
    // A cell that has just been taken belongs to neither list for a moment. It waits in front of the list.
    list: [...(taken === null ? [] : [taken]), ...chain(start)], free: chain(avail),
    names: Object.entries({ start, avail, ...extra }),
    tones: info.map((_, i) => (Object.keys(marks) as Tone[]).find(t => marks[t] === i) ?? 'idle'),
  }))
  const say = (line: number, note: string, tones: typeof marks = {}) => {
    marks = tones
    record(line, note)
    hot = null
  }
  const cell = (i: number | null) => (i === null ? 'null' : `cell ${i}`)

  /** Puts a cell at the front of the free list. */
  function release(old: number, line: number) {
    link[old] = avail
    avail = old
    hot = old
    taken = null
    extra = {}
    say(line, `Put cell ${old} at the front of the free list, so it can be used again. Its old number stays there until something overwrites it.`, { move: old })
  }
  const nothing = (line: number) => say(line, 'Underflow. start is null, so the list is empty and there is nothing to delete.')

  if (!ops.length) say(0, `All ${SIZE} memory cells are free. Insert a key to begin.`)
  return play(ops, {
    first(key) {
      say(0, `Insert ${key} at the front of the list.`)
      if (avail === null) return say(1, `Overflow. avail is null, so every memory cell is in use and there is no place for ${key}.`)
      const node = avail
      extra = { new: node }
      say(2, `avail points at ${cell(node)}, the first free cell. The new node will live there.`, { move: node })
      avail = link[node]
      taken = node
      say(3, `Move avail on to ${cell(avail)}. Cell ${node} is not free any more.`, { move: node })
      info[node] = key
      say(4, `Write ${key} into cell ${node}.`, { move: node })
      link[node] = start
      start = node
      hot = node
      taken = null
      extra = {}
      say(5, link[node] === null ? `The list was empty, so cell ${node} links to null. start is ${node}.` : `Link cell ${node} to cell ${link[node]}, the old first node. start is ${node} now.`, { done: node })
    },
    deleteFirst() {
      say(7, 'Delete the first node.')
      if (start === null) return nothing(8)
      const old = start
      extra = { old }
      say(9, `start points at cell ${old}, which holds ${info[old]}.`, { move: old })
      start = link[old]
      taken = old
      say(10, `Move start on to ${cell(start)}. The list skips ${info[old]} now.`, { move: old })
      release(old, 11)
    },
    delete(key) {
      say(13, `Delete ${key}.`)
      if (start === null) return nothing(17)
      let prev: number | null = null
      let old: number | null = start
      extra = { old }
      say(14, `Start at cell ${old}, which holds ${info[old]}.`, { look: old })
      while (old !== null && info[old] !== key) {
        prev = old
        old = link[old]
        extra = { prev, old }
        say(16, `${info[prev]} is not ${key}. Its link leads to ${cell(old)}${old === null ? ', so the list ends here.' : `, which holds ${info[old]}.`}`, { look: old })
      }
      if (old === null) {
        extra = {}
        return say(17, `${key} is not in the list, so nothing changes.`)
      }
      say(15, `Cell ${old} holds ${key}. This is the node to delete.`, { move: old })
      if (prev === null) start = link[old]
      else link[prev] = link[old]
      hot = prev
      taken = old
      say(prev === null ? 18 : 19, prev === null ? `It is the first node, so move start on to ${cell(start)}.` : `Link cell ${prev} to ${cell(link[old])}, so the list skips ${key}.`, { move: old })
      release(old, 20)
    },
  }, () => {
    extra = {}
    hot = taken = null
  })
}

function draw(s: State, box: Box): Shape[] {
  const out: Shape[] = []
  // The memory itself: one column for each cell.
  const label = 38
  const pitch = Math.min(64, (box.w - label - 12) / SIZE)
  const left = (box.w - pitch * SIZE + label) / 2
  const rowH = 24
  const rows: [string, number][] = [['cell', 12], ['info', 34], ['link', 34 + rowH]]
  for (const [text, y] of rows) out.push({ id: `row:${text}`, kind: 'text', x: left - label / 2 - 2, y, tone: 'soft', text, size: 13 })
  for (let i = 0; i < SIZE; i++) {
    const x = left + (i + 0.5) * pitch
    const used = s.list.includes(i)
    const tone = s.tones[i] !== 'idle' ? s.tones[i] : used ? 'idle' : 'dim'
    out.push({ id: `at:${i}`, kind: 'text', x, y: 12, tone: 'soft', text: String(i), size: 13 })
    out.push({ id: `info:${i}`, kind: 'box', x, y: 34, w: pitch - 3, h: rowH - 3, r: 4, tone, text: s.info[i] === null ? '' : String(s.info[i]), size: 14 })
    out.push({ id: `link:${i}`, kind: 'box', x, y: 34 + rowH, w: pitch - 3, h: rowH - 3, r: 4, tone: s.hot === i ? 'move' : tone, text: s.link[i] === null ? 'null' : String(s.link[i]), size: s.link[i] === null ? 12 : 14 })
  }
  // The same cells again, in the order in which the links join them.
  const name = (i: number | null) => s.names.filter(n => n[1] === i).map(n => n[0])
  const cells: Cell[] = []
  const links: Link[] = []
  for (const [lane, list] of [s.list, s.free].entries()) {
    const none = lane ? 'end' : 'null'
    list.forEach((i, slot) => {
      cells.push({ id: String(i), lane, slot, text: lane ? 'free' : String(s.info[i] ?? ''), tone: s.tones[i] !== 'idle' ? s.tones[i] : lane ? 'dim' : 'idle', name: name(i).join(', ') || undefined, tag: `cell ${i}` })
      const to = s.link[i]
      // A cell that is changing hands may link past its neighbour. The table shows that link, so no arrow crosses the nodes.
      if ((to === null ? list.length : list.indexOf(to)) === slot + 1) links.push({ from: String(i), to: to === null ? none : String(to), tone: s.hot === i ? 'move' : 'soft' })
    })
    const owner = lane ? 'avail' : 'start'
    cells.push({ id: none, lane, slot: list.length, text: 'null', none: true, tone: 'soft', name: s.names.some(n => n[0] === owner && n[1] === null) ? owner : undefined })
  }
  const top = 34 + rowH * 1.5 + 4
  return [...out, ...drawChain({ cells, links, room: [SIZE + 1, SIZE + 1], parts: 1, under: true }, { x: 0, y: top, w: box.w, h: box.h - top })]
}

const topic: Topic<OpsInput, State> = {
  slug: 'overflow-underflow-and-the-free-list',
  title: 'Overflow, underflow and the free list',
  input: { kind: 'ops', min: 1, max: SIZE, phoneMax: SIZE },
  ops: {
    word: 'list',
    actions: [
      { op: 'first', label: 'Insert first', takes: 'key', adds: true },
      { op: 'deleteFirst', label: 'Delete first' },
      { op: 'delete', label: 'Delete key', takes: 'key' },
    ],
  },
  start: { ops: [['first', 42], ['first', 17], ['first', 68], ['first', 25], ['delete', 17]] },
  tall: true,
  legend: [['look', 'Being checked'], ['move', 'Changing hands'], ['done', 'New node'], ['dim', 'Free']],
  pseudo,
  run,
  draw,
}
export default topic
