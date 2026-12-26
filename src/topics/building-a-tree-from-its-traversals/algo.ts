import type { Box, Shape, Tone, Topic } from '../../engine/types.ts'
import { recorder } from '../../engine/record.ts'
import { drawTree, type TreeDot } from '../../engine/tree.ts'

interface Input { first: 'Preorder' | 'Postorder'; list: string[]; inorder: string[] }
interface Cell { text: string; tone: Tone }
interface State { first: string; list: Cell[]; inorder: Cell[]; nodes: TreeDot[]; levels: number }

const split = (text: string) => text.split(/[\s,;]+/).filter(Boolean).map(t => t.toUpperCase())

/** The depth of each node, or the first name that breaks the rules. */
function solve({ first, list, inorder }: Input): Map<string, number> | string {
  const left = first === 'Preorder' ? list.slice() : list.slice().reverse()
  const depths = new Map<string, number>()
  let wrong = ''
  const build = (low: number, high: number, depth: number) => {
    if (low > high || wrong) return
    const root = left.shift()!
    const at = inorder.indexOf(root)
    if (at < low || at > high) return void (wrong = root)
    depths.set(root, depth)
    const parts: [number, number][] = [[low, at - 1], [at + 1, high]]
    for (const [a, b] of first === 'Preorder' ? parts : parts.reverse()) build(a, b, depth + 1)
  }
  build(0, inorder.length - 1, 0)
  return wrong || depths
}

function read([first, a, b]: string[], max: number): Input | string {
  const [list, inorder] = [split(a), split(b)]
  const name = first.toLowerCase()
  if (!list.length || !inorder.length) return 'Fill in both lists, such as A B D E C and D B E A C.'
  const bad = [...list, ...inorder].find(t => !/^[A-Z0-9]{1,2}$/.test(t))
  if (bad) return `“${bad.slice(0, 12)}” will not work. Use letters or numbers up to 99, with spaces between them.`
  for (const [which, l] of [[name, list], ['inorder', inorder]] as const) {
    const twice = l.find((t, i) => l.indexOf(t) < i)
    if (twice) return `${twice} is in the ${which} list twice. With equal names, more than one tree can fit.`
  }
  const missing = list.find(t => !inorder.includes(t)) ?? inorder.find(t => !list.includes(t))
  if (missing) return `${missing} is only in one of the lists. Both must have the same nodes.`
  if (list.length > max) return `Use up to ${max} nodes. You have ${list.length}.`
  const input: Input = { first: first as Input['first'], list, inorder }
  const depths = solve(input)
  if (typeof depths === 'string') return `No tree has both of these orders. Check the place of ${depths} in the two lists.`
  return Math.max(...depths.values()) > 5 ? 'This tree has more than 6 levels, which is too tall for the picture.' : input
}

function run(input: Input) {
  const { first, list, inorder } = input
  const pre = first === 'Preorder'
  const depths = solve(input) as Map<string, number>
  const levels = Math.max(...depths.values())
  const used = new Set<string>()
  const parents = new Map<string, string>()
  let marks = new Map<string, Tone>()
  let range: [number, number] = [0, inorder.length - 1]
  const { step, counts, frames } = recorder(['Nodes built'], (): State => ({
    first, levels,
    list: list.map(text => ({ text, tone: marks.get(text) === 'move' ? 'move' : used.has(text) ? 'dim' : 'idle' })),
    inorder: inorder.map((text, i) => ({ text, tone: marks.get(text) ?? (i < range[0] || i > range[1] ? 'dim' : 'idle') })),
    nodes: inorder.flatMap((text, order) => (used.has(text) ? [{ id: text, text, order, depth: depths.get(text)!, parent: parents.get(text), tone: marks.get(text) === 'move' ? 'move' as const : 'done' as const }] : [])),
  }))
  const names = (from: number, to: number) => {
    const part = inorder.slice(from, to + 1)
    return part.length > 6 ? `${part.slice(0, 5).join(' ')} and ${part.length - 5} more` : part.join(' ')
  }

  step(0, pre
    ? 'Preorder writes a node before everything below it, so the first name in the list is the root. Inorder shows what is on its left and on its right.'
    : 'Postorder writes a node after everything below it, so the last name in the list is the root. Inorder shows what is on its left and on its right.')
  const next = pre ? list.slice() : list.slice().reverse()
  const build = (low: number, high: number, parent?: string) => {
    if (low > high) return
    const root = next.shift()!
    const at = inorder.indexOf(root)
    range = [low, high]
    used.add(root)
    if (parent) parents.set(root, parent)
    marks = new Map([...inorder.slice(low, at).map(t => [t, 'look'] as const), [root, 'move'], ...inorder.slice(at + 1, high + 1).map(t => [t, 'focus'] as const)])
    counts['Nodes built']++
    const where = parent ? `the ${at < inorder.indexOf(parent) ? 'left' : 'right'} child of ${parent}` : 'the root of the whole tree'
    const sides = low === high ? 'It is alone in this part, so it is a leaf.'
      : at === low ? `In this part of the inorder list nothing is on its left. On its right: ${names(at + 1, high)}.`
      : at === high ? `In this part of the inorder list nothing is on its right. On its left: ${names(low, at - 1)}.`
      : `In the inorder list ${names(low, at - 1)} ${at - low > 1 ? 'are' : 'is'} on its left, and ${names(at + 1, high)} ${high - at > 1 ? 'are' : 'is'} on its right.`
    step(low === high ? 2 : 3, `The ${pre ? 'next' : 'last unused'} name in ${first.toLowerCase()} is ${root}, so it is ${where}. ${sides}`)
    const parts: [number, number][] = [[low, at - 1], [at + 1, high]]
    for (const [a, b] of pre ? parts : parts.reverse()) build(a, b, root)
  }
  build(0, inorder.length - 1)
  marks.clear()
  range = [0, inorder.length - 1]
  step(pre ? 6 : 6, `Every name is used, so the tree is finished. Only one tree has both of these orders.`)
  return frames
}

function draw(s: State, box: Box): Shape[] {
  const n = s.inorder.length
  const u = Math.min(60, (box.w - 12) / n)
  const h = Math.min(24, u * 0.95)
  const left = (box.w - u * n) / 2
  const row = (id: string, name: string, cells: Cell[], y: number): Shape[] => [
    { id: `t:${id}`, kind: 'text', x: Math.max(4, left) + name.length * 3.2, y, tone: 'soft', text: name, size: 12.5 },
    ...cells.map((c, i): Shape => ({ id: `${id}:${c.text}`, kind: 'box', x: left + (i + 0.5) * u, y: y + 9 + h / 2, w: u - 3, h, r: 5, tone: c.tone, text: c.text, size: Math.min(16, h * 0.66) })),
  ]
  const top = 2 * (h + 21) + 2
  return [
    ...row('list', s.first.toLowerCase(), s.list, 9),
    ...row('in', 'inorder', s.inorder, h + 30),
    // Each node stands below its own place in the inorder list.
    ...drawTree(s.nodes, { x: 6, y: top - 8, w: box.w - 12, h: box.h - top + 18 }, { columns: n, levels: s.levels }),
  ]
}

const topic: Topic<Input, State> = {
  slug: 'building-a-tree-from-its-traversals',
  title: 'Building a tree from its traversals',
  input: { kind: 'text', min: 1, max: 24, phoneMax: 15 },
  text: {
    fields: [['Inorder and', ['Preorder', 'Postorder']], 'That order', 'Inorder'],
    samples: [
      ['Postorder', 'D E B F G C A', 'D B E A F C G'],
      ['Preorder', '50 30 20 40 70 60 80', '20 30 40 50 60 70 80'],
      ['Postorder', '9 15 7 20 3', '9 3 15 20 7'],
      ['Preorder', 'A B D G H C E I F', 'G D H B A E I C F'],
    ],
    read,
    show: ({ first, list, inorder }) => [first, list.join(' '), inorder.join(' ')],
  },
  start: { first: 'Preorder', list: 'A B D E H C F G'.split(' '), inorder: 'D B H E A F C G'.split(' ') },
  legend: [['move', 'The next root'], ['look', 'Its left side'], ['focus', 'Its right side'], ['done', 'Built']],
  pseudo: ({ first }) => (first === 'Preorder' ? [
    'build(part of inorder)',
    '  if the part is empty, return null',
    '  root = next name in preorder',
    '  find root in the part',
    '  left child = build(names before root)',
    '  right child = build(names after root)',
    '  return root',
  ] : [
    'build(part of inorder)',
    '  if the part is empty, return null',
    '  root = last unused name in postorder',
    '  find root in the part',
    '  right child = build(names after root)',
    '  left child = build(names before root)',
    '  return root',
  ]),
  run,
  draw,
}
export default topic
