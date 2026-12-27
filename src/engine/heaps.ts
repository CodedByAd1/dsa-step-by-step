import type { Bar } from './bars.ts'
import { codeFor } from './lists.ts'
import { drawListAndTree } from './listtree.ts'
import { replay } from './record.ts'
import { heapNodes, type TreeDot } from './tree.ts'
import type { Action, Box, Op, OpsInput, Shape, Tone, Topic } from './types.ts'

/** One key. It keeps its id, so that equal keys can be told apart. */
export interface Item { id: number; key: number }

const insert: Action = { op: 'insert', label: 'Insert', takes: 'key', adds: true }
const take: Action = { op: 'take', label: 'Remove smallest' }
/** Equal keys are allowed, so every one of them takes room. */
function full(ops: Op<any>[], _key: any, max: number) {
  let n = 0
  for (const [op] of ops) n = op === 'insert' ? n + 1 : op.startsWith('take') ? Math.max(0, n - 1) : n
  return n >= max
}
const second: [string, number, number] = ['New key', 1, 99]
export const mergeOps = { word: 'heap', actions: [insert, take], full }
export const heapOps = { ...mergeOps, second, actions: [insert, take, { op: 'lower', label: 'Lower key', takes: 'place' as const }] }
export const maxOps = { ...mergeOps, second, actions: [insert, { ...take, label: 'Remove largest' }, { op: 'lower', label: 'Raise key', takes: 'place' as const }] }
export const twoEndedOps = { ...mergeOps, actions: [insert, take, { op: 'takeMax', label: 'Remove largest' }] }
export const heapInput = { kind: 'ops' as const, min: 1, max: 31, phoneMax: 15, pairMax: 20 }
export const inserts = (...keys: number[]) => keys.map((k): Op => ['insert', k])
export const heapLegend: [Tone, string][] = [['focus', 'Looking for its place'], ['look', 'Being compared'], ['move', 'Just moved'], ['done', 'Result']]
export const underflow = 'The heap is empty, so there is nothing to remove. This is called underflow.'
export const words = (id: string, text: string, x: number, y: number, tone: Tone = 'soft', size = 12): Shape => ({ id, kind: 'text', x, y, tone, text, size })

/** What the pages about heaps share: colours, counts, and the key that has just been removed. */
export function bench<S>(names: string[], picture: () => S) {
  let counts: Record<string, number> = {}
  let made = 0
  const tones = new Map<number, Tone>()
  const rec: ReturnType<typeof replay<S & { gone: Item | null }>> = replay(() => counts, () => ({ ...picture(), gone: b.gone }))
  const b = {
    gone: null as Item | null,
    make: (key: number): Item => ({ id: made++, key }),
    tone: (i: Item): Tone => tones.get(i.id) ?? 'idle',
    count(name: string, by = 1) { counts[name] += by },
    counts: () => counts,
    /** These colours stay until the next call. */
    paint(...now: [Item | null | undefined, Tone][]) {
      tones.clear()
      for (const [i, tone] of now) if (i) tones.set(i.id, tone)
    },
    say: rec.say,
    play(ops: Op[], actions: Record<string, (key: number, place: number) => void>) {
      counts = Object.fromEntries(names.map(n => [n, 0]))
      if (!ops.length) rec.say(0, 'The heap is empty. Insert a key to begin.')
      return rec.run(ops, actions, () => {
        for (const n of names) counts[n] = 0
        tones.clear()
        b.gone = null
      })
    },
  }
  return b
}

// ---- Heaps in a list ----

export interface HeapState { bars: Bar[]; nodes: TreeDot[]; gone: Item | null; /** This many positions at the start stay empty. */ first: number; /** Two keys joined by a dashed line. */ pair?: [number, number] }

/** A heap in a list. The children of position i start at d * i + 1. `circled` marks a second kind of position. */
export function listHeap({ first = 0, d = 2, circled }: { first?: number; d?: number; circled?: (i: number) => boolean } = {}) {
  const a: Item[] = []
  a.length = first
  const b = bench(['Comparisons', 'Swaps'], (): Omit<HeapState, 'gone'> => {
    const bars = a.flatMap((it, slot): Bar[] => [{ id: it.id, v: it.key, slot, lane: 0, tone: b.tone(it) }])
    const hole: Bar[] = first && bars.length ? [{ id: -1, v: 0, slot: 0, lane: 0, tone: 'line' }] : []
    const nodes = heapNodes([...hole, ...bars], a.length, d).map((n): TreeDot => (hole.length && n.id === '0' ? { ...n, text: '', empty: true } : circled?.(Number(n.id)) ? { ...n, ring: 'ink' } : n))
    return { bars, nodes, first, pair: h.pair && [h.pair[0].id, h.pair[1].id] }
  })
  const h = Object.assign(b, {
    a,
    pair: undefined as [Item, Item] | undefined,
    up: (i: number) => Math.floor((i - 1) / d),
    size: () => a.length - first,
    kids: (i: number) => Array.from({ length: d }, (_, c) => d * i + 1 + c).filter(c => c < a.length),
    swap(i: number, j: number) {
      ;[a[i], a[j]] = [a[j], a[i]]
      b.count('Swaps')
    },
  })
  return h
}
export type ListHeap = ReturnType<typeof listHeap>

export function drawListHeap(s: HeapState, box: Box): Shape[] {
  const n = s.bars.length && s.bars.length + s.first
  const out = n ? drawListAndTree(s.bars, s.nodes, box, n) : []
  if (s.pair) {
    const [p, q] = s.pair.map(id => out.find(o => o.id === `n:${id}`)!)
    out.unshift({ id: 'pair', kind: 'line', x: p.x, y: p.y, x2: q.x, y2: q.y, tone: 'focus', width: 2.5, dash: true })
  }
  if (!s.gone) return out
  const gone = drawGone(s.gone, box.w, box.h > 200 ? 62 : 48, box.h > 200 ? 15 : 11)
  // On a phone's Compare page the word would touch the tree.
  return [...out, ...(box.h < 200 && box.w < 400 ? gone.slice(0, 1) : gone)]
}
/** The key that was removed waits at the right edge. */
export const drawGone = (i: Item, w: number, y: number, r: number): Shape[] => [
  { id: `n:${i.id}`, kind: 'dot', x: w - r - 6, y, r, tone: 'done', text: String(i.key), size: Math.min(15, r) },
  words('gone', 'removed', w - 26, y + r + 9),
]

/** The ordinary heap: smallest or largest key on top, and d children below each node. */
export function plainHeap({ max = false, d = 2, ...page }: { max?: boolean; d?: number } & Pick<Topic<OpsInput>, 'slug' | 'title' | 'start'>): Topic<OpsInput, HeapState> {
  const [less, least, lower] = max ? ['larger', 'largest', 'raise'] : ['smaller', 'smallest', 'lower']
  const better = (x: Item, y: Item) => (max ? x.key > y.key : x.key < y.key)
  const Least = least[0].toUpperCase() + least.slice(1)

  function run({ ops }: OpsInput) {
    const h = listHeap({ d })
    const { a, say, paint } = h
    /** Moves a[i] up. The loop is on `line`, and the swap on the next line. */
    function climb(i: number, line: number) {
      const it = a[i]
      while (i > 0) {
        const p = h.up(i)
        const above = a[p]
        h.count('Comparisons')
        paint([it, 'focus'], [above, 'look'])
        if (!better(it, above)) {
          say(line, `Is ${it.key} ${less} than its parent ${above.key}? No, so ${it.key} can stay here.`)
          break
        }
        say(line, `Is ${it.key} ${less} than its parent ${above.key}? Yes, so they must trade places.`)
        h.swap(i, p)
        i = p
        paint([it, 'focus'], [above, 'move'])
        say(line + 1, `Swap them. ${it.key} goes up to position ${i}, and ${above.key} goes down.${i ? '' : ` ${it.key} is at the root now.`}`)
      }
      paint([it, 'done'])
    }
    return h.play(ops, {
      insert(key) {
        const it = h.make(key)
        const i = a.push(it) - 1
        paint([it, 'focus'])
        say(1, i ? `Put ${key} in the first free place, position ${i}. Its parent is ${a[h.up(i)].key}, at position ${h.up(i)}.` : `The heap is empty, so ${key} goes to position 0 and is the root.`)
        climb(i, 2)
        say(2, `Done. Every parent is ${max ? 'greater than or equal to' : 'less than or equal to'} its children, so the ${least} key, ${a[0].key}, is at the root.`)
      },
      take() {
        if (!a.length) return say(1, underflow)
        const top = a[0]
        paint([top, 'done'])
        say(2, `The ${least} key is always at the root: ${top.key}. Remove it.`)
        const it = a.pop()!
        h.gone = top
        if (!a.length) return say(6, `${top.key} was the only key, so the heap is empty now.`)
        a[0] = it
        paint([it, 'focus'])
        say(3, `The root is empty now. Move the last key, ${it.key}, up there, so that the list has no gap.`)
        for (let i = 0; ;) {
          const kids = h.kids(i)
          if (!kids.length) break
          const best = kids.reduce((x, y) => (better(a[y], a[x]) ? y : x))
          const child = a[best]
          h.count('Comparisons', kids.length)
          paint([it, 'focus'], ...kids.map((c): [Item, Tone] => [a[c], 'look']))
          const which = kids.length === 1 ? `${it.key} has one child, ${child.key}.` : `The children of ${it.key} are ${kids.map(c => a[c].key).join(', ')}. The ${least} is ${child.key}.`
          if (!better(child, it)) {
            say(4, `${which} It is not ${less} than ${it.key}, so ${it.key} can stay here.`)
            break
          }
          say(4, `${which} It is ${less} than ${it.key}, so it must go up.`)
          h.swap(i, best)
          i = best
          paint([it, 'focus'], [child, 'move'])
          say(5, `Swap ${it.key} and ${child.key}. ${it.key} goes one level down, to position ${i}.`)
        }
        paint()
        say(6, `The answer is ${top.key}. The next ${least} key, ${a[0].key}, is at the root now.`)
      },
      lower(key, next) {
        const i = a.findIndex(it => it.key === key)
        if (i < 0) return say(1, `${key} is not in the heap, so there is nothing to ${lower}.`)
        paint([a[i], 'focus'])
        say(1, `${key} is at position ${i}. A real program keeps a note of where each key is, because a heap is bad at searching.`)
        if (max ? next <= key : next >= key) return say(2, `${next} is not ${less} than ${key}. This operation can only ${lower} a key, so nothing changes.`)
        a[i].key = next
        say(2, `Change ${key} to ${next}. It still fits above its children, but perhaps not below its parent.`)
        climb(i, 3)
        say(3, `Done. ${next} is at position ${a.findIndex(it => it.key === next)}, and the root is ${a[0].key}.`)
      },
    })
  }
  const kids = d > 2 ? `${least} child` : `${less} child`
  return {
    ...page,
    input: heapInput,
    ops: max ? maxOps : heapOps,
    legend: heapLegend,
    pseudo: codeFor({
      insert: ['insert(key)', '  put key at the end of the list', `  while key is ${less} than its parent`, '    swap them'],
      take: [`remove${Least}()`, '  if the heap is empty, return underflow', '  answer = a[0]', '  move the last key to a[0]', `  while a child is ${less} than it`, `    swap it with its ${kids}`, '  return answer'],
      lower: [`${lower}Key(key, new)`, '  i = position of key', '  a[i] = new', `  while a[i] is ${less} than its parent`, '    swap them'],
    }, 'insert'),
    tall: true,
    run,
    draw: drawListHeap,
  }
}
