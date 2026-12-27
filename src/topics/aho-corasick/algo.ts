import type { Box, Shape, Tone, Topic } from '../../engine/types.ts'
import { names } from '../../engine/network.ts'
import { drawPills, type Pill } from '../../engine/pills.ts'
import { plural, recorder } from '../../engine/record.ts'

interface Input { text: string; words: string[] }
interface Node { id: number; letter: string; path: string; depth: number; kids: Node[]; up: Node | null; end: boolean; fail: Node | null }
interface State { text: { text: string; tone: Tone }[]; pills: Pill[]; fails: { from: string; to: string; lit: boolean }[]; says: string }

function run({ text, words }: Input) {
  const root: Node = { id: 0, letter: '', path: '', depth: 0, kids: [], up: null, end: false, fail: null }
  const nodes = [root]
  const tones = new Map<Node, Tone>()
  const edges = new Set<Node>()
  const found: [word: string, place: number][] = []
  let [at, lit]: [number, Node | null] = [-1, null]
  const { step, counts, frames } = recorder(['Steps in the trie', 'Found'], (): State => {
    const pills: Pill[] = []
    const visit = (n: Node) => {
      pills.push({ id: String(n.id), label: n.letter, depth: n.depth, parent: n.up ? String(n.up.id) : undefined, tone: tones.get(n) ?? 'idle', edge: edges.has(n), end: n.end })
      n.kids.forEach(visit)
    }
    visit(root)
    return {
      pills,
      // A link to the root says nothing new, so it is not drawn.
      fails: nodes.filter(n => n.fail && n.fail !== root).map(n => ({ from: String(n.id), to: String(n.fail!.id), lit: n === lit })),
      text: [...text].map((c, i) => ({ text: c, tone: found.some(([w, p]) => i >= p && i < p + w.length && at < 0) ? 'done' : i === at ? 'look' : i < at ? 'dim' : 'idle' })),
      says: found.length ? `found: ${found.map(([w, p]) => `${w} at ${p}`).join(', ')}` : 'found: nothing yet',
    }
  })
  const kid = (n: Node, c: string) => n.kids.find(k => k.letter === c)
  const paint = (...parts: [Node, Tone][]) => {
    tones.clear()
    edges.clear()
    lit = null
    for (const [n, tone] of parts) tones.set(n, tone)
  }
  step(0, `Find ${names(words)} in the text, all in one go. First put the words into one trie, where words that begin alike share their nodes.`)
  for (const word of words) {
    let n = root
    let shared = 0
    paint()
    for (const c of word) {
      let next = kid(n, c)
      if (next) shared++
      else {
        next = { id: nodes.length, letter: c, path: n.path + c, depth: n.depth + 1, kids: [], up: n, end: false, fail: null }
        nodes.push(next)
        n.kids.push(next)
        n.kids.sort((p, q) => (p.letter < q.letter ? -1 : 1))
        tones.set(next, 'move')
      }
      edges.add(next)
      n = next
    }
    n.end = true
    step(1, `Put ${word} into the trie. ${shared === word.length ? 'All its nodes are there already.' : shared ? `It shares ${word.slice(0, shared)} with an earlier word.` : 'It begins below the root.'} The dark ring marks the end of a word.`)
  }

  const first = [...root.kids]
  first.forEach(n => { n.fail = root })
  paint(...first.map((n): [Node, Tone] => [n, 'look']))
  step(2, 'Now add a fallback link to each node. It says where to go on when no letter fits. From the first letters it can only lead to the root.')
  const queue = [...first]
  while (queue.length) {
    const n = queue.shift()!
    for (const k of n.kids) {
      let f = n.fail!
      while (f !== root && !kid(f, k.letter)) f = f.fail!
      k.fail = kid(f, k.letter) ?? root
      queue.push(k)
      paint([k, 'look'], ...(k.fail === root ? [] : [[k.fail, 'focus'] as [Node, Tone]]))
      lit = k
      step(2, k.fail === root ? `This node stands for ${k.path}. No shorter end of it is a path from the root, so its link leads to the root. Such links are not drawn.` : `This node stands for ${k.path}. It ends with ${k.fail.path}, which is also a path from the root. So its fallback link leads there.`)
    }
  }
  const out = (n: Node) => {
    const all: string[] = []
    for (let f: Node | null = n; f && f !== root; f = f.fail) if (f.end) all.push(f.path)
    return all
  }
  paint([root, 'look'])
  step(3, 'The trie is ready. Read the text once, letter by letter, beginning at the root.')
  let n = root
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    at = i
    while (n !== root && !kid(n, c)) {
      counts['Steps in the trie']++
      const from = n
      n = n.fail!
      paint([n, 'look'], [from, 'move'])
      lit = from
      step(5, `There is no ${c} below ${from.path}. Follow the fallback link to ${n === root ? 'the root' : n.path}. The text does not go back.`)
    }
    const next = kid(n, c)
    counts['Steps in the trie']++
    if (next) n = next
    const hits = out(n)
    paint([n, hits.length ? 'done' : 'look'])
    if (next) edges.add(next)
    hits.forEach(w => found.push([w, i + 1 - w.length]))
    counts.Found = found.length
    step(hits.length ? 7 : 6, next ? `${c} fits. The text now ends with ${n.path}.${hits.length ? ` Found ${names(hits.map(w => `${w} at place ${i + 1 - w.length}`))}.${hits.length > 1 ? ' The fallback links lead to the shorter word.' : hits[0] !== n.path ? ' The fallback link leads to it.' : ''}` : ''}` : `No word begins with ${c}, so stay at the root.`)
  }
  at = -1
  paint()
  step(4, `The text was read once. ${found.length ? `Found ${plural(found.length, 'word')}: ${names(found.map(([w, p]) => `${w} at ${p}`))}.` : 'None of the words is in it.'}`)
  return frames
}

function draw(s: State, box: Box): Shape[] {
  const n = s.text.length
  const u = Math.min(32, (box.w - 12) / n)
  const h = Math.min(26, u * 1.05)
  const left = (box.w - n * u) / 2
  const top = 13 + h + 20
  const tree = drawPills(s.pills, { x: 0, y: top, w: box.w, h: box.h - top }, 5)
  const small = Math.min(12.5, (box.w - 8) / (s.says.length * 0.5))
  return [
    ...s.text.flatMap((c, i): Shape[] => [
      { id: `i:${i}`, kind: 'text', x: left + (i + 0.5) * u, y: 7, tone: 'soft', text: String(i), size: Math.min(10.5, u * 0.55) },
      { id: `x:${i}`, kind: 'box', x: left + (i + 0.5) * u, y: 14 + h / 2, w: u - 2, h: h - 2, r: 4, tone: c.tone, text: c.text, size: Math.min(16, u * 0.65) },
    ]),
    { id: 'says', kind: 'text', x: box.w / 2, y: 14 + h + 9, tone: 'soft', text: s.says, size: small },
    ...tree.shapes,
    ...s.fails.map(({ from, to, lit }): Shape => {
      const [a, b] = [tree.at.get(from)!, tree.at.get(to)!]
      const d = Math.hypot(b.x - a.x, b.y - a.y) || 1
      const cut = (tree.h / 2 + 2) / d
      return { id: `f:${from}`, kind: 'line', x: a.x + (b.x - a.x) * cut, y: a.y + (b.y - a.y) * cut, x2: b.x - (b.x - a.x) * cut, y2: b.y - (b.y - a.y) * cut, tone: 'red', width: lit ? 3 : 1.5, dash: true, arrow: true }
    }),
  ]
}

const topic: Topic<Input, State> = {
  slug: 'aho-corasick',
  title: 'Aho-Corasick',
  input: { kind: 'text', min: 2, max: 20, phoneMax: 14 },
  text: {
    fields: ['Text', 'Words to find'],
    samples: [['USHERSHIP', 'HE SHE HIS HERS'], ['ABABCABAB', 'ABAB BAB CA'], ['BANANA', 'ANA NAN BAN'], ['CATCHER', 'CAT ATE CHER HE'], ['GATTACA', 'ATT TAC ACA']],
    read([a, b], max) {
      const text = a.replace(/\s+/g, '').toUpperCase()
      if (!/^[A-Z]+$/.test(text) || text.length < 2 || text.length > max) return `The text needs 2 to ${max} letters from A to Z.`
      const [most, letters] = max > 14 ? [5, 18] : [4, 13]
      const words = [...new Set(b.toUpperCase().split(/[\s,]+/).filter(Boolean))]
      if (!words.length || words.length > most) return `Enter 1 to ${most} different words, with a space between them.`
      const bad = words.find(w => !/^[A-Z]{1,6}$/.test(w))
      if (bad) return `“${bad.slice(0, 12)}” will not work. Each word needs 1 to 6 letters from A to Z.`
      return words.join('').length > letters ? `The words may have ${letters} letters in all. Yours have ${words.join('').length}.` : { text, words }
    },
    show: ({ text, words }) => [text, words.join(' ')],
  },
  start: { text: 'USHERSHIP', words: ['HE', 'SHE', 'HIS', 'HERS'] },
  legend: [['look', 'Current node'], ['move', 'New, or left behind'], ['red', 'Fallback link'], ['done', 'Word found']],
  pseudo: [
    'ahoCorasick(text, words)',
    '  put every word into one trie',
    '  give each node its fallback link',
    '  node = root',
    '  for each letter c of the text',
    '    while no child c, node = fallback of node',
    '    if there is a child c, go to it',
    '    report every word that ends at node',
  ],
  tall: true,
  run,
  draw,
}
export default topic
