import type { Box, Shape, Tone, Topic } from '../../engine/types.ts'
import { convert } from '../../engine/convert.ts'
import { isOperator, parseInfix, spaced, work, written } from '../../engine/parse.ts'
import { drawLine } from '../../engine/plant.ts'
import { recorder } from '../../engine/record.ts'
import { drawTree, type TreeDot } from '../../engine/tree.ts'

interface Node { id: string; text: string; left?: Node; right?: Node; up?: Node; value?: string }
interface State {
  row: { id: string; text: string; tone: Tone; away: boolean }[]
  nodes: TreeDot[]
  stack: { id: string; text: string; tone: Tone }[]
  columns: number
  levels: number
  /** The most the stack holds during this run. */
  room: number
}

const walk = (n: Node | undefined, order: 'pre' | 'in' | 'post'): string[] => {
  if (!n) return []
  const [a, b] = [walk(n.left, order), walk(n.right, order)]
  return order === 'pre' ? [n.text, ...a, ...b] : order === 'in' ? [...a, n.text, ...b] : [...a, ...b, n.text]
}
const depth = (n: Node): number => (n.up ? depth(n.up) + 1 : 0)

function run(tokens: string[]) {
  const postfix = convert(tokens, false).at(-1)!.state.out!
  const places = tokens.flatMap((t, i) => (t === '(' || t === ')' ? [] : [String(i)]))
  const nodes = new Map<string, Node>()
  const read = new Set<string>()
  const stack: Node[] = []
  let marks: Record<string, Tone> = {}
  const { step, counts, frames } = recorder(['Pushes', 'Pops'], (): State => ({
    row: postfix.map(p => ({ id: p.id, text: p.text, tone: marks[p.id] ?? 'idle', away: read.has(p.id) })),
    nodes: [...nodes.values()].map(n => ({ id: n.id, text: n.text, order: places.indexOf(n.id), depth: 0, parent: n.up?.id, tone: marks[n.id] ?? 'idle', tag: n.value })),
    stack: stack.map(n => ({ id: `s:${n.id}`, text: n.text, tone: marks[n.id] ?? 'focus' })),
    columns: places.length, levels: 0, room: 0,
  }))
  const say = (line: number, note: string, tones: typeof marks = {}) => {
    marks = tones
    step(line, note)
  }

  say(1, `Write the expression in postfix first: ${postfix.map(p => p.text).join(' ')}. Now each operator comes after its two parts, and no brackets are needed.`)
  for (const { id, text } of postfix) {
    const node: Node = { id, text }
    if (!isOperator(text)) {
      read.add(id)
      nodes.set(id, node)
      stack.push(node)
      counts.Pushes++
      say(4, `Read ${text}. It is a value, so it becomes a leaf. Push it.`, { [id]: 'move' })
      continue
    }
    const [left, right] = stack.slice(-2)
    say(6, `Read ${text}. It needs two parts, and they are the two trees on top of the stack: ${left.text} and ${right.text}.`, { [id]: 'look', [left.id]: 'look', [right.id]: 'look' })
    stack.length -= 2
    counts.Pops += 2
    read.add(id)
    Object.assign(node, { left, right })
    left.up = right.up = node
    nodes.set(id, node)
    stack.push(node)
    counts.Pushes++
    say(8, `${text} becomes their parent. ${right.text} came off first, so it is the right child, and ${left.text} is the left child. Push the new tree.`, { [id]: 'move', [left.id]: 'look', [right.id]: 'look' })
  }
  const [root] = stack
  say(9, root.left ? 'One tree is left, and it is the answer. Every operator is inside the tree, and every value is a leaf. Work lower down is done first.' : 'One value is a tree with a single leaf.', { [root.id]: 'done' })

  if (root.left && postfix.every(p => isOperator(p.text) || /\d/.test(p.text))) {
    const values = new Map<Node, number>()
    for (const { id } of postfix) {
      const n = nodes.get(id)!
      if (!n.left) {
        values.set(n, Number(n.text))
        continue
      }
      const v = work[n.text](values.get(n.left)!, values.get(n.right!)!)
      const [a, b] = [written(values.get(n.left)!), written(values.get(n.right!)!)]
      const tones = { [n.id]: 'done' as Tone, [n.left.id]: 'look' as Tone, [n.right!.id]: 'look' as Tone }
      if (!Number.isFinite(v)) {
        n.value = '?'
        say(14, `${a} ${n.text} ${b} has no answer, so the work stops here.`, { ...tones, [n.id]: 'move' })
        return finish()
      }
      values.set(n, v)
      n.value = written(v)
      say(14, `Work from the leaves up. ${a} ${n.text} ${b} = ${n.value}${n === root ? ', and this is the value of the whole expression.' : '.'}`, tones)
    }
  }
  say(9, `The tree holds every form. Preorder gives prefix: ${walk(root, 'pre').join(' ')}. Inorder gives infix without its brackets: ${walk(root, 'in').join(' ')}. Postorder gives postfix: ${walk(root, 'post').join(' ')}.`, Object.fromEntries([...nodes.keys()].map(id => [id, 'done'])))
  return finish()

  function finish() {
    const deep = new Map([...nodes.values()].map(n => [n.id, depth(n)]))
    const levels = Math.max(...deep.values())
    const room = Math.max(...frames.map(f => f.state.stack.length))
    // Each node is drawn in its final place from the start.
    for (const { state } of frames) {
      Object.assign(state, { levels, room })
      for (const n of state.nodes) n.depth = deep.get(n.id)!
    }
    return frames
  }
}

function draw(s: State, box: Box): Shape[] {
  const u = Math.min(40, (box.w - 70) / s.row.length)
  const x = (i: number) => 64 + (i + 0.5) * u
  return [
    { id: 't:row', kind: 'text', x: 28, y: 17, tone: 'soft', text: 'postfix', size: 12.5 },
    ...s.row.map((c, i): Shape => (c.away
      ? { id: `g:${c.id}`, kind: 'text', x: x(i), y: 17, tone: 'soft', text: c.text, size: Math.min(14, u * 0.6) }
      : { id: `n:${c.id}`, kind: 'box', x: x(i), y: 17, w: u - 3, h: 24, r: 5, tone: c.tone, text: c.text, size: Math.min(15, u * 0.6) })),
    ...drawTree(s.nodes, { x: 8, y: 22, w: box.w - 16, h: box.h - 50 }, { columns: s.columns, levels: s.levels }),
    ...drawLine('stack', 'stack', s.stack, Math.max(4, s.room), { x: 6, y: box.h - 34, w: box.w - 14, h: 28 }),
  ]
}

const topic: Topic<string[], State> = {
  slug: 'expression-tree',
  title: 'Expression tree',
  input: { kind: 'text', min: 1, max: 25, phoneMax: 15 },
  text: {
    fields: ['Expression'],
    samples: [['A + B * C - D'], ['(5 + 3) * (12 - 4) / 2'], ['(A + B) * (C - D)'], ['2 ^ 3 ^ 2 - 1'], ['((A + B) * C - (D - E)) / (F + G)']],
    read: ([text], max) => parseInfix(text, max),
    show: tokens => [spaced(tokens)],
  },
  start: ['(', '8', '-', '3', ')', '*', '(', '4', '+', '2', ')'],
  legend: [['look', 'Being read'], ['move', 'New'], ['focus', 'Waiting on the stack'], ['done', 'Result']],
  pseudo: [
    'buildTree(expression)',
    '  postfix = toPostfix(expression)',
    '  for each symbol in postfix',
    '    if it is a value',
    '      push(a leaf with the symbol)',
    '    else',
    '      right = pop()',
    '      left = pop()',
    '      push(node(left, symbol, right))',
    '  return pop()',
    '',
    'value(node)',
    '  if node is a leaf, return its number',
    '  a = value(left), b = value(right)',
    '  return a (operator) b',
  ],
  run,
  draw,
}
export default topic
