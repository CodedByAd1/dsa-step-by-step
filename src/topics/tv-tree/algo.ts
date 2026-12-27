import { drawGrid, type Grid, names } from '../../engine/network.ts'
import { drawPills, type Pill } from '../../engine/pills.ts'
import { pickInt } from '../../engine/random.ts'
import { nth, plural, recorder } from '../../engine/record.ts'
import { letter } from '../../engine/table.ts'
import type { Area, Box, Shape, Tone, Topic } from '../../engine/types.ts'

/** Vectors with the same number of features, each from 0 to 9, and one to compare them with. */
export interface Vectors { list: number[][]; goal: number[] }
interface Node { id: string; items: number[]; depth: number; /** So many features are the same for all of its vectors. */ same: number; /** The first feature in which they differ. */ range: [number, number] | null; kids: Node[]; leaf: boolean; parent?: string; tone: Tone }
interface State { grid: Grid; pills: Pill[] }

function run({ list, goal }: Vectors) {
  const dims = goal.length
  const nodes: Node[] = []
  const lit = new Map<string, Tone>()
  const tones = new Map<number, Tone>()
  let asking = false
  const label = (n: Node) => (!n.leaf ? `${n.same ? `${list[n.items[0]].slice(0, n.same).join('')}·` : ''}${n.range![0]}–${n.range![1]}` : n.items.map(letter).join(' '))
  const { step, counts, frames } = recorder(['Features read', 'Vectors skipped'], (): State => ({
    grid: {
      name: 'features, the most important one first', most: [40, 30],
      rows: [...list.map((_, i) => letter(i)), ...(asking ? ['?'] : [])], cols: goal.map((_, k) => String(k + 1)),
      cells: [...list.map((v, i) => v.map((x, k) => ({ text: String(x), tone: lit.get(`${i},${k}`) ?? tones.get(i) ?? 'idle' }))), ...(asking ? [goal.map(x => ({ text: String(x), tone: 'move' as Tone }))] : [])],
    },
    pills: nodes.map(n => ({ id: n.id, label: label(n), depth: n.depth, parent: n.parent, tone: n.tone, edge: false, end: false })),
  }))
  const all = (items: number[], k: number) => items.every(i => list[i][k] === list[items[0]][k])
  step(0, `${plural(list.length, 'vector')} with ${dims} features each. A tree node should look at as few features as possible.`)
  const build = (items: number[], depth: number, parent?: string): Node => {
    let same = 0
    while (same < dims && all(items, same)) same++
    const values = same < dims ? items.map(i => list[i][same]) : []
    const n: Node = { id: items.join(','), items, depth, same, range: values.length ? [Math.min(...values), Math.max(...values)] : null, kids: [], leaf: items.length <= 2 || same === dims, parent, tone: 'look' }
    nodes.push(n)
    lit.clear()
    for (const i of items) for (let k = 0; k <= same && k < dims; k++) lit.set(`${i},${k}`, k < same ? 'focus' : 'look')
    if (n.leaf) {
      step(1, `${names(items.map(letter))} ${items.length > 1 ? 'are only a few vectors, so they' : 'is alone, so it'} become${items.length > 1 ? '' : 's'} a leaf.`)
      n.tone = 'idle'
      return n
    }
    const sorted = [...items].sort((a, b) => list[a][same] - list[b][same] || a - b)
    let [at, gap] = [1, -1]
    for (let i = 1; i < sorted.length; i++) {
      const wide = list[sorted[i]][same] - list[sorted[i - 1]][same]
      // Among equal gaps, the one nearest to the middle gives the more even halves.
      if (wide > gap || (wide === gap && Math.abs(i - sorted.length / 2) < Math.abs(at - sorted.length / 2))) [at, gap] = [i, wide]
    }
    const [a, b] = [sorted.slice(0, at).sort((p, q) => p - q), sorted.slice(at).sort((p, q) => p - q)]
    step(3, `${same ? `In ${names(items.map(letter))}, ${same > 1 ? `the first ${same} features are` : 'the first feature is'} the same, so ${same > 1 ? 'they do' : 'it does'} not help. Look at the ${nth(same + 1)} one. ` : `Look only at the first feature. `}It goes from ${n.range![0]} to ${n.range![1]}. Its largest gap parts ${names(a.map(letter))} from ${names(b.map(letter))}.`)
    n.tone = 'idle'
    n.kids = [build(a, depth + 1, n.id), build(b, depth + 1, n.id)]
    return n
  }
  const root = build(list.map((_, i) => i), 0)
  lit.clear()
  const deep = nodes.find(n => !n.leaf && n.same)
  if (deep) step(5, `The tree is ready. ${label(deep)} means: these vectors all begin with ${list[deep.items[0]].slice(0, deep.same).join(' ')}, and their next feature goes from ${deep.range![0]} to ${deep.range![1]}.`)
  asking = true
  step(5, `Now find the vector that is most like ${goal.join(' ')}, the bottom row. The distance is the sum of the differences in all ${dims} features.`)
  let best = Infinity
  let bestAt = -1
  /** No vector of this node can be nearer than this. */
  const least = (n: Node) => {
    let sum = 0
    const v = list[n.items[0]]
    for (let k = 0; k < n.same; k++) sum += Math.abs(goal[k] - v[k])
    if (n.range) sum += Math.max(0, n.range[0] - goal[n.same], goal[n.same] - n.range[1])
    return sum
  }
  const known = (n: Node) => Math.min(dims, n.same + (n.range ? 1 : 0))
  const search = (n: Node) => {
    if (n.leaf) {
      n.tone = 'look'
      // What they have in common was read before, when the node was chosen.
      counts['Features read'] += n.items.length * (dims - n.same) - (n === root ? 0 : n.range ? 1 : 0)
      const said: string[] = []
      for (const i of n.items) {
        const d = goal.reduce((sum, g, k) => sum + Math.abs(g - list[i][k]), 0)
        said.push(`${letter(i)} is ${d} away`)
        tones.set(i, 'focus')
        if (d < best) {
          if (bestAt >= 0) tones.set(bestAt, 'focus')
          best = d
          bestAt = i
          tones.set(i, 'done')
        }
      }
      step(7, `Compare all features here: ${names(said)}. The nearest one so far is ${letter(bestAt)}, at ${best}.`)
      n.tone = 'focus'
      return
    }
    n.tone = 'focus'
    const order = n.kids.map(k => ({ k, d: least(k) })).sort((a, b) => a.d - b.d)
    order.forEach(({ k }) => { counts['Features read'] += known(k) - n.same })
    order.forEach(({ k, d }, i) => {
      const who = names(k.items.map(letter))
      if (d >= best) {
        k.tone = 'dim'
        k.items.forEach(x => tones.set(x, 'dim'))
        const grey = (m: Node) => { m.tone = 'dim'; m.kids.forEach(grey) }
        grey(k)
        counts['Vectors skipped'] += k.items.length
        step(9, `${who}: ${plural(known(k), 'feature')} show${known(k) === 1 ? 's' : ''} that the distance is at least ${d}. ${letter(bestAt)} is nearer or as near, at ${best}. Skip ${k.items.length > 1 ? 'them' : 'it'}.`)
        return
      }
      k.tone = 'look'
      lit.clear()
      for (const x of k.items) for (let f = 0; f < known(k); f++) lit.set(`${x},${f}`, 'look')
      step(8, `${who}: from ${known(k) > 1 ? `the first ${known(k)} features` : 'the first feature'}, the distance is at least ${d}. ${i ? `That is less than ${best}, so look there too.` : 'That is the smaller one, so look there first.'}`)
      lit.clear()
      search(k)
    })
  }
  search(root)
  step(10, `The most similar vector is ${letter(bestAt)}, at a distance of ${best}. ${counts['Features read'] < list.length * dims ? `Only ${counts['Features read']} of ${list.length * dims} features were read.` : 'With so few vectors, the tree could not save any work.'}`)
  return frames
}

function draw(s: State, box: Box): Shape[] {
  const tree = (a: Area) => (s.pills.length ? drawPills(s.pills, a, 2).shapes : [])
  if (box.w > box.h * 1.25) {
    const w = Math.min(box.w * 0.42, 60 + s.grid.cols.length * 40)
    return [...drawGrid(s.grid, { x: 0, y: 0, w, h: box.h }), ...tree({ x: w + 8, y: 4, w: box.w - w - 14, h: box.h - 8 })]
  }
  const h = Math.min(box.h * 0.58, 20 + (s.grid.rows.length + 1) * 26)
  return [...drawGrid(s.grid, { x: 0, y: 0, w: box.w, h }), ...tree({ x: 0, y: h + 4, w: box.w, h: box.h - h - 6 })]
}

const topic: Topic<Vectors, State> = {
  slug: 'tv-tree',
  title: 'TV-tree',
  input: { kind: 'text', min: 2, max: 10, phoneMax: 7 },
  text: {
    fields: ['Vectors: digits / next', 'Most like'],
    samples: [
      ['21735 / 21794 / 21388 / 26102 / 85513 / 85276 / 85271', '21386'],
      ['111111 / 111119 / 111191 / 111911 / 119111 / 191111', '111118'],
      ['105 / 482 / 907 / 333 / 268 / 714 / 859 / 621 / 540 / 196', '483'],
      ['5555 / 5554 / 0000 / 0001', '0002'], ['12 / 98 / 45 / 77', '50'],
    ],
    read([text, wanted], max) {
      const parts = text.split('/').map(p => p.replace(/\s+/g, ''))
      if (parts.length < 2 || parts.length > max) return `Enter 2 to ${max} vectors, with a / between them. You have ${text.trim() ? parts.length : 0}.`
      const dims = parts[0].length
      if (dims < 2 || dims > 6) return 'Give each vector 2 to 6 features, with one digit for each, such as 21735.'
      const wrong = parts.findIndex(p => p.length !== dims || !/^\d+$/.test(p))
      if (wrong >= 0) return `Vector ${letter(wrong)} needs ${dims} digits, like the first one.`
      const twice = parts.findIndex((p, i) => parts.indexOf(p) < i)
      if (twice >= 0) return `Vector ${letter(twice)} is there already. Use each one only once.`
      const goal = wanted.replace(/\s+/g, '')
      if (goal.length !== dims || !/^\d+$/.test(goal)) return `The vector to compare with needs ${dims} digits too.`
      return { list: parts.map(p => [...p].map(Number)), goal: [...goal].map(Number) }
    },
    show: ({ list, goal }) => [list.map(v => v.join('')).join(' / '), goal.join('')],
    make(n) {
      // Vectors in groups that begin alike, because that is what this tree is made for.
      const heads = [0, 1, 2].map(() => [pickInt(0, 9), pickInt(0, 9)])
      const seen = new Set<string>()
      while (seen.size < n) seen.add([...heads[pickInt(0, 2)], pickInt(0, 9), pickInt(0, 9), pickInt(0, 9)].join(''))
      return { list: [...seen].map(v => [...v].map(Number)), goal: [...heads[0], pickInt(0, 9), pickInt(0, 9), pickInt(0, 9)] }
    },
    size: ({ list }) => list.length,
  },
  start: { list: ['21735', '21794', '21388', '26102', '85513', '85276', '85271'].map(v => [...v].map(Number)), goal: [2, 1, 3, 8, 6] },
  legend: [['look', 'Being read'], ['focus', 'The same, or read'], ['move', 'Compare with this'], ['done', 'Nearest so far'], ['dim', 'Skipped']],
  pseudo: [
    'build(vectors)',
    '  if there are only a few, return a leaf',
    '  // pass over what is the same for all',
    '  f = first feature in which they differ',
    '  cut at the largest gap of f, build both',
    'nearest(node, q)',
    '  if node is a leaf',
    '    compare q with its vectors, keep the best',
    '  for each child, the smallest bound first',
    '    if its bound < best, nearest(child, q)',
    '  return best',
  ],
  tall: true,
  run,
  draw,
}
export default topic
