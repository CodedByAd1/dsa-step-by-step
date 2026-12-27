import type { Box, OpsInput, Shape, Topic } from '../../engine/types.ts'
import { drawListHeap, heapInput, type HeapState, inserts, listHeap, twoEndedOps, underflow, words } from '../../engine/heaps.ts'
import { codeFor } from '../../engine/lists.ts'

/** Position 1 is the root of the min heap, and position 2 that of the max heap. */
export function inMax(i: number) {
  while (i > 2) i = (i - 1) >> 1
  return i === 2
}

/** The place in the other heap that a key is compared with, or 0. `size` is the length of the list. */
export function partner(i: number, size: number, larger: (i: number, j: number) => boolean) {
  const half = 2 ** (Math.floor(Math.log2(i + 1)) - 1)
  if (!inMax(i)) return i + half < size ? i + half : (i + half - 1) >> 1
  const twin = i - half
  // Children of the twin that have no place opposite them belong to this place too.
  const kids = [2 * twin + 1, 2 * twin + 2].filter(k => k < size && k + 2 * half >= size)
  return kids.length ? kids.reduce((p, q) => (larger(q, p) ? q : p)) : twin
}

function run({ ops }: OpsInput) {
  const h = listHeap({ first: 1, circled: inMax })
  const { a, say, paint, up } = h
  const side = (max: boolean) => (max ? 'max heap' : 'min heap')
  const word = (max: boolean) => (max ? 'larger' : 'smaller')

  /** Compares the key at i with its partner, then moves it up in its heap. The code starts on line `at`. */
  function settle(i: number, at: number) {
    const it = a[i]
    const { key } = it
    const j = partner(i, a.length, (p, q) => a[p].key > a[q].key)
    if (j) {
      const other = a[j]
      h.count('Comparisons')
      h.pair = [it, other]
      paint([it, 'focus'], [other, 'look'])
      const wrong = inMax(i) ? key < other.key : key > other.key
      say(at, `The partner of ${key} in the ${side(inMax(j))} is ${other.key}. The key on the min side must not be larger. ${wrong ? 'It is, so they must trade places.' : 'That is right, so both stay.'}`)
      if (wrong) {
        h.swap(i, j)
        i = j
        paint([it, 'focus'], [other, 'move'])
        say(at + 1, `Swap them. ${key} is in the ${side(inMax(i))} now.`)
      }
      h.pair = undefined
    }
    const max = inMax(i)
    while (i > 2) {
      const p = up(i)
      const above = a[p]
      h.count('Comparisons')
      paint([it, 'focus'], [above, 'look'])
      const better = max ? key > above.key : key < above.key
      say(at + 2, `This is the ${side(max)}. Is ${key} ${word(max)} than its parent ${above.key}? ${better ? 'Yes, so they must trade places.' : `No, so ${key} can stay here.`}`)
      if (!better) break
      h.swap(i, p)
      i = p
      paint([it, 'focus'], [above, 'move'])
      say(at + 3, `Swap them. ${key} goes up to position ${i}.`)
    }
    paint([it, 'done'])
  }
  const ends = () => (h.size() > 1 ? `The smallest key is ${a[1].key}, and the largest is ${a[2].key}.` : `${a[1].key} is the only key.`)

  function take(max: boolean) {
    if (!h.size()) return say(1, underflow)
    let i = max && h.size() > 1 ? 2 : 1
    const out = a[i]
    paint([out, 'done'])
    say(2, max && i === 1 ? `${out.key} is the only key, so it is the largest one too.` : `The ${max ? 'largest' : 'smallest'} key is always at the root of the ${side(max)}: ${out.key}. Remove it.`)
    const x = a.pop()!
    if (x === out) {
      h.gone = out
      paint()
      return say(11, `The answer is ${out.key}. ${h.size() ? ends() : 'The deap is empty now.'}`)
    }
    // Until the end the last key stays in the empty place, because a list has no holes.
    a[i] = x
    h.gone = out
    paint([x, 'focus'])
    say(3, `Take the last key, ${x.key}, out of the list. It looks for a new place, and starts where ${out.key} was.`)
    for (let kids = h.kids(i); kids.length; kids = h.kids(i)) {
      const m = kids.length > 1 && (max ? a[kids[1]].key > a[kids[0]].key : a[kids[1]].key < a[kids[0]].key) ? kids[1] : kids[0]
      const child = a[m]
      if (kids.length > 1) h.count('Comparisons')
      h.swap(i, m)
      i = m
      paint([x, 'focus'], [child, 'move'])
      say(5, `${child.key} is the ${kids.length > 1 ? `${word(max)} child` : 'only child'}, so it moves up. ${x.key} goes down with the empty place, to position ${i}.`)
    }
    paint([x, 'focus'])
    say(6, `This place has no children, so put ${x.key} here. Then go on as in insert.`)
    settle(i, 7)
    paint()
    say(11, `The answer is ${out.key}. ${ends()}`)
  }

  return h.play(ops, {
    insert(key) {
      const it = h.make(key)
      const i = a.push(it) - 1
      paint([it, 'focus'])
      say(1, i > 1 ? `Put ${key} in the first free place, position ${i}. It belongs to the ${side(inMax(i))}${inMax(i) ? ', shown by the rings' : ''}.` : `The deap is empty, so ${key} goes to position 1. Position 0 always stays empty.`)
      settle(i, 2)
      say(4, `Done. ${ends()}`)
    },
    take: () => take(false),
    takeMax: () => take(true),
  })
}

function draw(s: HeapState, box: Box): Shape[] {
  const out = drawListHeap(s, box)
  const at = (slot: number) => out.find(o => o.id === s.nodes.find(n => n.id === String(slot))?.key)
  const [root, l, r] = [0, 1, 2].map(at)
  if (root && l) out.push(words('min', 'min heap', l.x - 14, root.y))
  if (root && r) out.push(words('max', 'max heap', r.x + 14, root.y))
  return out
}

const settleCode = ['  if key and its partner are out of order', '    swap them', '  while key and its parent are out of order', '    swap them']
const code = (max: boolean) => [
  `remove${max ? 'Largest' : 'Smallest'}()`,
  '  if the deap is empty, return underflow',
  `  answer = root of the ${max ? 'max' : 'min'} heap`,
  '  key = the last key, taken out',
  '  while the empty place has a child',
  `    move the ${max ? 'larger' : 'smaller'} child up`,
  '  put key in the empty place',
  ...settleCode,
  '  return answer',
]
const topic: Topic<OpsInput, HeapState> = {
  slug: 'deap',
  title: 'Deap',
  input: heapInput,
  ops: { ...twoEndedOps, word: 'deap' },
  start: { ops: inserts(5, 45, 10, 8, 25, 40, 15, 19, 9, 30, 20, 4) },
  legend: [['focus', 'This key'], ['look', 'Compared'], ['move', 'Just moved'], ['done', 'Result'], ['ink', 'Ring: max heap']],
  pseudo: codeFor({ insert: ['insert(key)', '  put key at the end of the list', ...settleCode], take: code(false), takeMax: code(true) }, 'insert'),
  tall: true,
  run,
  draw,
}
export default topic
