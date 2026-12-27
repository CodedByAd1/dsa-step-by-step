import type { Action, Box, OpsInput, Shape, Tone, Topic } from '../../engine/types.ts'
import { bench, drawGone, inserts, type Item, mergeOps, underflow, words } from '../../engine/heaps.ts'
import { codeFor } from '../../engine/lists.ts'
import { plural } from '../../engine/record.ts'
import { drawTree, heapNodes, type TreeDot } from '../../engine/tree.ts'

interface Node { it: Item; left: Node | null; right: Node | null }
interface BothState { heap: TreeDot[]; tree: TreeDot[]; gone: Item | null }

function run({ ops }: OpsInput) {
  const a: Item[] = []
  let root: Node | null = null
  /** The key has the same id in both pictures, but its two colours are separate. */
  let heapTones = new Map<Item, Tone>()
  let treeTones = new Map<Item, Tone>()
  const b = bench(['Heap comparisons', 'Tree comparisons'], () => {
    const heap = heapNodes(a.map((it, slot) => ({ id: it.id, v: it.key, slot, lane: 0, tone: heapTones.get(it) ?? 'idle' })), a.length)
    const tree: TreeDot[] = []
    const visit = (n: Node | null, depth: number, up?: Node) => {
      if (!n) return
      visit(n.left, depth + 1, n)
      tree.push({ id: `t${n.it.id}`, text: String(n.it.key), order: tree.length, depth, parent: up && `t${up.it.id}`, tone: treeTones.get(n.it) ?? 'idle' })
      visit(n.right, depth + 1, n)
    }
    visit(root, 0)
    return { heap, tree }
  })
  const say = (line: number, note: string, heap: [Item | undefined, Tone][] = [], tree: [Item | undefined, Tone][] = []) => {
    const keep = (list: [Item | undefined, Tone][]) => new Map(list.filter((e): e is [Item, Tone] => !!e[0]))
    heapTones = keep(heap)
    treeTones = keep(tree)
    b.say(line, note)
  }
  const swap = (i: number, j: number) => void ([a[i], a[j]] = [a[j], a[i]])

  return b.play(ops, {
    insert(key) {
      const it = b.make(key)
      let i = a.push(it) - 1
      say(1, `Heap: put ${key} in the first free place.`, [[it, 'focus']])
      while (i) {
        const p = (i - 1) >> 1
        const above = a[p]
        b.count('Heap comparisons')
        const small = key < above.key
        if (small) swap(i, p)
        say(2, `Heap: ${key} is ${small ? '' : 'not '}smaller than its parent ${above.key}, so ${small ? 'swap them' : 'it stays here'}.`, [[it, 'focus'], [above, small ? 'move' : 'look']])
        if (!small) break
        i = p
      }
      let up: Node | null = null
      for (let n: Node | null = root as Node | null; n; n = key < n.it.key ? n.left : n.right) {
        b.count('Tree comparisons')
        say(3, `Search tree: ${key} is ${key < n.it.key ? 'smaller than' : 'not smaller than'} ${n.it.key}, so go ${key < n.it.key ? 'left' : 'right'}.`, [[it, 'done']], [[n.it, 'look']])
        up = n
      }
      const node: Node = { it, left: null, right: null }
      if (!up) root = node
      else up[key < up.it.key ? 'left' : 'right'] = node
      const counts = b.counts()
      say(4, `Search tree: this place is empty, so ${key} goes here. The heap needed ${plural(counts['Heap comparisons'], 'comparison')}, and the tree ${counts['Tree comparisons']}.`, [[it, 'done']], [[it, 'done']])
    },
    take() {
      if (!root) return say(1, underflow)
      const top = a[0]
      say(2, `Heap: the smallest key, ${top.key}, is always at the root. One look is enough.`, [[top, 'done']])
      const it = a.pop()!
      if (a.length) {
        a[0] = it
        say(2, `Heap: remove it, and move the last key, ${it.key}, to the root.`, [[it, 'focus']])
        for (let i = 0; 2 * i + 1 < a.length;) {
          const kids = [2 * i + 1, 2 * i + 2].filter(k => k < a.length)
          const m = kids.length > 1 && a[kids[1]].key < a[kids[0]].key ? kids[1] : kids[0]
          const child = a[m]
          b.count('Heap comparisons', kids.length)
          const small = child.key < it.key
          if (small) swap(i, m)
          say(3, `Heap: the ${kids.length > 1 ? 'smaller' : 'only'} child is ${child.key}. ${small ? `It is smaller than ${it.key}, so swap them.` : `It is not smaller than ${it.key}, so ${it.key} stays here.`}`, [[it, 'focus'], [child, small ? 'move' : 'look']])
          if (!small) break
          i = m
        }
      }
      let up: Node | null = null
      let n = root as Node
      for (; n.left; n = n.left) {
        say(4, `Search tree: there is a smaller key on the left of ${n.it.key}, so go left.`, [], [[n.it, 'look']])
        up = n
      }
      say(4, `Search tree: nothing is on the left of ${n.it.key}, so this is the smallest key.`, [], [[n.it, 'done']])
      if (up) up.left = n.right
      else root = n.right
      // Of two equal keys, the tree may have taken out the other one.
      b.gone = top
      say(5, `Search tree: remove ${n.it.key}. ${n.right ? `Its right child ${n.right.it.key} moves up into its place.` : 'It has no right child, so nothing else has to move.'} Both structures gave the same answer.`, [], [[n.right?.it, 'move']])
    },
    search(key) {
      const at = a.findIndex(it => it.key === key)
      const seen = at < 0 ? a.slice() : a.slice(0, at + 1)
      seen.forEach((it, i) => {
        b.count('Heap comparisons')
        const hit = it.key === key
        say(1, `Heap: ${it.key} is ${hit ? '' : 'not '}${key}${hit ? '. Found.' : i + 1 < a.length ? '. The key could be on any side, so look at the next one.' : ', and it was the last key.'}`, seen.slice(0, i + 1).map(s => [s, s === it ? (hit ? 'done' : 'focus') : 'look']))
      })
      const way: Item[] = []
      const heapEnd: [Item | undefined, Tone][] = [[a[at], 'done']]
      for (let n: Node | null = root as Node | null; n; n = key < n.it.key ? n.left : n.right) {
        b.count('Tree comparisons')
        way.push(n.it)
        const hit = n.it.key === key
        say(2, hit ? `Search tree: this is ${key}. Found.` : `Search tree: ${key} is ${key < n.it.key ? 'smaller' : 'larger'} than ${n.it.key}, so it can only be on the ${key < n.it.key ? 'left' : 'right'}.`, heapEnd, way.map(w => [w, w === n!.it ? (hit ? 'done' : 'focus') : 'look']))
        if (hit) break
      }
      const counts = b.counts()
      say(3, `${at < 0 ? `${key} is not here.` : `Both found ${key}.`} The heap looked at ${plural(counts['Heap comparisons'], 'key')}, and the search tree at ${counts['Tree comparisons']}.`, heapEnd, at < 0 ? [] : [[way.at(-1), 'done']])
    },
  })
}

function draw(s: BothState, box: Box): Shape[] {
  const wide = box.w > box.h * 1.3
  const [w, h] = wide ? [box.w / 2, box.h] : [box.w, box.h / 2]
  const side = (nodes: TreeDot[], name: string, x: number, y: number) => [
    words(name, name, x + (wide ? w / 2 : 8 + name.length * 3.3), y + 10, 'ink', 13),
    ...drawTree(nodes, { x: x + 8, y: y + (wide ? 14 : 6), w: w - 16, h: h - (wide ? 6 : -2) }),
  ]
  const [x2, y2] = wide ? [w, 0] : [0, h]
  return [
    { id: 'wall', kind: 'line', x: x2, y: y2, x2: wide ? x2 : box.w, y2: wide ? box.h : y2, tone: 'line', width: 2 },
    ...side(s.heap, 'Min heap', 0, 0),
    ...side(s.tree, 'Search tree', x2, y2),
    ...(s.gone ? drawGone(s.gone, box.w, 14, 11) : []),
  ]
}

const search: Action = { op: 'search', label: 'Search', takes: 'key', looks: true }
const topic: Topic<OpsInput, BothState> = {
  slug: 'heap-and-search-tree-compared',
  title: 'Heap and search tree compared',
  input: { kind: 'ops', min: 1, max: 15, phoneMax: 12 },
  ops: { ...mergeOps, word: 'set', actions: [...mergeOps.actions, search] },
  start: { ops: [...inserts(42, 20, 66, 11, 31, 55, 78, 25, 37, 60), ['search', 37]] },
  legend: [['focus', 'Here now'], ['look', 'Being checked'], ['move', 'Just moved'], ['done', 'Result']],
  pseudo: codeFor({
    insert: ['insert(key)', '  heap: put key at the end of the list', '    while key < its parent, swap them', '  tree: go left if key is smaller, else right', '    put key in the empty place'],
    take: ['removeSmallest()', '  if empty, return underflow', '  heap: a[0], the last key goes there', '    swap it down below smaller children', '  tree: go left until nothing is left', '    remove that node, its right child goes up'],
    search: ['search(key)', '  heap: look at every key in turn', '  tree: go left or right until key is found', '  return found or not found'],
  }, 'insert'),
  tall: true,
  run,
  draw,
}
export default topic
