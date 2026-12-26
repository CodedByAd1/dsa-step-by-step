import type { Box, Shape, Tone, Topic } from '../../engine/types.ts'
import { dots, parseTree, plant, type Plant, TREES } from '../../engine/plant.ts'
import { plural, recorder } from '../../engine/record.ts'
import { drawTree, type TreeDot } from '../../engine/tree.ts'

interface State {
  nodes: TreeDot[]
  /** What is known about the tree so far. */
  facts: [name: string, value: string][]
}

const list = (nodes: Plant[]) => {
  const names = nodes.map(n => n.text)
  return names.length > 9 ? `${names.slice(0, 8).join(', ')} and ${names.length - 8} more` : names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0]
}
const kids = (n: Plant) => [n.left, n.right].filter(k => k !== null)

function run(tree: string[]) {
  const nodes = plant(tree)
  const [root] = nodes
  let tones = new Map<Plant, Tone>()
  let links = new Set<Plant>()
  let extended = false
  const facts: State['facts'] = []
  const { step, frames } = recorder([], (): State => ({ nodes: extended ? extend(nodes) : dots(nodes, n => ({ tone: tones.get(n) ?? 'idle', edge: links.has(n) ? 'focus' : undefined })), facts: facts.slice() }))
  const paint = (some: Plant[], tone: Tone) => { tones = new Map(some.map(n => [n, tone])) }

  paint([root], 'look')
  step(1, `A tree is made of nodes joined by links. ${root.text} is the root, the only node with no parent. Every other node hangs from exactly one parent.`)
  const leaves = nodes.filter(n => !kids(n).length)
  paint(leaves, 'done')
  facts.push(['nodes', String(nodes.length)], ['leaves', String(leaves.length)])
  step(2, `${leaves.length > 1 ? `${list(leaves)} have no children. Nodes like these are called leaves.` : `${list(leaves)} has no children. A node like this is called a leaf.`}`)
  const inner = nodes.filter(n => kids(n).length)
  if (inner.length) {
    paint(inner, 'look')
    step(2, `${inner.length > 1 ? `${list(inner)} have children, so they are internal nodes.` : `${list(inner)} has children, so it is an internal node.`} The degree of a node is how many children it has.`)
    const pair = nodes.find(n => n.left && n.right)
    if (pair) {
      tones = new Map([[pair, 'look'], [pair.left!, 'focus'], [pair.right!, 'focus']])
      links = new Set([pair.left!, pair.right!])
      step(2, `${pair.left!.text} and ${pair.right!.text} have the same parent, ${pair.text}, so they are siblings. ${pair.text} has degree 2.`)
    }
  }
  const deepest = nodes.at(-1)!
  const height = deepest.depth
  const way: Plant[] = []
  for (let n: Plant | null = deepest; n; n = n.up) way.push(n)
  paint(way, 'focus')
  links = new Set(way)
  facts.push(['height', String(height)])
  step(3, height ? `The longest way down goes from ${root.text} to ${deepest.text} and has ${plural(height, 'link')}. So the height is ${height}, and there are ${height + 1} levels. Some books count the levels and say ${height + 1}.` : 'There are no links, so the height is 0. Some books count the levels and say 1.')
  links = new Set()

  const single = nodes.find(n => kids(n).length === 1)
  if (single) paint([single], 'move')
  else paint(nodes, 'done')
  facts.push(['full', single ? 'no' : 'yes'])
  step(single ? 9 : 10, single
    ? `Is it full? In a full tree every node has 0 or 2 children. ${single.text} has only one, so this tree is not full.`
    : 'Is it full? Yes. Every node has 0 or 2 children. A full tree is also called a strictly binary tree, or a 2-tree.')

  // In a complete tree no node comes after an empty place.
  const gap = tree.indexOf('-')
  const late = gap < 0 ? undefined : nodes.find(n => n.text === tree.slice(gap).find(t => t !== '-'))
  const holder = gap < 0 ? undefined : nodes[(gap - 1) >> 1]
  paint(nodes, 'done')
  if (late) tones = new Map([[holder!, 'look'], [late, 'move']])
  facts.push(['complete', late ? 'no' : 'yes'])
  step(late ? 14 : 15, late
    ? `Is it complete? Read each level from left to right. ${holder!.text} has an empty place on its ${gap % 2 ? 'left' : 'right'}, but ${late.text} comes after it. So this tree is not complete.`
    : 'Is it complete? Yes. Reading each level from left to right, there is no gap before the last node.')
  const perfect = nodes.length === 2 ** (height + 1) - 1
  if (perfect) step(15, `Every level is filled, so this tree is also perfect: ${height + 1} levels hold 2^${height + 1} − 1 = ${nodes.length} nodes. Some books call this full.`)

  extended = true
  facts.push(['extended', `+${nodes.length + 1}`])
  step(5, `Put a square in every empty place and you get the extended tree. ${plural(nodes.length, 'node')} always leave${nodes.length === 1 ? 's' : ''} ${nodes.length + 1} empty places, whatever the shape. The squares are called external nodes.`)
  return frames
}

/** The same tree with a square in each empty place. */
function extend(nodes: Plant[]): TreeDot[] {
  const out: TreeDot[] = []
  const visit = (n: Plant | null, parent: Plant | null, side: string) => {
    if (n) visit(n.left, n, 'l')
    out.push(n
      ? { id: n.id, text: n.text, order: out.length, depth: n.depth, parent: parent?.id, tone: 'idle' }
      : { id: `${parent!.id}${side}`, text: '', order: out.length, depth: parent!.depth + 1, parent: parent!.id, tone: 'move', empty: true })
    if (n) visit(n.right, n, 'r')
  }
  visit(nodes[0], null, '')
  return out
}

function draw(s: State, box: Box): Shape[] {
  const names = ['nodes', 'leaves', 'height', 'full', 'complete', 'extended']
  const u = Math.min(120, (box.w - 8) / names.length)
  const x = (i: number) => (box.w - u * names.length) / 2 + (i + 0.5) * u
  const known = new Map(s.facts)
  return [
    ...drawTree(s.nodes, { x: 8, y: -10, w: box.w - 16, h: box.h - 26 }),
    ...names.flatMap((name, i): Shape[] => [
      { id: `name:${name}`, kind: 'text', x: x(i), y: box.h - 10, tone: 'soft', text: name, size: 11.5 },
      { id: `fact:${name}`, kind: 'text', x: x(i), y: box.h - 27, tone: known.get(name) === 'no' ? 'move' : 'ink', text: known.get(name) ?? '?', size: 16, alpha: known.has(name) ? 1 : 0.35 },
    ]),
  ]
}

const topic: Topic<string[], State> = {
  slug: 'binary-tree-terms-and-types-full-complete-extended',
  title: 'Binary tree terms and types',
  input: { kind: 'text', min: 1, max: 31, phoneMax: 15 },
  text: {
    fields: ['Tree by levels (- means empty)'],
    samples: TREES.map(t => [t]),
    read: ([text], max) => parseTree(text, max),
    show: tree => [tree.join(' ')],
  },
  start: 'A B C D E F G - - H'.split(' '),
  legend: [['look', 'Being described'], ['focus', 'Taking part'], ['move', 'The reason for a no, or an empty place'], ['done', 'Result']],
  pseudo: [
    'describe(tree)',
    '  root = the node with no parent',
    '  leaves = the nodes with no children',
    '  height = links on the longest way down',
    '  check isFull(root) and isComplete(root)',
    '  extended = a square in each empty place',
    '',
    'isFull(node)',
    '  if node = null, return true',
    '  if node has one child, return false',
    '  return isFull(left) and isFull(right)',
    '',
    'isComplete(root)',
    '  read the places level by level',
    '  if a node follows a gap, return false',
    '  return true',
  ],
  run,
  draw,
}
export default topic
