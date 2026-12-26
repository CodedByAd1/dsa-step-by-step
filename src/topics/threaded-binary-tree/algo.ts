import type { Box, Shape, Tone, Topic } from '../../engine/types.ts'
import { drawLine, dots, inOrder, parseTree, plant, type Plant, TREES } from '../../engine/plant.ts'
import { recorder } from '../../engine/record.ts'
import { drawTree, type TreeDot } from '../../engine/tree.ts'

interface State {
  nodes: TreeDot[]
  /** A thread always joins two neighbours in sorted order. */
  threads: { from: string; to: string; tone: Tone }[]
  written: string[]
}

function run(tree: string[]) {
  const nodes = plant(tree)
  const line = inOrder(nodes[0])
  const threads: State['threads'] = []
  const written: string[] = []
  let tones = new Map<Plant, Tone>()
  let fresh = ''
  let edge: Plant | null = null
  const { step, counts, frames } = recorder(['Threads', 'Links followed'], (): State => ({
    nodes: dots(nodes, n => ({ tone: tones.get(n) ?? (written.includes(n.id) ? 'done' : 'idle'), edge: n === edge ? 'focus' : undefined })),
    threads: threads.map(t => ({ ...t, tone: `${t.from}>${t.to}` === fresh ? 'move' : 'soft' })),
    written: written.slice(),
  }))
  const join = (from: Plant, to: Plant) => {
    threads.push({ from: from.id, to: to.id, tone: 'move' })
    fresh = `${from.id}>${to.id}`
    counts.Threads++
  }

  step(0, `${nodes.length + 1} of the ${2 * nodes.length} links in this tree are null. A threaded tree uses these empty links: each one points at the node before or after it in inorder.`)
  let before: Plant | null = null
  for (const n of line) {
    if (!n.left && before) {
      join(n, before)
      tones = new Map([[n, 'look'], [before, 'focus']])
      step(4, `${n.text} has no left child. So its empty left link becomes a thread to the node before it, ${before.text}.`)
    }
    if (before && !before.right) {
      join(before, n)
      tones = new Map<Plant, Tone>([[before, 'look'], [n, 'focus']])
      step(6, `${before.text} has no right child. So its empty right link becomes a thread to the node after it, ${n.text}.`)
    }
    if (!n.left && !before) {
      tones = new Map([[n, 'look']])
      step(4, `Go through the nodes in inorder. ${n.text} is the first one, so nothing comes before it, and its left link stays null.`)
    }
    before = n
  }
  fresh = ''
  tones.clear()
  step(7, `${line.at(-1)!.text} is the last node, so its right link stays null. Now the tree can be read in order without a stack and without recursion.`)

  let n: Plant | null = line[0]
  tones = new Map([[n, 'look']])
  step(10, `Start at the leftmost node, ${n.text}.`)
  for (let i = 0; n; i++) {
    written.push(n.id)
    tones = new Map([[n, 'look']])
    step(12, `Write ${n.text}.`)
    edge = null
    fresh = ''
    const next: Plant | undefined = line[i + 1]
    if (!next) break
    if (!n.right) {
      fresh = `${n.id}>${next.id}`
      counts['Links followed']++
      tones = new Map([[next, 'look']])
      step(14, `The right link of ${n.text} is a thread. Follow it straight to ${next.text}.`)
    } else {
      counts['Links followed'] += next.depth - n.depth
      edge = next
      tones = new Map([[next, 'look']])
      step(16, `The right link of ${n.text} leads to a real child. Go right once${next === n.right ? `, to ${next.text}. It has nothing on its left.` : `, then left as far as possible, to ${next.text}.`}`)
    }
    n = next
  }
  tones.clear()
  step(11, `The right link of ${line.at(-1)!.text} is null, so the walk is over: ${line.map(m => m.text).join(' ')}. It used no extra memory.`)
  return frames
}

function draw(s: State, box: Box): Shape[] {
  const tree = drawTree(s.nodes, { x: 8, y: -10, w: box.w - 16, h: box.h - 14 })
  const at = new Map(tree.flatMap(t => (t.kind === 'dot' ? [[t.id.slice(2), t] as const] : [])))
  const lines = s.threads.flatMap((t): Shape[] => {
    // Neighbours in sorted order stand in neighbouring columns, so a thread runs sideways and then straight up.
    const [a, b] = [at.get(t.from)!, at.get(t.to)!]
    const r = a.r!
    const side = Math.sign(b.x - a.x)
    const x = b.x - side * r * 0.45
    const width = t.tone === 'move' ? 3.5 : 2
    const id = `${t.from}>${t.to}`
    return [
      { id: `h:${id}`, kind: 'line', x: a.x + side * r, y: a.y, x2: x, y2: a.y, tone: t.tone, dash: true, width },
      { id: `v:${id}`, kind: 'line', x, y: a.y, x2: x, y2: b.y + r * 0.9 + 1, tone: t.tone, dash: true, width, arrow: true },
    ]
  })
  const text = new Map(s.nodes.map(n => [n.id, n.text]))
  const edges = tree.filter(t => t.kind === 'line')
  return [
    ...edges, ...lines, ...tree.filter(t => t.kind !== 'line'),
    ...drawLine('written', 'written', s.written.map(id => ({ id: `w:${id}`, text: text.get(id)!, tone: 'done' })), s.nodes.length, { x: 6, y: box.h - 32, w: box.w - 14, h: 26 }),
  ]
}

const topic: Topic<string[], State> = {
  slug: 'threaded-binary-tree',
  title: 'Threaded binary tree',
  input: { kind: 'text', min: 1, max: 21, phoneMax: 13 },
  text: {
    fields: ['Tree by levels (- means empty)'],
    samples: TREES.slice(0, 5).map(t => [t]),
    read: ([text], max) => parseTree(text, max),
    show: tree => [tree.join(' ')],
  },
  start: '50 30 70 20 40 60 80 - - 35'.split(' '),
  legend: [['look', 'Here now'], ['focus', 'Where the thread leads'], ['move', 'Thread being used'], ['soft', 'Threads'], ['done', 'Written']],
  pseudo: [
    'addThreads(root)',
    '  before = null',
    '  for each node in inorder',
    '    if node has no left child',
    '      its left link = a thread to before',
    '    if before has no right child',
    '      its right link = a thread to node',
    '    before = node',
    '',
    'walk(root)',
    '  node = the leftmost node',
    '  while node != null',
    '    write node',
    '    if its right link is a thread',
    '      node = the end of the thread',
    '    else',
    '      node = leftmost node on its right side',
  ],
  run,
  draw,
}
export default topic
