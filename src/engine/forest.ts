import { codeFor } from './lists.ts'
import { bench, drawGone, heapInput, heapLegend, heapOps, type Item, mergeOps, underflow, words } from './heaps.ts'
import { plural } from './record.ts'
import { drawTree, type TreeDot } from './tree.ts'
import type { Area, Box, OpsInput, Shape, Tone, Topic } from './types.ts'

type Page = Pick<Topic<OpsInput>, 'slug' | 'title' | 'start'>
export interface ForestState { nodes: TreeDot[]; /** What stands above each root. */ tops: { id: string; degree?: number; min: boolean }[]; gone: Item | null }

/** Trees in a row. The labels above them are left out where the roots have none. */
function drawForest(s: ForestState, box: Box): Shape[] {
  const labels = s.tops.some(t => t.degree !== undefined)
  const y = labels ? 22 : 2
  // The removed key gets a strip of its own at the right edge.
  const area: Area = { x: 8, y, w: box.w - (s.gone ? 74 : 16), h: box.h - y - (s.nodes.some(n => n.tag) ? 4 : -8) }
  const out = drawTree(s.nodes, area, { part: 0.5 })
  for (const t of s.tops) {
    const n = out.find(o => o.id === `n:${t.id}`)!
    if (t.degree !== undefined) out.push(words(`d:${t.id}`, String(t.degree), n.x, n.y - n.r! - 9))
    if (t.min) out.push(words('min', 'min', n.x, n.y - n.r! - 24, 'ink', 13))
  }
  return s.gone ? [...out, ...drawGone(s.gone, box.w, box.h > 200 ? 24 : 16, box.h > 200 ? 15 : 11)] : out
}

// ---- Leftist and skew heaps: binary trees that are merged along their right sides ----

interface Twin { it: Item; left: Twin | null; right: Twin | null; /** Nodes on the way right until a place is empty. */ rank: number }

export function twinHeap({ skew = false, ...page }: { skew?: boolean } & Page): Topic<OpsInput, ForestState> {
  const rank = (n: Twin | null) => n?.rank ?? 0

  function run({ ops }: OpsInput) {
    let root: Twin | null = null
    /** The other heap of a merge, at the right. */
    let apart: Twin | null = null
    let path: Twin[] = []
    const b = bench(['Comparisons', 'Links changed'], (): Omit<ForestState, 'gone'> => {
      const nodes: TreeDot[] = []
      let order = 0
      const visit = (n: Twin | null, depth: number, up?: Twin) => {
        if (!n) return
        visit(n.left, depth + 1, n)
        nodes.push({ id: String(n.it.id), text: String(n.it.key), order: order++, depth, parent: up && String(up.it.id), tone: b.tone(n.it), tag: skew ? undefined : String(n.rank), edge: up && path.includes(up) && path.includes(n) ? 'focus' : undefined })
        visit(n.right, depth + 1, n)
      }
      visit(root, 0)
      if (root && apart) order += 0.6
      visit(apart, 0)
      return { nodes, tops: [] }
    })
    const { say, paint } = b
    /** Joins the heap at the right to the main one. The code of merge starts on line `at`. */
    function merge(at: number) {
      if (!root || !apart) {
        const only = root ?? apart
        ;[root, apart] = [only, null]
        paint([only?.it, 'done'])
        return say(at + 1, `One of the two heaps is empty, so the other one is the answer. The smallest key is ${only!.it.key}.`)
      }
      for (;;) {
        const up: Twin | undefined = path.at(-1)
        const x: Twin | null = up ? up.right : root
        const y: Twin = apart!
        if (!x) {
          up!.right = y
          apart = null
          b.count('Links changed')
          paint([y.it, 'move'], [up!.it, 'look'])
          say(at + 1, `Nothing hangs on the right of ${up!.it.key}, so the heap of ${y.it.key} goes there as a whole.`)
          break
        }
        b.count('Comparisons')
        paint([x.it, 'look'], [y.it, 'look'])
        const trade = y.it.key < x.it.key
        if (trade) {
          say(at + 2, `Compare the two roots, ${x.it.key} and ${y.it.key}. ${y.it.key} is smaller, so it must be on top.`)
          if (up) up.right = y
          else root = y
          apart = x
          b.count('Links changed')
          paint([y.it, 'focus'], [x.it, 'look'])
        } else paint([x.it, 'focus'], [y.it, 'look'])
        const [top, rest] = trade ? [y, x] : [x, y]
        path.push(top)
        say(at + 3, `${trade ? `${top.it.key} takes the place of ${rest.it.key}` : `${top.it.key} is not larger than ${rest.it.key}, so it stays on top`}. Now merge the heap of ${rest.it.key} into the right side of ${top.it.key}.`)
      }
      for (const n of path.slice().reverse()) {
        const [l, r] = [rank(n.left), rank(n.right)]
        const trade = skew || l < r
        if (trade) {
          ;[n.left, n.right] = [n.right, n.left]
          b.count('Links changed', 2)
        }
        n.rank = rank(n.right) + 1
        path.pop()
        paint([n.it, 'focus'], ...(trade ? [[n.left?.it, 'move'], [n.right?.it, 'move']] as [Item | undefined, Tone][] : []))
        if (skew) say(at + 4, `Swap the two sides of ${n.it.key} without any check. The side that just grew is on the left now, so the next merge meets the other one.`)
        else if (trade) say(at + 4, `The left side of ${n.it.key} has rank ${l}, and the right side has rank ${r}. Swap them, so that the right side is the short one. The rank of ${n.it.key} is ${l} + 1 = ${n.rank}.`)
        else say(at + 5, `The left side of ${n.it.key} has rank ${l}, and the right side has rank ${r}, so nothing has to be swapped. The rank of ${n.it.key} is ${r} + 1 = ${n.rank}.`)
      }
      paint([root.it, 'done'])
      say(at + (skew ? 5 : 6), `The two heaps are one heap now. Its smallest key, ${root.it.key}, is at the root.`)
    }
    return b.play(ops, {
      insert(key) {
        path = []
        apart = { it: b.make(key), left: null, right: null, rank: 1 }
        paint([apart.it, 'move'])
        say(1, `Make a new heap that holds only ${key}. Then merge it with the ${root ? 'heap we have' : 'empty heap'}.`)
        merge(3)
      },
      take() {
        path = []
        if (!root) return say(1, underflow)
        const { it, left, right } = root as Twin
        paint([it, 'done'])
        say(2, `The smallest key is always at the root: ${it.key}. Remove it.`)
        b.gone = it
        paint()
        ;[root, apart] = [left, right]
        if (!root && !apart) return say(4, `${it.key} was the only key, so the heap is empty now.`)
        paint([left?.it, 'look'], [right?.it, 'look'])
        say(3, left && right ? `Two heaps are left over, with the roots ${left.it.key} and ${right.it.key}. Merge them.` : `Only the heap of ${(left ?? right)!.it.key} is left over. Merge it with an empty heap.`)
        merge(6)
        paint()
        say(4, `The answer is ${it.key}. The next smallest key, ${root!.it.key}, is at the root now.`)
      },
    })
  }

  const merge = [
    'merge(a, b)',
    '  if one is empty, return the other',
    '  if a > b, swap a and b',
    '  a.right = merge(a.right, b)',
    ...(skew ? ['  swap a.left and a.right'] : ['  if rank(a.left) < rank(a.right), swap them', '  rank(a) = rank(a.right) + 1']),
    '  return a',
  ]
  return {
    ...page,
    input: heapInput,
    ops: mergeOps,
    legend: [['look', 'Roots being compared'], ['focus', 'Stays on top'], ['move', 'Just moved'], ['done', 'Result']],
    pseudo: codeFor({
      insert: ['insert(key)', '  root = merge(root, new node(key))', '', ...merge],
      take: ['removeSmallest()', '  if the heap is empty, return underflow', '  answer = root', '  root = merge(root.left, root.right)', '  return answer', '', ...merge],
    }, 'insert'),
    tall: true,
    run,
    draw: drawForest,
  }
}

// ---- Heaps made of many trees, where a node can have any number of children ----

interface Twig { it: Item; /** The newest child comes first. */ kids: Twig[]; up: Twig | null; /** It has lost a child since it became a child itself. */ mark?: boolean }

/** `labels` writes the degree above each root, or also which one is the smallest. */
function grove(labels?: 'degree' | 'min') {
  const g = { trees: [] as Twig[], min: null as Twig | null }
  const b = bench(['Comparisons', 'Links changed'], (): Omit<ForestState, 'gone'> => {
    const nodes: TreeDot[] = []
    let next = 0
    const place = (t: Twig, depth: number): number => {
      const spots = t.kids.map(k => place(k, depth + 1))
      const order = spots.length ? (spots[0] + spots.at(-1)!) / 2 : next++
      nodes.push({ id: String(t.it.id), text: String(t.it.key), order, depth, parent: t.up ? String(t.up.it.id) : undefined, tone: b.tone(t.it), ring: t.mark ? 'ink' : undefined })
      return order
    }
    g.trees.forEach((t, i) => {
      if (i && (t.kids.length || g.trees[i - 1].kids.length)) next += 0.4
      place(t, 0)
    })
    return { nodes, tops: g.trees.map(t => ({ id: String(t.it.id), degree: labels ? t.kids.length : undefined, min: labels === 'min' && t === g.min })) }
  })
  const all = Object.assign(g, {
    b,
    plant(key: number): Twig { return { it: b.make(key), kids: [], up: null } },
    find(key: number, list = g.trees): Twig | null {
      for (const t of list) {
        const hit = t.it.key === key ? t : all.find(key, t.kids)
        if (hit) return hit
      }
      return null
    },
    /** The larger root goes below the smaller one, which keeps its place in the row. Returns the smaller one. */
    link(x: Twig, y: Twig): { top: Twig; low: Twig } {
      b.count('Comparisons')
      const [top, low] = y.it.key < x.it.key ? [y, x] : [x, y]
      b.count('Links changed')
      g.trees = g.trees.filter(t => t !== low)
      top.kids.unshift(low)
      low.up = top
      low.mark = false
      return { top, low }
    },
    remove(t: Twig) {
      g.trees = g.trees.filter(o => o !== t)
      b.gone = t.it
      for (const k of t.kids) k.up = null
    },
    /** The smallest root. Looking for it takes one comparison for each other root. */
    smallest(): Twig {
      b.count('Comparisons', Math.max(0, g.trees.length - 1))
      return g.trees.reduce((x, y) => (y.it.key < x.it.key ? y : x))
    },
  })
  return all
}
type Grove = ReturnType<typeof grove>

const names = (list: Twig[]) => (list.length > 1 ? `${list.slice(0, -1).map(t => t.it.key).join(', ')} and ${list.at(-1)!.it.key}` : String(list[0].it.key))
const onlyKey = (key: number) => `${key} was the only key, so the heap is empty now.`

/** Finds the key that has to become smaller. The first three lines of code are the same everywhere. */
function lowered(g: Grove, key: number, next: number) {
  const { say, paint } = g.b
  const t = g.find(key)
  if (!t) return void say(1, `${key} is not in the heap, so there is nothing to lower.`)
  paint([t.it, 'focus'])
  say(1, `Here is ${key}. A real program keeps a note of where each key is, because a heap is bad at searching.`)
  if (next >= key) return void say(2, `${next} is not smaller than ${key}. This operation can only lower a key, so nothing changes.`)
  t.it.key = next
  say(2, `Change ${key} to ${next}. It still fits above its children, but perhaps not below its parent.`)
  return t
}
const lowerCode = ['lowerKey(key, new)', '  x = node of key', '  key of x = new']
const swapCode = [...lowerCode, '  while x is smaller than its parent', '    swap their keys', '  if x is smaller than min, min = x']

/** Lowers a key in trees that must keep their shape, so only the keys move. */
function lowerBySwaps(g: Grove, key: number, next: number) {
  const { say, paint, count } = g.b
  let t: Twig | null | undefined = lowered(g, key, next)
  if (!t) return
  while (t.up) {
    const { up }: Twig = t
    count('Comparisons')
    const small = t.it.key < up!.it.key
    paint([t.it, 'focus'], [up!.it, 'look'])
    say(3, `Is ${next} smaller than its parent ${up!.it.key}? ${small ? 'Yes, so they must trade places.' : `No, so ${next} can stay here.`}`)
    if (!small) break
    const { it } = up!
    up!.it = t.it
    t.it = it
    paint([up!.it, 'focus'], [t.it, 'move'])
    say(4, `Swap them. ${next} goes up, and ${it.key} goes down. The shape of the tree stays the same.`)
    t = up!
  }
  g.min = g.smallest()
  paint([t.it, 'done'])
  say(5, `Done. The smallest key of the heap is ${g.min.it.key}.`)
}

export function binomialHeap(page: Page): Topic<OpsInput, ForestState> {
  function run({ ops }: OpsInput) {
    const g = grove('degree')
    const { b } = g
    const { say, paint } = b
    const inOrder = () => g.trees.sort((x, y) => y.kids.length - x.kids.length)
    /** Like adding two binary numbers: two trees of one degree become one tree of the next. */
    function carry(at: number) {
      for (let d = 0; d <= Math.max(...g.trees.map(t => t.kids.length)); d++) {
        const same = g.trees.filter(t => t.kids.length === d)
        if (same.length < 2) continue
        const [x, y] = same.slice(-2)
        paint([x.it, 'look'], [y.it, 'look'])
        say(at + 2, `${same.length === 3 ? `Three trees have degree ${d}. One can stay, so take two of them` : `Two trees have degree ${d}`}: the ones with the roots ${x.it.key} and ${y.it.key}.`)
        const { top, low } = g.link(x, y)
        inOrder()
        paint([top.it, 'focus'], [low.it, 'move'])
        say(at + 3, `Link them. ${low.it.key} is ${low.it.key === top.it.key ? 'not smaller' : 'larger'}, so it goes below ${top.it.key}. That makes one tree of degree ${d + 1}, with ${2 ** (d + 1)} keys.`)
      }
      g.min = g.smallest()
      paint([g.min.it, 'done'])
      const n = g.trees.reduce((sum, t) => sum + 2 ** t.kids.length, 0)
      say(at + 1, `No two trees have the same degree now. ${plural(n, 'key')} is ${n.toString(2)} in binary, so there ${g.trees.length === 1 ? 'is 1 tree' : `are ${g.trees.length} trees`}: one for each 1. The smallest root is ${g.min.it.key}.`)
    }
    return b.play(ops, {
      insert(key) {
        const t = g.plant(key)
        g.trees.push(t)
        paint([t.it, 'move'])
        say(1, `Make a tree of one node for ${key}, and merge it with the heap. The number above each root is its degree: how many children it has.`)
        carry(3)
      },
      take() {
        if (!g.trees.length) return say(1, underflow)
        g.min = g.smallest()
        paint(...g.trees.map((t): [Item, Tone] => [t.it, 'look']), [g.min.it, 'done'])
        say(2, `Every root is the smallest key of its tree, so look only at the roots. The smallest one is ${g.min.it.key}.`)
        const t = g.min
        g.remove(t)
        g.min = null
        g.trees.push(...t.kids)
        inOrder()
        if (!g.trees.length) return say(4, onlyKey(t.it.key))
        paint(...t.kids.map((k): [Item, Tone] => [k.it, 'move']))
        say(3, t.kids.length ? `Remove ${t.it.key}. Its ${t.kids.length === 1 ? 'child' : 'children'} ${names(t.kids)} ${t.kids.length === 1 ? 'is a root' : 'are roots'} now. Merge them with the other trees.` : `Remove ${t.it.key}. It had no children, so the other trees stay as they are.`)
        carry(6)
        paint()
        say(4, `The answer is ${t.it.key}. The next smallest key is ${g.min!.it.key}.`)
      },
      lower: (key, next) => lowerBySwaps(g, key, next),
    })
  }
  const merge = ['merge(a, b): put all trees in one row', '  for each degree, from 0 up', '    if two or three trees have this degree', '      link two: larger root below smaller']
  return {
    ...page,
    input: heapInput,
    ops: heapOps,
    legend: [['look', 'Being compared'], ['focus', 'Stays on top'], ['move', 'Just moved'], ['done', 'Result']],
    pseudo: codeFor({
      insert: ['insert(key)', '  merge the heap with a new tree of key', '', ...merge],
      take: ['removeSmallest()', '  if the heap is empty, return underflow', '  x = the smallest root', '  remove x, merge its children with the rest', '  return x', '', ...merge],
      lower: [...swapCode.slice(0, -1), '  return'],
    }, 'insert'),
    tall: true,
    run,
    draw: drawForest,
  }
}

/** Insert only adds a tree to the row. The next removal tidies up. With `cuts` this is a Fibonacci heap. */
export function lazyHeap({ cuts = false, ...page }: { cuts?: boolean } & Page): Topic<OpsInput, ForestState> {
  function run({ ops }: OpsInput) {
    const g = grove('min')
    const { b } = g
    const { say, paint } = b
    function tidy(at: number) {
      const seen = new Map<number, Twig>()
      const todo = g.trees.slice()
      for (let t = todo.shift(); t; t = todo.shift()) {
        for (;;) {
          const d = t.kids.length
          const other = seen.get(d)
          if (!other) {
            seen.set(d, t)
            paint([t.it, 'look'])
            say(at + 1, `${t.it.key} has degree ${d}. No tree before it has degree ${d}, so go on.`)
            break
          }
          seen.delete(d)
          paint([t.it, 'look'], [other.it, 'look'])
          say(at + 2, `${t.it.key} has degree ${d}, and so has ${other.it.key}. Two trees of one degree must be linked.`)
          const { top, low } = g.link(other, t)
          paint([top.it, 'focus'], [low.it, 'move'])
          say(at + 3, `${low.it.key} is ${low.it.key === top.it.key ? 'not smaller' : 'larger'}, so it goes below ${top.it.key}. Now ${top.it.key} has degree ${d + 1}.`)
          t = top
        }
      }
    }
    return b.play(ops, {
      insert(key) {
        const t = g.plant(key)
        g.trees.push(t)
        paint([t.it, 'move'], [g.min?.it, 'look'])
        say(1, `Put ${key} at the end of the row, as a tree of its own. Nothing is tidied now. The number above each root is its degree: how many children it has.`)
        const was = g.min
        if (was) b.count('Comparisons')
        if (!was || key < was.it.key) g.min = t
        paint([g.min!.it, 'done'])
        say(2, !was ? `${key} is the only key, so min points at it.` : g.min === t ? `${key} is smaller than ${was.it.key}, so min points at ${key} now.` : `${key} is not smaller than ${was.it.key}, so min stays where it is. That was all the work.`)
      },
      take() {
        if (!g.min) return say(1, underflow)
        const t = g.min
        paint([t.it, 'done'])
        say(2, `min already points at the smallest key, ${t.it.key}, so nothing has to be searched.`)
        const at = g.trees.indexOf(t)
        g.remove(t)
        g.min = null
        g.trees.splice(at, 0, ...t.kids)
        for (const k of t.kids) k.mark = false
        if (!g.trees.length) return say(5, onlyKey(t.it.key))
        paint(...t.kids.map((k): [Item, Tone] => [k.it, 'move']))
        say(3, t.kids.length ? `Remove ${t.it.key}. Its ${t.kids.length === 1 ? 'child' : 'children'} ${names(t.kids)} ${t.kids.length === 1 ? 'is a root' : 'are roots'} now. Then tidy up the row of ${plural(g.trees.length, 'tree')}.` : `Remove ${t.it.key}. It had no children. Then tidy up the row of ${plural(g.trees.length, 'tree')}.`)
        tidy(7)
        g.min = g.smallest()
        paint(...g.trees.map((r): [Item, Tone] => [r.it, 'look']), [g.min.it, 'done'])
        say(4, `All degrees are different now. Look at the ${plural(g.trees.length, 'root')} that ${g.trees.length === 1 ? 'is' : 'are'} left: the smallest is ${g.min.it.key}, so min points at it.`)
        paint()
        say(5, `The answer is ${t.it.key}.`)
      },
      lower(key, next) {
        if (!cuts) return lowerBySwaps(g, key, next)
        const x = lowered(g, key, next)
        if (!x) return
        const smaller = () => {
          b.count('Comparisons')
          if (x.it.key < g.min!.it.key) g.min = x
          paint([x.it, 'done'])
          say(9, g.min === x ? `${next} is the smallest key now, so min points at it.` : `The smallest key is still ${g.min!.it.key}, so min stays where it is.`)
        }
        let { up } = x
        if (up) b.count('Comparisons')
        if (!up || next >= up.it.key) {
          paint([x.it, 'focus'], [up?.it, 'look'])
          say(3, up ? `Is ${next} smaller than its parent ${up.it.key}? No, so nothing has to move.` : `${next} is a root, so it has no parent that could be larger.`)
          return smaller()
        }
        paint([x.it, 'focus'], [up.it, 'look'])
        say(3, `Is ${next} smaller than its parent ${up.it.key}? Yes, so it cannot stay below ${up.it.key}.`)
        let t: Twig = x
        for (;;) {
          up = t.up!
          up.kids = up.kids.filter(k => k !== t)
          t.up = null
          t.mark = false
          g.trees.push(t)
          b.count('Links changed')
          paint([t.it, 'move'], [up.it, 'look'])
          say(t === x ? 4 : 7, `Cut ${t.it.key} off, with everything below it. It is a tree of its own now, at the end of the row.`)
          if (!up.up) {
            say(5, `${up.it.key} lost a child, but it is a root, so it needs no mark.`)
            break
          }
          if (!up.mark) {
            up.mark = true
            say(8, `${up.it.key} lost its first child. Give it a mark: the ring. If it loses another one, it must go too.`)
            break
          }
          paint([up.it, 'focus'])
          say(6, `${up.it.key} has a mark already, so this is its second lost child. That is too many, so cut ${up.it.key} off as well.`)
          t = up
        }
        smaller()
      },
    })
  }
  const tidy = ['tidyUp()', '  for each tree t, from left to right', '    while an earlier tree has the same degree', '      link both: larger root below smaller']
  return {
    ...page,
    input: heapInput,
    ops: heapOps,
    legend: [['look', 'Compared'], ['focus', 'On top'], ['move', 'Just moved'], ['done', 'Smallest'], ...(cuts ? [['ink', 'Ring: lost a child']] as [Tone, string][] : [])],
    pseudo: codeFor({
      insert: ['insert(key)', '  add a tree of one node to the row', '  if key < min, min = key'],
      take: ['removeSmallest()', '  if the heap is empty, return underflow', '  answer = min', '  remove it, its children become roots', '  tidyUp(), then min = smallest root', '  return answer', '', ...tidy],
      lower: cuts ? [
        ...lowerCode,
        '  if x is smaller than its parent p',
        '    cut x off, it becomes a root',
        '    while p is not a root',
        '      if p has a mark',
        '        cut p off too, p = its old parent',
        '      else mark p and stop',
        '  if x is smaller than min, min = x',
      ] : swapCode,
    }, 'insert'),
    tall: true,
    run,
    draw: drawForest,
  }
}

export function pairingHeap(page: Page): Topic<OpsInput, ForestState> {
  function run({ ops }: OpsInput) {
    const g = grove()
    const { b } = g
    const { say, paint } = b
    /** Links two trees in two steps: look, then move. */
    function link(x: Twig, y: Twig, at: number, before: string, code = 8) {
      paint([x.it, 'look'], [y.it, 'look'])
      say(at, `${before} Compare the two roots, ${x.it.key} and ${y.it.key}.`)
      const { top, low } = g.link(x, y)
      paint([top.it, 'focus'], [low.it, 'move'])
      say(code, `${low.it.key} is ${low.it.key === top.it.key ? 'not smaller' : 'larger'}, so it becomes the first child of ${top.it.key}.`)
      return top
    }
    const done = (line: number, note: string) => {
      paint([g.trees[0].it, 'done'])
      say(line, note)
    }
    return b.play(ops, {
      insert(key) {
        const t = g.plant(key)
        g.trees.push(t)
        paint([t.it, 'move'])
        say(1, `Make a tree of one node for ${key}.`)
        if (g.trees.length > 1) link(g.trees[0], t, 2, 'Link it with the heap.', 5)
        done(2, `The smallest key, ${g.trees[0].it.key}, is at the root. ${g.trees[0].it.key === key && !t.kids.length ? 'It is the only key.' : 'One comparison was enough.'}`)
      },
      take() {
        if (!g.trees.length) return say(1, underflow)
        const [root] = g.trees
        paint([root.it, 'done'])
        say(2, `The smallest key is always at the root: ${root.it.key}. Remove it.`)
        g.remove(root)
        g.trees = root.kids.slice()
        if (!g.trees.length) return say(5, onlyKey(root.it.key))
        paint(...g.trees.map((t): [Item, Tone] => [t.it, 'move']))
        say(2, `${root.it.key} is gone, and its ${root.kids.length === 1 ? 'child' : 'children'} ${names(root.kids)} ${root.kids.length === 1 ? 'is a tree' : 'are trees'} of ${root.kids.length === 1 ? 'its' : 'their'} own now.`)
        const row = g.trees.slice()
        for (let i = 0; i + 1 < row.length; i += 2) link(row[i], row[i + 1], 3, i ? 'Take the next pair.' : 'First walk, from left to right, two trees at a time.')
        for (let i = 0; g.trees.length > 1; i++) link(g.trees.at(-2)!, g.trees.at(-1)!, 4, i ? 'Go on with the next tree to the left.' : 'Second walk, from right to left. Link the last two trees.')
        done(5, `One tree is left. The answer is ${root.it.key}, and the next smallest key, ${g.trees[0].it.key}, is at the root.`)
      },
      lower(key, next) {
        const x = lowered(g, key, next)
        if (!x) return
        if (!x.up) return done(3, `${next} is the root, so nothing has to move.`)
        const { up } = x
        up.kids = up.kids.filter(k => k !== x)
        x.up = null
        g.trees.push(x)
        b.count('Links changed')
        paint([x.it, 'move'], [up.it, 'look'])
        say(4, `Cut ${next} off from ${up.it.key}, with everything below it. No check is needed.`)
        link(g.trees[0], x, 5, 'Now link the two trees.')
        done(5, `Done. The smallest key, ${g.trees[0].it.key}, is at the root.`)
      },
    })
  }
  const linkCode = ['', 'link(a, b)', '  larger root becomes first child of smaller']
  return {
    ...page,
    input: heapInput,
    ops: heapOps,
    legend: [['look', 'Being compared'], ['focus', 'Stays on top'], ['move', 'Just moved'], ['done', 'Result']],
    pseudo: codeFor({
      insert: ['insert(key)', '  t = new tree with only key', '  root = link(root, t)', ...linkCode],
      take: ['removeSmallest()', '  if the heap is empty, return underflow', '  remove the root, its children are trees', '  link them in pairs, left to right', '  link all of them, right to left', '  return the old root', ...linkCode],
      lower: [...lowerCode, '  if x is the root, return', '  cut x off from its parent', '  root = link(root, x)', ...linkCode],
    }, 'insert'),
    tall: true,
    run,
    draw: drawForest,
  }
}
