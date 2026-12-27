import type { OpsInput, Topic } from '../../engine/types.ts'
import { drawListHeap, heapInput, type HeapState, inserts, listHeap, twoEndedOps, underflow } from '../../engine/heaps.ts'
import { codeFor } from '../../engine/lists.ts'

/** The levels take turns: 0, 2 and 4 are min levels, 1 and 3 are max levels. */
const onMax = (i: number) => Math.floor(Math.log2(i + 1)) % 2 === 1

function run({ ops }: OpsInput) {
  const h = listHeap({ circled: onMax })
  const { a, say, paint, up } = h
  const less = (i: number, j: number, max: boolean) => (max ? a[i].key > a[j].key : a[i].key < a[j].key)
  const word = (max: boolean) => (max ? 'larger' : 'smaller')

  function take(max: boolean) {
    if (!a.length) return say(1, underflow)
    const least = max ? 'largest' : 'smallest'
    let i = max && a.length > 1 ? (a.length > 2 && a[2].key > a[1].key ? 2 : 1) : 0
    if (max && a.length > 2) h.count('Comparisons')
    const out = a[i]
    if (max && a.length > 2) {
      paint([a[1], 'look'], [a[2], 'look'])
      say(2, `The largest key is one of the two children of the root, ${a[1].key} and ${a[2].key}. It is ${out.key}. Remove it.`)
    } else {
      paint([out, 'done'])
      say(2, max && !i ? `${out.key} is the only key, so it is the largest one too. Remove it.` : `The ${least} key is at ${i ? 'position 1, the only child of the root' : 'the root'}: ${out.key}. Remove it.`)
    }
    const x = a.pop()!
    h.gone = out
    if (x === out) {
      paint()
      return say(8, `The answer is ${out.key}. ${a.length ? 'It was the last key of the list, so nothing has to move.' : 'The heap is empty now.'}`)
    }
    a[i] = x
    paint([x, 'focus'])
    say(3, `Move the last key, ${x.key}, into the empty place at position ${i}.`)
    let it = x
    for (;;) {
      const kids = h.kids(i)
      if (!kids.length) break
      const grand = kids.flatMap(h.kids)
      const near = [...grand, ...kids]
      const m = near.reduce((p, q) => (less(q, p, max) ? q : p))
      h.count('Comparisons', near.length)
      const best = a[m]
      paint([it, 'focus'], ...near.map((j): [typeof it, 'look'] => [a[j], 'look']))
      const seen = `Look at the children${grand.length ? ' and grandchildren' : ''} of ${it.key}. The ${least} is ${best.key}`
      if (!less(m, i, max)) {
        say(5, `${seen}. It is not ${word(max)} than ${it.key}, so ${it.key} can stay here.`)
        break
      }
      say(5, `${seen}, and it is ${word(max)} than ${it.key}, so it must go up.`)
      h.swap(i, m)
      paint([it, 'focus'], [best, 'move'])
      say(6, `Swap ${it.key} and ${best.key}. ${it.key} is at position ${m} now.`)
      i = m
      if (kids.includes(m)) break
      const p = up(i)
      h.count('Comparisons')
      if (less(p, i, max)) {
        const parent = a[p]
        paint([it, 'focus'], [parent, 'look'])
        say(7, `${it.key} is ${word(!max)} than its new parent ${parent.key}, which is on a ${max ? 'min' : 'max'} level. That is the wrong order.`)
        h.swap(i, p)
        it = parent
        paint([it, 'focus'], [a[p], 'move'])
        say(7, `Swap them. Now go on with ${it.key}.`)
      }
    }
    paint()
    say(8, `The answer is ${out.key}. ${a.length > 1 ? `The smallest key left is ${a[0].key}, and the largest is ${Math.max(a[1].key, a[2]?.key ?? 0)}.` : `Only ${a[0].key} is left.`}`)
  }

  return h.play(ops, {
    insert(key) {
      const it = h.make(key)
      let i = a.push(it) - 1
      paint([it, 'focus'])
      say(1, i ? `Put ${key} in the first free place, position ${i}. This is a ${onMax(i) ? 'max' : 'min'} level${onMax(i) ? ', shown by the ring' : ''}.` : `The heap is empty, so ${key} goes to position 0 and is the root.`)
      if (i) {
        const p = up(i)
        const above = a[p]
        const wrong = less(i, p, !onMax(i))
        h.count('Comparisons')
        paint([it, 'focus'], [above, 'look'])
        const rule = `On a ${onMax(i) ? 'max' : 'min'} level a key must not be ${word(!onMax(i))} than its parent ${above.key}.`
        say(2, `${rule} ${key} is ${wrong ? `${word(!onMax(i))}, so it is on the wrong kind of level.` : 'fine, so it stays on this kind of level.'}`)
        if (wrong) {
          h.swap(i, p)
          i = p
          paint([it, 'focus'], [above, 'move'])
          say(3, `Swap them. ${key} is on a ${onMax(i) ? 'max' : 'min'} level now, at position ${i}.`)
        }
        const max = onMax(i)
        while (i > 2) {
          const g = up(up(i))
          const old = a[g]
          h.count('Comparisons')
          paint([it, 'focus'], [old, 'look'])
          const better = less(i, g, max)
          say(4, `The next ${max ? 'max' : 'min'} level up is two levels higher. Is ${key} ${word(max)} than its grandparent ${old.key}? ${better ? 'Yes, so they must trade places.' : `No, so ${key} can stay here.`}`)
          if (!better) break
          h.swap(i, g)
          i = g
          paint([it, 'focus'], [old, 'move'])
          say(5, `Swap them. ${key} goes up two levels, to position ${i}.`)
        }
      }
      paint([it, 'done'])
      say(4, a.length > 1 ? `Done. The smallest key, ${a[0].key}, is at the root, and the largest, ${Math.max(a[1].key, a[2]?.key ?? 0)}, is right below it.` : `Done. ${key} is the smallest and the largest key.`)
    },
    take: () => take(false),
    takeMax: () => take(true),
  })
}

const code = (max: boolean) => [
  `remove${max ? 'Largest' : 'Smallest'}()`,
  '  if the heap is empty, return underflow',
  `  answer = ${max ? 'the larger child of a[0]' : 'a[0]'}`,
  '  put the last key x in its place',
  '  while x has a child',
  `    m = ${max ? 'largest' : 'smallest'} child or grandchild`,
  `    if m is ${max ? 'larger' : 'smaller'} than x, swap, else stop`,
  `    if x ${max ? '<' : '>'} its new parent, swap them`,
  '  return answer',
]
const topic: Topic<OpsInput, HeapState> = {
  slug: 'min-max-heap',
  title: 'Min-max heap',
  input: heapInput,
  ops: twoEndedOps,
  start: { ops: inserts(8, 71, 65, 24, 31, 19, 40, 58, 46, 62, 35, 28, 12, 80) },
  legend: [['focus', 'This key'], ['look', 'Compared'], ['move', 'Just moved'], ['done', 'Result'], ['ink', 'Ring: max level']],
  pseudo: codeFor({
    insert: [
      'insert(key)',
      '  put key at the end of the list',
      '  if key and its parent are out of order',
      '    swap them',
      '  while key beats its grandparent',
      '    swap them',
      '',
      'beats: smaller on a min level,',
      '       larger on a max level',
    ],
    take: code(false),
    takeMax: code(true),
  }, 'insert'),
  tall: true,
  run,
  draw: drawListHeap,
}
export default topic
