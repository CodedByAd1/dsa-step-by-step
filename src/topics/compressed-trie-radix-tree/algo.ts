import type { Box, OpsInput, Shape, Tone, Topic } from '../../engine/types.ts'
import { codeFor } from '../../engine/lists.ts'
import { plural } from '../../engine/record.ts'
import { drawWord, notWhole, quote, TOP, wordInput, wordLegend, wordList, wordOps, wordStart, type WordState, wordTree } from '../../engine/words.ts'

interface Node { id: number; label: string; kids: Node[]; end: boolean; up: Node | null }
interface Pill { id: string; label: string; depth: number; parent?: string; tone: Tone; edge: boolean; end: boolean }

const shared = (a: string, b: string) => {
  let n = 0
  while (n < a.length && a[n] === b[n]) n++
  return n
}

function run({ ops }: OpsInput<string>) {
  let ids = 0
  const make = (label: string, up: Node | null, end = false): Node => ({ id: ids++, label, kids: [], end, up })
  const root = make('', null)
  const count = (n: Node): number => n.kids.reduce((sum, k) => sum + count(k), 1)
  const t = wordTree((): Pill[] => {
    const visit = (n: Node, depth: number): Pill[] => [
      { id: String(n.id), label: n.label, depth, parent: n.up ? String(n.up.id) : undefined, tone: t.tones.get(n) ?? 'idle', edge: t.edges.has(n), end: n.end },
      ...n.kids.flatMap(k => visit(k, depth + 1)),
    ]
    return visit(root, 0)
  }, () => count(root) - 1)
  const hang = (kid: Node, up: Node) => {
    kid.up = up
    up.kids = [...up.kids.filter(k => k !== kid), kid].sort((a, b) => (a.label < b.label ? -1 : 1))
  }
  const name = (n: Node) => (n === root ? 'the root' : quote(n.label))
  const below = (n: Node, start: string): string[] => [...(n.end ? [start] : []), ...n.kids.flatMap(k => below(k, start + k.label))]
  /** Follows whole labels as far as they fit. `kid` is the label that fits only in part. */
  const follow = (word: string, line: number) => {
    let node = root
    for (;;) {
      const rest = word.slice(t.at)
      const kid = rest ? node.kids.find(k => k.label[0] === rest[0]) : undefined
      const fits = kid ? shared(kid.label, rest) : 0
      if (!kid || fits < kid.label.length) return { node, kid, fits, rest }
      t.visit()
      t.at += fits
      t.edges.add(kid)
      t.paint([kid, 'look'])
      t.say(line, `${quote(rest)} begins with ${quote(kid.label)}, so follow that link. ${rest.length > fits ? `${quote(rest.slice(fits))} is left.` : 'Nothing is left.'}`)
      node = kid
    }
  }
  const lost = (word: string, node: Node, kid: Node | undefined, rest: string) => {
    t.paint([node, 'look'], [kid, 'move'])
    return kid?.label.startsWith(rest) ? `${quote(rest)} is only the start of ${quote(kid.label)}, and no word ends in the middle of a node. So ${quote(word)} is not in the tree.`
      : kid ? `The word needs ${quote(rest)} next, but the only link that begins with ${quote(rest[0])} says ${quote(kid.label)}. So ${quote(word)} is not in the tree.`
      : `No link below ${name(node)} begins with ${quote(rest[0])}, so ${quote(word)} is not in the tree.`
  }

  return t.play(ops, {
    insert(word) {
      const { node, kid, fits, rest } = follow(word, 1)
      if (!rest) {
        const known = node.end
        node.end = true
        t.paint([node, 'done'])
        return t.say(2, known ? `A word already ends here, so ${quote(word)} was in the tree before.` : `Every letter is used. Mark this node, because a word ends here. No new node is needed.`)
      }
      if (!kid) {
        const fresh = make(rest, node, true)
        hang(fresh, node)
        t.at = word.length
        t.edges.add(fresh)
        t.paint([fresh, 'done'])
        return t.say(3, `No link below ${name(node)} begins with ${quote(rest[0])}. So one new node takes all of ${quote(rest)}, and a word ends there.`)
      }
      t.visit()
      t.paint([kid, 'look'])
      t.say(4, `${quote(rest)} and ${quote(kid.label)} both begin with ${quote(rest.slice(0, fits))}, and then they differ. So the node must be split.`)
      const top = make(kid.label.slice(0, fits), node)
      node.kids = node.kids.filter(k => k !== kid)
      hang(top, node)
      kid.label = kid.label.slice(fits)
      hang(kid, top)
      t.at += fits
      t.edges.add(top)
      t.paint([top, 'move'], [kid, 'look'])
      t.say(5, `Split it into ${quote(top.label)} and ${quote(kid.label)}. Everything below ${quote(kid.label)} stays where it is.`)
      const left = rest.slice(fits)
      if (left) {
        const fresh = make(left, top, true)
        hang(fresh, top)
        t.at = word.length
        t.edges.add(fresh)
        t.paint([fresh, 'done'])
        t.say(6, `${quote(left)} is left of the word, so it gets a node of its own, and a word ends there.`)
      } else {
        top.end = true
        t.paint([top, 'done'])
        t.say(6, `Nothing is left of the word, so it ends at ${quote(top.label)}.`)
      }
    },
    search(word) {
      const { node, kid, rest } = follow(word, 2)
      if (rest) return t.say(3, lost(word, node, kid, rest))
      t.paint([node, node.end ? 'done' : 'look'])
      t.say(4, node.end ? `Every letter is used, and this node is marked. So ${quote(word)} is in the tree. It took only ${plural(t.edges.size, 'step')}.` : notWhole(word))
    },
    starts(word) {
      const { node, kid, rest } = follow(word, 2)
      if (rest && !kid?.label.startsWith(rest)) return t.say(3, lost(word, node, kid, rest).replace(`${quote(word)} is not in the tree`, `no word starts with ${quote(word)}`))
      const top = rest ? kid! : node
      const all: Node[] = []
      const gather = (n: Node) => {
        all.push(n)
        n.kids.forEach(gather)
      }
      gather(top)
      t.edges.clear()
      t.at = word.length
      t.paint(...all.map(n => [n, 'done'] as [Node, 'done']))
      t.say(4, `Every marked node from here down ends a word that starts with ${quote(word)}: ${wordList(below(top, rest ? word.slice(0, word.length - rest.length) + top.label : word))}.`)
    },
    delete(word) {
      const { node, kid, rest } = follow(word, 1)
      if (rest) return t.say(1, lost(word, node, kid, rest))
      if (!node.end) return t.say(2, `${notWhole(word)} There is nothing to delete.`)
      node.end = false
      t.edges.clear()
      t.paint([node, 'move'])
      t.say(3, `Take away the mark at the end of ${quote(word)}. ${node.kids.length > 1 ? 'Other words still branch here, so the node stays.' : node.kids.length ? 'Only one link is left below this node.' : 'Nothing hangs below this node.'}`)
      let spot: Node = node
      if (!node.kids.length) {
        spot = node.up!
        spot.kids = spot.kids.filter(k => k !== node)
        t.paint([spot, 'look'])
        t.say(4, `No word needs ${quote(node.label)} any more, so remove the node.`)
      }
      if (spot !== root && !spot.end && spot.kids.length === 1) {
        const [only] = spot.kids
        const before = spot.label
        const up = spot.up!
        up.kids = up.kids.filter(k => k !== spot)
        const was = only.label
        only.label = before + was
        hang(only, up)
        t.paint([only, 'done'])
        t.say(5, `${quote(before)} has only one link left, and no word ends there. Join it with ${quote(was)} into ${quote(only.label)}.`)
      }
      t.paint()
      t.say(0, `${quote(word)} is gone, and every other word is still here.`)
    },
  })
}

function draw(s: WordState<Pill>, box: Box): Shape[] {
  const top = box.h < 200 ? 4 : TOP + 4
  const kids = new Map(s.nodes.map(n => [n.id, s.nodes.filter(k => k.parent === n.id)]))
  // Widths are counted in letters, so that long labels get more room.
  const own = (n: Pill) => Math.max(1, n.label.length) + 1.7
  const wide = (n: Pill): number => Math.max(own(n), kids.get(n.id)!.reduce((sum, k) => sum + wide(k), 0))
  const [root] = s.nodes
  const u = Math.min(12, (box.w - 12) / wide(root))
  const levels = Math.max(...s.nodes.map(n => n.depth))
  const h = Math.min(28, u * 2.6, (box.h - top) / (levels + 1) / 1.5)
  const gap = levels ? Math.min(72, (box.h - top - h - 8) / levels) : 0
  const at = new Map<string, { x: number; y: number }>()
  const place = (n: Pill, from: number) => {
    const below = kids.get(n.id)!
    let x = from + (wide(n) - below.reduce((sum, k) => sum + wide(k), 0)) / 2
    for (const k of below) {
      place(k, x)
      x += wide(k)
    }
    const middle = below.length ? (at.get(below[0].id)!.x + at.get(below.at(-1)!.id)!.x) / 2 : from + wide(n) / 2
    at.set(n.id, { x: Math.min(Math.max(middle, from + own(n) / 2), from + wide(n) - own(n) / 2), y: top + h / 2 + 2 + n.depth * gap })
  }
  place(root, 0)
  const left = (box.w - wide(root) * u) / 2
  for (const p of at.values()) p.x = left + p.x * u
  return [
    ...s.nodes.flatMap((n): Shape[] => {
      if (n.parent === undefined) return []
      const [a, b] = [at.get(n.parent)!, at.get(n.id)!]
      return [{ id: `e:${n.id}`, kind: 'line', x: a.x, y: a.y, x2: b.x, y2: b.y, tone: n.edge ? 'focus' : 'line', width: n.edge ? 4 : 2 }]
    }),
    ...s.nodes.flatMap((n): Shape[] => {
      const frame = { kind: 'box' as const, ...at.get(n.id)!, w: (own(n) - 0.6) * u, h, r: h / 2 }
      return [
        { id: `n:${n.id}`, ...frame, tone: n.tone, text: n.label, size: Math.min(17, u * 1.6, h * 0.72) },
        ...(n.end ? [{ id: `r:${n.id}`, ...frame, tone: 'ink' as const, hollow: true, width: 3 }] : []),
      ]
    }),
    ...drawWord(s, box),
  ]
}

const topic: Topic<OpsInput<string>, WordState<Pill>> = {
  slug: 'compressed-trie-radix-tree',
  title: 'Compressed trie',
  input: wordInput,
  ops: wordOps,
  start: wordStart,
  legend: wordLegend,
  pseudo: codeFor({
    insert: ['insert(word)', '  follow the labels while they fit', '  if nothing is left, mark node, return', '  if no label starts alike, add the rest', '  else find where the two texts differ', '    split that node in two', '    add what is left of word'],
    search: ['search(word)', '  node = root', '  follow the labels while they fit', '  if something is left, return no', '  return whether node is marked'],
    starts: ['startsWith(prefix)', '  node = root', '  follow the labels while they fit', '  if the rest does not fit, return none', '  return every marked node below node'],
    delete: ['delete(word)', '  follow the labels of word', '  if node is not marked, return', '  remove the mark', '  if node has no children, remove it', '  if one link is left, join the two labels'],
  }, 'insert'),
  run,
  draw,
}
export default topic
