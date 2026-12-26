import type { Box, OpsInput, Shape, Tone, Topic } from '../../engine/types.ts'
import { drawRow } from '../../engine/cells.ts'
import { codeFor } from '../../engine/lists.ts'
import { plural, replay } from '../../engine/record.ts'
import { drawTree, type TreeDot } from '../../engine/tree.ts'

const ITEMS = 10
interface State { nodes: TreeDot[]; sizes: Record<string, number>; parent: { to: number; tone: Tone }[] }

function run({ ops }: OpsInput) {
  /** Place 0 is not used, so that the items can be called 1 to 10. */
  const parent = Array.from({ length: ITEMS + 1 }, (_, i) => i)
  const size = parent.map(() => 1)
  const counts = { 'Links followed': 0, 'Links changed': 0 }
  let tones = new Map<number, Tone>()
  const edges = new Set<number>()
  const { say, run: replayAll } = replay(() => counts, (): State => {
    const nodes: TreeDot[] = []
    let leaves = 0
    const visit = (i: number, depth: number): number => {
      const kids = parent.flatMap((p, k) => (p === i && k !== i ? [k] : [])).map(k => visit(k, depth + 1))
      const order = kids.length ? (kids[0] + kids.at(-1)!) / 2 : 2 * leaves++
      const isRoot = parent[i] === i
      nodes.push({ id: String(i), text: String(i), order, depth, parent: isRoot ? undefined : String(parent[i]), climbs: true, tone: tones.get(i) ?? 'idle', edge: edges.has(i) ? 'focus' : undefined })
      return order
    }
    parent.forEach((p, i) => { if (i && p === i) visit(i, 0) })
    return { nodes, sizes: Object.fromEntries(nodes.flatMap(n => (n.parent ? [] : [[n.id, size[Number(n.id)]]]))), parent: parent.slice(1).map((to, i) => ({ to, tone: tones.get(i + 1) ?? 'idle' })) }
  })
  const paint = (...parts: [number, Tone][]) => { tones = new Map(parts) }

  /** `line` is the first line of find in the pseudocode. */
  function find(x: number, line: number, keep: [number, Tone][] = []) {
    const way = [x]
    paint(...keep, [x, 'look'])
    say(line + 1, parent[x] === x ? `Find the root of ${x}. It points at itself, so ${x} is the root of its set.` : `Find the root of ${x}. Go up until a node points at itself.`)
    while (parent[way.at(-1)!] !== way.at(-1)) {
      const at = way.at(-1)!
      const up = parent[at]
      edges.add(at)
      way.push(up)
      counts['Links followed']++
      paint(...keep, [up, 'look'])
      say(line + 3, `${at} points at ${up}, so go there.${parent[up] === up ? ` ${up} points at itself, so it is the root.` : ''}`)
    }
    const root = way.at(-1)!
    const moved = way.slice(0, -2)
    edges.clear()
    if (moved.length) {
      for (const i of moved) parent[i] = root
      counts['Links changed'] += moved.length
      moved.forEach(i => edges.add(i))
      paint(...keep, [root, 'done'], ...moved.map(i => [i, 'move'] as [number, Tone]))
      say(line + 5, `Now make the way shorter. Point ${moved.join(' and ')} straight at the root, ${root}. The next search from ${moved.length > 1 ? 'any of them' : `${moved[0]}`} takes only one step.`)
      edges.clear()
    }
    return root
  }

  if (!ops.length) say(0, `Each of the ${ITEMS} items is alone in its own set. Join two of them to begin.`)
  return replayAll(ops, {
    find(x) {
      const root = find(x, 0)
      paint([root, 'done'])
      say(6, `${root} is the root, and it stands for the whole set. The set has ${plural(size[root], 'item')}. Two items are in the same set if they have the same root.`)
    },
    union(x, y) {
      say(0, `Join the set of ${x} with the set of ${y}. First find the root of each.`)
      let a = find(x, 7)
      let b = find(y, 7, [[a, 'done']])
      if (a === b) {
        paint([a, 'done'])
        return say(2, `Both have the root ${a}, so ${x === y ? 'it is the same item' : `${x} and ${y} are already in the same set`}. Nothing changes.`)
      }
      paint([a, 'done'], [b, 'done'])
      const [sa, sb] = [size[a], size[b]]
      if (sa < sb) [a, b] = [b, a]
      say(3, `The roots are different. The set of ${a} has ${plural(size[a], 'item')} and the set of ${b} has ${size[b]}. ${sa === sb ? `They are the same size, so ${b} goes below ${a}.` : 'The smaller set goes below the larger one, so that the tree stays low.'}`)
      parent[b] = a
      size[a] += size[b]
      counts['Links changed']++
      edges.add(b)
      paint([a, 'done'], [b, 'move'])
      say(4, `Point ${b} at ${a}. One changed link joins the two sets. Now ${a} stands for all ${size[a]} items.`)
    },
  }, () => {
    counts['Links followed'] = counts['Links changed'] = 0
    paint()
    edges.clear()
  })
}

function draw(s: State, box: Box): Shape[] {
  const foot = Math.min(72, box.h * 0.32)
  const row = drawRow({ items: s.parent.map((p, i) => ({ id: `p${i}`, text: String(p.to), tone: p.tone })), marks: [], title: 'parent of each item' }, { x: 4, y: box.h - foot, w: box.w - 8, h: foot })
  const trees = drawTree(s.nodes, { x: 8, y: 6, w: box.w - 16, h: box.h - foot - 2 }, { part: 0.85 })
  return [
    ...trees,
    // How many items each tree has, above its root.
    ...trees.flatMap((n): Shape[] => (n.kind === 'dot' && s.sizes[n.text!] > 1 ? [{ id: `size:${n.text}`, kind: 'text', x: n.x, y: n.y - n.r! - 9, tone: 'soft', text: `size ${s.sizes[n.text!]}`, size: 12 }] : [])),
    // The places of this array are called 1 to 10, like the items.
    ...row.map(r => (r.id.startsWith('i:') ? { ...r, text: String(Number(r.text) + 1) } : r)),
  ]
}

const findCode = ['find(x)', '  root = x', '  while parent[root] != root', '    root = parent[root]', '  for each node on the way from x', '    parent[node] = root', '  return root']
const topic: Topic<OpsInput, State> = {
  slug: 'disjoint-sets-union-find',
  title: 'Disjoint sets',
  input: { kind: 'ops', min: 1, max: 9, phoneMax: 9 },
  ops: {
    word: 'forest',
    asks: 'Item',
    top: ITEMS,
    second: ['Second item', 1, ITEMS],
    actions: [{ op: 'union', label: 'Union', takes: 'place', adds: true }, { op: 'find', label: 'Find the root', takes: 'key' }],
  },
  start: { ops: [['union', 1, 2], ['union', 3, 4], ['union', 1, 3], ['union', 5, 6], ['union', 7, 8], ['union', 5, 7], ['union', 1, 5], ['union', 9, 10], ['find', 8]] },
  legend: [['look', 'Here now'], ['done', 'Root of the set'], ['move', 'Link just changed']],
  pseudo: codeFor({
    find: findCode,
    union: ['union(x, y)', '  a = find(x), b = find(y)', '  if a = b, return', '  if size(a) < size(b), swap a and b', '  parent[b] = a', '  size(a) = size(a) + size(b)', '', ...findCode],
  }, 'union'),
  run,
  draw,
}
export default topic
