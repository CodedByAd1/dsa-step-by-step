import type { Box, Shape, Tone, Topic } from '../../engine/types.ts'
import { names } from '../../engine/network.ts'
import { drawPills, type Pill } from '../../engine/pills.ts'
import { plural, recorder } from '../../engine/record.ts'
import { type Letters, lettersText } from '../../engine/tape.ts'

interface Node { id: number; label: string; kids: Node[]; start?: number }
interface State { pills: Pill[]; text: { text: string; tone: Tone }[] }

function run({ text }: Letters) {
  const s = `${text}$`
  let ids = 0
  const make = (label: string, start?: number): Node => ({ id: ids++, label, kids: [], start })
  const root = make('')
  const tones = new Map<Node, Tone>()
  const edges = new Set<Node>()
  let from = 0
  const { step, counts, frames } = recorder(['Nodes', 'Letters compared'], (): State => {
    const pills: Pill[] = []
    const visit = (n: Node, depth: number, up?: Node) => {
      pills.push({ id: String(n.id), label: n.label, depth, parent: up && String(up.id), tone: tones.get(n) ?? 'idle', edge: edges.has(n), end: false, tag: n.start === undefined ? undefined : String(n.start) })
      n.kids.forEach(k => visit(k, depth + 1, n))
    }
    visit(root, 0)
    return { pills, text: [...s].map((c, i) => ({ text: c, tone: i < from ? 'dim' : 'focus' })) }
  })
  counts.Nodes = 1
  const hang = (up: Node, kid: Node) => {
    up.kids.push(kid)
    up.kids.sort((a, b) => (a.label < b.label ? -1 : 1))
  }
  step(1, `Put a $ behind ${text}, so that no suffix is the beginning of another. Then put all ${s.length} suffixes into one tree, the longest first.`)
  for (let i = 0; i < s.length; i++) {
    from = i
    tones.clear()
    edges.clear()
    let node = root
    let rest = s.slice(i)
    const way: string[] = []
    for (;;) {
      const kid = node.kids.find(k => k.label[0] === rest[0])
      if (!kid) {
        const leaf = make(rest, i)
        hang(node, leaf)
        counts.Nodes++
        edges.add(leaf)
        tones.set(leaf, 'move')
        step(4, `Suffix ${i} is ${s.slice(i)}. ${way.length ? `Follow ${way.join(', then ')}. ` : ''}No link ${way.length ? 'there' : 'from the root'} begins with ${rest[0]}, so add ${way.length ? `the rest, ${rest},` : 'it'} as a new leaf with its starting place, ${i}.`)
        break
      }
      let k = 0
      while (kid.label[k] === rest[k]) k++
      counts['Letters compared'] += Math.min(k + 1, kid.label.length)
      edges.add(kid)
      if (k === kid.label.length) {
        way.push(kid.label)
        rest = rest.slice(k)
        node = kid
        continue
      }
      tones.set(kid, 'look')
      step(3, `Suffix ${i} is ${s.slice(i)}. ${way.length ? `After ${way.join(' and ')}, ` : ''}${rest} and ${kid.label} both begin with ${rest.slice(0, k)}, and then they differ.`)
      const top = make(kid.label.slice(0, k))
      node.kids = node.kids.filter(x => x !== kid)
      hang(node, top)
      kid.label = kid.label.slice(k)
      hang(top, kid)
      const leaf = make(rest.slice(k), i)
      hang(top, leaf)
      counts.Nodes += 2
      tones.clear()
      edges.clear()
      edges.add(top).add(leaf)
      tones.set(top, 'look').set(leaf, 'move')
      step(5, `Split there. ${top.label} becomes a node of its own, and below it are the two endings: ${kid.label} as before, and ${leaf.label} as a new leaf with the starting place ${i}.`)
      break
    }
  }
  tones.clear()
  edges.clear()
  from = s.length
  const leaves = (n: Node): number[] => (n.start === undefined ? n.kids.flatMap(leaves) : [n.start])
  const paint = (n: Node) => {
    tones.set(n, 'done')
    n.kids.forEach(paint)
  }
  // The inner node with the longest path is the longest part that comes twice.
  let [best, deep]: [Node | null, string] = [null, '']
  const seek = (n: Node, path: string) => {
    if (n.kids.length && path.length > deep.length) [best, deep] = [n, path]
    n.kids.forEach(k => seek(k, path + k.label))
  }
  seek(root, '')
  if (best) paint(best)
  step(6, `Each part of the text is a path from the root. ${deep ? `Take ${deep}: the leaves below it say that it begins at ${names(leaves(best!).sort((a, b) => a - b).map(String))}.` : `No letter comes twice, so all ${plural(s.length, 'leaf').replace('leafs', 'leaves')} hang at the root.`}`)
  return frames
}

function draw(s: State, box: Box): Shape[] {
  const n = s.text.length
  const u = Math.min(28, (box.w - 12) / n)
  const left = (box.w - n * u) / 2
  return [
    ...s.text.flatMap((c, i): Shape[] => [
      { id: `i:${i}`, kind: 'text', x: left + (i + 0.5) * u, y: 7, tone: 'soft', text: String(i), size: 10.5 },
      { id: `x:${i}`, kind: 'box', x: left + (i + 0.5) * u, y: 25, w: u - 2, h: 22, r: 4, tone: c.tone, text: c.text, size: 15 },
    ]),
    ...drawPills(s.pills, { x: 0, y: 44, w: box.w, h: box.h - 46 }).shapes,
  ]
}

const topic: Topic<Letters, State> = {
  slug: 'suffix-tree',
  title: 'Suffix tree',
  input: { kind: 'text', min: 2, max: 10, phoneMax: 7 },
  text: { ...lettersText, samples: [['BANANA'], ['ABABAB'], ['MISSISSI'], ['PAPAYA'], ['XABXAC'], ['RAIPUR']] },
  start: { text: 'BANANA' },
  legend: [['focus', 'Suffix going in'], ['look', 'Shared beginning'], ['move', 'New leaf'], ['done', 'Comes more than once']],
  pseudo: [
    'suffixTree(text)',
    '  text = text + $',
    '  for each suffix, the longest first',
    '    follow the links while the letters agree',
    '    if at a node, add the rest as a leaf',
    '    else split the link, then add the leaf',
    '  return the tree',
  ],
  tall: true,
  run,
  draw,
}
export default topic
