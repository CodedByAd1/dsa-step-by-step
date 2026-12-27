import { clamp, plural, recorder } from '../../engine/record.ts'
import { drawSquares, field, rowsOf, squareAt, type Squares } from '../../engine/squares.ts'
import type { Area, Box, Shape, Tone, Topic } from '../../engine/types.ts'

/** A picture with 4 or 8 rows, in which # is a filled pixel. */
type Pixels = string[]
interface Node { id: string; r: number; c: number; size: number; depth: number; tone: Tone; parent?: string }
interface State { pixels: Pixels; nodes: Node[]; now: Node | null; /** Middle of each node of the finished tree, in leaves, and its number of leaves. */ plan: { column: Record<string, number>; leaves: number; levels: number } }

const PARTS = ['top left', 'top right', 'bottom left', 'bottom right']

function run(pixels: Pixels) {
  const n = pixels.length
  const nodes: Node[] = []
  let now: Node | null = null
  const plan: State['plan'] = { column: {}, leaves: 0, levels: 0 }
  const { step, counts, frames } = recorder(['Pixels', 'Blocks kept'], (): State => ({ pixels, nodes: nodes.map(x => ({ ...x })), now: now && { ...now }, plan }))
  counts.Pixels = n * n
  const count = (r: number, c: number, size: number) => pixels.slice(r, r + size).reduce((sum, row) => sum + [...row.slice(c, c + size)].filter(p => p === '#').length, 0)
  step(0, `This picture has ${n} × ${n} = ${n * n} pixels. Instead of all of them, we want to keep only a few large blocks of one colour.`)
  const cut = (r: number, c: number, size: number, depth: number, where: string, parent?: string) => {
    const x: Node = { id: `${r}:${c}:${size}`, r, c, size, depth, tone: 'look', parent }
    nodes.push(x)
    now = x
    plan.levels = Math.max(plan.levels, depth)
    const filled = count(r, c, size)
    const what = depth ? `The ${where} part` : 'The whole picture'
    if (filled === 0 || filled === size * size) {
      x.tone = filled ? 'focus' : 'dim'
      counts['Blocks kept']++
      plan.column[x.id] = plan.leaves++
      step(1, `${what} ${size > 1 ? `has only one colour: all ${size * size} pixels are ${filled ? 'filled' : 'empty'}. Keep it as one block.` : `is a single ${filled ? 'filled' : 'empty'} pixel. Keep it.`}`)
      return
    }
    step(3, `${what}, ${field(r, c)} to ${field(r + size - 1, c + size - 1)}, has ${plural(filled, 'filled pixel')} and ${plural(size * size - filled, 'empty one')}. So cut it into four parts.`)
    x.tone = 'soft'
    const half = size / 2
    const first = plan.leaves
    PARTS.forEach((name, k) => cut(r + (k > 1 ? half : 0), c + (k % 2 ? half : 0), half, depth + 1, name, x.id))
    plan.column[x.id] = (first + plan.leaves - 1) / 2
  }
  cut(0, 0, n, 0, '')
  now = null
  step(5, `Done. ${plural(counts['Blocks kept'], 'block')} ${counts['Blocks kept'] === 1 ? 'is' : 'are'} enough for all ${n * n} pixels, and the picture can be drawn again without any loss.`)
  return frames
}

const squares = (pixels: Pixels): Squares => ({ cells: pixels.map(row => [...row].map(p => ({ tone: p === '#' ? 'focus' as const : 'dim' as const }))), rows: [], named: true })

function areas(box: Box): [Area, Area] {
  if (box.w > box.h * 1.25) {
    const w = Math.min(box.h + 14, box.w * 0.5)
    return [{ x: 0, y: 0, w, h: box.h }, { x: w + 6, y: 0, w: box.w - w - 12, h: box.h }]
  }
  const h = box.h * 0.62
  return [{ x: 0, y: 0, w: box.w, h }, { x: 6, y: h, w: box.w - 12, h: box.h - h }]
}

function draw(s: State, box: Box): Shape[] {
  const [left, right] = areas(box)
  const n = s.pixels.length
  const out = drawSquares(squares(s.pixels), left)
  // The squares say where the grid lies, so that the blocks fit onto it.
  const at = (r: number, c: number) => out.find(p => p.id === `s:${r},${c}`)!
  const u = at(0, 1).x - at(0, 0).x
  const frame = (id: string, x: Node, tone: Tone, width: number): Shape => ({ id, kind: 'box', x: at(x.r, x.c).x + ((x.size - 1) * u) / 2, y: at(x.r, x.c).y + ((x.size - 1) * u) / 2, w: x.size * u, h: x.size * u, r: 2, tone, hollow: true, width })
  for (const x of s.nodes) if (x.tone === 'focus' || x.tone === 'dim') out.push(frame(`b:${x.id}`, x, 'ink', n > 4 ? 2 : 3))
  if (s.now) out.push(frame('now', s.now, 'look', 5))

  const pitch = Math.min(34, right.w / s.plan.leaves)
  const gap = Math.min(56, (right.h - 28) / Math.max(1, s.plan.levels))
  const r = clamp(Math.min(pitch * 0.42, gap * 0.36), 1.5, 11)
  const x0 = right.x + (right.w - pitch * s.plan.leaves) / 2
  const y0 = right.y + (right.h - gap * s.plan.levels) / 2
  const dot = (x: Node) => ({ x: x0 + (s.plan.column[x.id] + 0.5) * pitch, y: y0 + x.depth * gap })
  const byId = new Map(s.nodes.map(x => [x.id, x]))
  for (const x of s.nodes) if (x.parent) {
    const [p, c] = [dot(byId.get(x.parent)!), dot(x)]
    out.push({ id: `e:${x.id}`, kind: 'line', x: p.x, y: p.y, x2: c.x, y2: c.y, tone: 'line', width: 2 })
  }
  for (const x of s.nodes) {
    const now = x.id === s.now?.id
    // The nodes are drawn like the pixels. A block of its own is a square, and a part that was cut is a dot.
    const leaf = x.tone === 'focus' || x.tone === 'dim'
    out.push(leaf ? { id: `n:${x.id}`, kind: 'box', ...dot(x), w: r * 1.8, h: r * 1.8, r: 2, tone: x.tone } : { id: `n:${x.id}`, kind: 'dot', ...dot(x), r, tone: x.tone })
    if (now && leaf) out.push({ id: 'here', kind: 'box', ...dot(x), w: r * 1.8 + 4, h: r * 1.8 + 4, r: 3, tone: 'look', hollow: true, width: 3 })
  }
  return out
}

const topic: Topic<Pixels, State> = {
  slug: 'region-quadtree',
  title: 'Region quadtree',
  input: { kind: 'text', min: 4, max: 8, phoneMax: 8 },
  text: {
    fields: ['Rows of the picture: # is filled, . is empty'],
    samples: [
      ['........ / ........ / ....#### / ....#### / ..###### / ..###### / ..###... / ..###...'],
      ['##.. / ##.. / ..#. / ....'],
      ['..####.. / .#....#. / #.#..#.# / #......# / #.#..#.# / #..##..# / .#....#. / ..####..'],
      ['######## / ######## / ######## / ######## / ....#### / ....#### / ....#### / ....####'],
      ['#.#. / .#.# / #.#. / .#.#'],
    ],
    read([text], max) {
      const rows = rowsOf(text).map(r => r.replace(/\s+/g, ''))
      if (![4, 8].includes(rows.length) || rows.length > max) return `Write 4 or 8 rows with a / between them. You have ${rows.length}. A quadtree halves the picture again and again.`
      const odd = rows.findIndex(r => r.length !== rows.length || !/^[.#]+$/.test(r))
      return odd >= 0 ? `Row ${odd + 1} needs ${rows.length} signs: # for a filled pixel, and . for an empty one.` : rows
    },
    show: pixels => [pixels.join(' / ')],
  },
  start: ['........', '........', '....####', '....####', '..######', '..######', '..###...', '..###...'],
  legend: [['look', 'Being checked'], ['focus', 'Filled'], ['dim', 'Empty'], ['soft', 'Cut into four']],
  pseudo: [
    'build(square)',
    '  if all pixels have the same colour',
    '    return a leaf with this colour',
    '  cut the square into four parts',
    '  children = build(each part)',
    '  return a node with these children',
  ],
  tall: true,
  run,
  draw,
  tap(pixels, _s, box, x, y) {
    const at = squareAt(squares(pixels), areas(box)[0], x, y)
    if (!at) return null
    return pixels.map((row, r) => (r === at[0] ? [...row].map((p, c) => (c === at[1] ? (p === '#' ? '.' : '#') : p)).join('') : row))
  },
  tapHint: 'Tap a pixel to change it.',
}
export default topic
