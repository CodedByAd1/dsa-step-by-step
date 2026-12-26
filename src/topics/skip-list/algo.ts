import type { Box, OpsInput, Shape, Tone, Topic } from '../../engine/types.ts'
import { codeFor } from '../../engine/lists.ts'
import { plural, replay } from '../../engine/record.ts'
import { chance } from '../../engine/random.ts'
import { inserts, treeInput, treeOps } from '../../engine/searchtree.ts'

const LEVELS = 4
/** Flips a coin until it shows tails. A key always gets the same flips, so that going back a step never changes the list. */
export const heightOf = (key: number) => 1 + [1 / 2, 3 / 4, 7 / 8].filter(p => chance(key + 300) >= p).length

interface Node { key: number; next: (Node | null)[] }
interface State {
  towers: { key: number; height: number; tone: Tone }[]
  /** Links by the key they start from (0 is the head) and their level. */
  links: { from: number; to: number | null; level: number; tone?: Tone }[]
  /** Levels in use. */
  high: number
}

function run({ ops }: OpsInput) {
  const head: Node = { key: 0, next: Array(LEVELS).fill(null) }
  let comparisons = 0
  let tones = new Map<Node, Tone>()
  const links = new Map<string, Tone>()
  const all = () => {
    const out: Node[] = []
    for (let n = head.next[0]; n; n = n.next[0]) out.push(n)
    return out
  }
  const high = () => Math.max(1, head.next.filter(Boolean).length)
  const { say, run: replayAll } = replay(() => ({ Comparisons: comparisons }), (): State => ({
    towers: all().map(n => ({ key: n.key, height: n.next.length, tone: tones.get(n) ?? 'idle' })),
    links: [head, ...all()].flatMap(n => n.next.map((to, level) => ({ from: n.key, to: to?.key ?? null, level, tone: links.get(`${n.key}:${level}`) }))),
    high: high(),
  }))
  const paint = (...parts: [Node | null | undefined, Tone][]) => { tones = new Map(parts.flatMap(([n, tone]) => (n ? [[n, tone] as const] : []))) }
  const name = (n: Node) => (n === head ? 'the head' : String(n.key))

  /** Goes right while the next key is smaller, else down. Returns the last node before key on every level. */
  function walk(key: number, right: number, down: number) {
    const last: Node[] = Array(LEVELS).fill(head)
    let node = head
    for (let level = high() - 1; level >= 0; level--) {
      for (;;) {
        const next: Node | null = node.next[level]
        const at = `${node.key}:${level}`
        if (next) comparisons++
        links.set(at, 'look')
        paint([node, 'look'], [next, next && next.key < key ? 'focus' : 'look'])
        if (next && next.key < key) {
          say(right, `Level ${level + 1}: the next key after ${name(node)} is ${next.key}, and it is smaller than ${key}. Go right to ${next.key}.`)
          links.set(at, 'focus')
          node = next
          continue
        }
        const stop = !next ? `Level ${level + 1}: nothing comes after ${name(node)}.` : `Level ${level + 1}: the next key after ${name(node)} is ${next.key}, which is ${next.key === key ? `${key} itself` : `larger than ${key}`}.`
        say(down, `${stop} ${level ? 'Go down one level.' : 'This is the lowest level, so the search ends here.'}`)
        links.delete(at)
        break
      }
      last[level] = node
    }
    const hit = node.next[0]
    return { last, hit: hit?.key === key ? hit : null }
  }

  if (!ops.length) say(0, 'The list is empty. Insert a key to begin.')
  const verbs: Record<string, string> = { insert: 'Insert', delete: 'Delete', search: 'Search for' }
  const start = (op: string, act: (key: number) => void) => [op, (key: number) => {
    say(0, `${verbs[op]} ${key}. Start at the head, on the highest level in use.`)
    act(key)
  }] as const
  return replayAll(ops, Object.fromEntries([
    start('search', key => {
      const { hit } = walk(key, 4, 5)
      paint([hit, 'done'])
      say(6, hit ? `The next key is ${key}, so it is found after ${plural(comparisons, 'comparison')}.` : `${key} is not the next key, so it is not in the list. That took ${plural(comparisons, 'comparison')}.`)
    }),
    start('insert', key => {
      const { last, hit } = walk(key, 1, 1)
      if (hit) {
        paint([hit, 'done'])
        return say(1, `${key} is already in the list, so nothing changes.`)
      }
      const tall = heightOf(key)
      paint(...last.slice(0, tall).map(n => [n, 'look'] as [Node, Tone]))
      say(2, `How tall should ${key} be? Flip a coin until it shows tails: ${'heads, '.repeat(tall - 1)}${tall === LEVELS ? 'and that is the most allowed' : 'tails'}. So ${key} gets ${plural(tall, 'level')}.`)
      const node: Node = { key, next: [] }
      for (let level = 0; level < tall; level++) {
        node.next.push(last[level].next[level])
        last[level].next[level] = node
        links.set(`${last[level].key}:${level}`, 'move')
        links.set(`${key}:${level}`, 'move')
      }
      paint([node, 'move'])
      say(4, `Link ${key} in on ${tall > 1 ? `each of its ${tall} levels` : 'level 1'}, between ${name(last[0])} and ${node.next[0]?.key ?? 'the end'}. No other key has to move.`)
      links.clear()
      paint([node, 'done'])
      say(0, `${key} is in the list. About half of the keys reach level 2, a quarter reach level 3, and so on.`)
    }),
    start('delete', key => {
      const { last, hit } = walk(key, 1, 1)
      if (!hit) {
        paint()
        return say(1, `${key} is not in the list, so there is nothing to delete.`)
      }
      hit.next.forEach((_, level) => links.set(`${last[level].key}:${level}`, 'move'))
      paint([hit, 'move'])
      say(2, `Found ${key}. It has ${plural(hit.next.length, 'level')}, so ${plural(hit.next.length, 'link')} must change.`)
      hit.next.forEach((next, level) => { last[level].next[level] = next })
      paint()
      say(3, `On each level, the link before ${key} now skips it. ${key} is gone, and no other key moved.`)
    }),
  ]), () => {
    comparisons = 0
    paint()
    links.clear()
  })
}

function draw(s: State, box: Box): Shape[] {
  const n = s.towers.length
  const u = Math.min(60, (box.w - 8) / (n + 2))
  const wide = u * 0.62
  const step = Math.min(46, (box.h - 26) / LEVELS)
  const base = (box.h + step * LEVELS - 14) / 2
  const x = (i: number) => (box.w - u * (n + 2)) / 2 + (i + 0.5) * u
  const y = (level: number) => base - (level + 0.5) * step
  const column = new Map([[0, 0], ...s.towers.map((t, i) => [t.key, i + 1] as const)])
  const size = Math.min(16, wide * 0.62)
  const out: Shape[] = []
  for (const l of s.links) {
    if (l.from === 0 && l.level >= s.high) continue
    const to = l.to === null ? n + 1 : column.get(l.to)!
    out.push({ id: `l:${l.from}:${l.level}`, kind: 'line', x: x(column.get(l.from)!) + wide / 2, y: y(l.level), x2: x(to) - wide / 2 - 1, y2: y(l.level), tone: l.tone ?? 'soft', width: l.tone ? 4 : 2, arrow: true })
  }
  for (let level = 0; level < LEVELS; level++) {
    const used = level < s.high
    out.push({ id: `h:${level}`, kind: 'box', x: x(0), y: y(level), w: wide, h: step - 2, r: 3, tone: used ? 'soft' : 'dim', text: String(level + 1), size })
    out.push({ id: `z:${level}`, kind: 'box', x: x(n + 1), y: y(level), w: wide, h: step - 2, r: 3, tone: 'dim' })
  }
  for (const [i, t] of s.towers.entries()) {
    const tall = t.height * step - 2
    out.push({ id: `t:${t.key}`, kind: 'box', x: x(i + 1), y: base - tall / 2 - 1, w: wide, h: tall, r: 4, tone: t.tone })
    out.push({ id: `n:${t.key}`, kind: 'box', x: x(i + 1), y: y(0), w: wide, h: step - 2, r: 4, tone: t.tone, text: String(t.key), size })
  }
  const label = Math.min(12.5, u * 0.42)
  out.push({ id: 'head', kind: 'text', x: x(0), y: base + 10, tone: 'ink', text: 'head', size: label }, { id: 'null', kind: 'text', x: x(n + 1), y: base + 10, tone: 'soft', text: 'null', size: label })
  return out
}

const topic: Topic<OpsInput, State> = {
  slug: 'skip-list',
  title: 'Skip list',
  input: { ...treeInput, max: 24, phoneMax: 12, pairMax: 15 },
  ops: { ...treeOps, word: 'list' },
  start: { ops: [...inserts(50, 25, 75, 15, 35, 60, 90, 30, 40), ['search', 60]] },
  legend: [['look', 'Being compared'], ['focus', 'The way so far'], ['move', 'New, or being removed'], ['done', 'Result']],
  pseudo: codeFor({
    search: ['search(key)', '  node = head', '  for each level, from the top down', '    while the next key < key', '      node = next node on this level', '    go down one level', '  return whether the next node has key'],
    insert: ['insert(key)', '  find the last node before key, per level', '  height = coin flips until tails', '  for each level up to height', '    link the new node in after that node'],
    delete: ['delete(key)', '  find the last node before key, per level', '  for each level of the node with key', '    the link before it skips it'],
  }, 'insert'),
  run,
  draw,
}
export default topic
