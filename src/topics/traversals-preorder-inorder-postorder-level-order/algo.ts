import type { Box, Shape, Tone, Topic } from '../../engine/types.ts'
import { drawLine, dots, parseTree, plant, type Plant, TREES } from '../../engine/plant.ts'
import { recorder } from '../../engine/record.ts'
import { drawTree, type TreeDot } from '../../engine/tree.ts'

const ORDERS = ['Preorder', 'Inorder', 'Postorder', 'Level order']
interface Input { order: string; tree: string[] }
interface State {
  nodes: TreeDot[]
  written: string[]
  /** Only level order needs one. */
  queue?: string[]
}

const code: Record<string, string[]> = {
  Preorder: ['preorder(node)', '  if node = null, return', '  write node', '  preorder(left child)', '  preorder(right child)'],
  Inorder: ['inorder(node)', '  if node = null, return', '  inorder(left child)', '  write node', '  inorder(right child)'],
  Postorder: ['postorder(node)', '  if node = null, return', '  postorder(left child)', '  postorder(right child)', '  write node'],
  'Level order': ['levelOrder(root)', '  add root to the queue', '  while the queue is not empty', '    node = take from the front of the queue', '    write node', '    add the children of node to the queue'],
}

function run({ order, tree }: Input) {
  const nodes = plant(tree)
  const written: string[] = []
  const queue: Plant[] = []
  const waiting = new Set<Plant>()
  let here: Plant | null = null
  const tone = (n: Plant): Tone => (n === here ? 'look' : written.includes(n.id) ? 'done' : waiting.has(n) || queue.includes(n) ? 'focus' : 'idle')
  const { step, counts, frames } = recorder(['Nodes written'], (): State => ({
    // The links on the way from the root to this node are the calls that are still open.
    nodes: dots(nodes, n => ({ tone: tone(n), edge: n !== here && !waiting.has(n) ? undefined : 'focus' })),
    written: written.slice(),
    queue: order === 'Level order' ? queue.map(n => n.id) : undefined,
  }))
  const write = (n: Plant, line: number, note: string) => {
    written.push(n.id)
    counts['Nodes written']++
    step(line, note)
  }

  if (order === 'Level order') {
    queue.push(nodes[0])
    step(1, `Level order goes through the tree row by row. Start with only the root, ${nodes[0].text}, in the queue.`)
    while (queue.length) {
      here = queue.shift()!
      write(here, 4, `Take ${here.text} from the front of the queue and write it.`)
      const kids = [here.left, here.right].filter(k => k !== null)
      queue.push(...kids)
      step(5, kids.length ? `Add ${kids.map(k => k.text).join(' and ')} at the back. ${kids.length > 1 ? 'They wait' : 'It waits'} until everything on this level is written.` : `${here.text} has no children, so nothing joins the queue.`)
    }
  } else {
    const visit = (n: Plant) => {
      const back = () => {
        waiting.delete(n)
        here = n
      }
      here = n
      if (order === 'Preorder') write(n, 2, `Arrive at ${n.text}. Preorder writes a node first, before its children.`)
      else step(2, order === 'Inorder'
        ? `Arrive at ${n.text}. ${n.left ? `Its left side comes first, so ${n.text} waits.` : 'It has nothing on its left.'}`
        : `Arrive at ${n.text}. ${n.left || n.right ? `Its children come first, so ${n.text} waits.` : 'It has no children.'}`)
      waiting.add(n)
      if (n.left) visit(n.left)
      back()
      if (order === 'Inorder') write(n, 3, `${n.left ? `The left side of ${n.text} is finished` : `There is nothing left of ${n.text}`}, so write ${n.text}. Its right side comes next.`)
      waiting.add(n)
      if (n.right) visit(n.right)
      back()
      if (order === 'Postorder') write(n, 4, `${n.left || n.right ? `Everything below ${n.text} is finished` : `Nothing is below ${n.text}`}, so write ${n.text}.`)
    }
    step(0, {
      Preorder: `Preorder means: the node, then its left side, then its right side. Start at the root, ${nodes[0].text}.`,
      Inorder: `Inorder means: the left side, then the node, then the right side. Start at the root, ${nodes[0].text}.`,
      Postorder: `Postorder means: the left side, then the right side, then the node. Start at the root, ${nodes[0].text}.`,
    }[order]!)
    visit(nodes[0])
  }
  here = null
  step(0, `Every node is written. ${order} gives ${written.join(' ')}.`)
  return frames
}

function draw(s: State, box: Box): Shape[] {
  const foot = s.queue ? 68 : 38
  const tree = drawTree(s.nodes, { x: 8, y: -10, w: box.w - 16, h: box.h - foot + 24 })
  const row = (y: number) => ({ x: 6, y, w: box.w - 14, h: 28 })
  const text = new Map(s.nodes.map(n => [n.id, n.text]))
  // A copy of each value waits unseen behind its node, so that it flies down when it is written.
  const hidden = s.nodes.filter(n => !s.written.includes(n.id)).map((n): Shape => {
    const at = tree.find(t => t.id === `n:${n.id}`)!
    return { id: `w:${n.id}`, kind: 'box', x: at.x, y: at.y, w: 24, h: 22, r: 5, tone: 'done', text: n.text, size: 12, alpha: 0 }
  })
  return [
    ...hidden, ...tree,
    ...(s.queue ? drawLine('queue', 'queue', s.queue.map(id => ({ id: `q:${id}`, text: text.get(id)!, tone: 'focus' })), s.nodes.length, row(box.h - 66)) : []),
    ...drawLine('written', 'written', s.written.map(id => ({ id: `w:${id}`, text: text.get(id)!, tone: 'done' })), s.nodes.length, row(box.h - 34)),
  ]
}

const topic: Topic<Input, State> = {
  slug: 'traversals-preorder-inorder-postorder-level-order',
  title: 'Tree traversals',
  input: { kind: 'text', min: 1, max: 31, phoneMax: 15 },
  text: {
    fields: [['Order', ORDERS], 'Tree by levels (- means empty)'],
    samples: TREES.map((tree, i) => [ORDERS[(i + 1) % 4], tree]),
    read([order, tree], max) {
      const tokens = parseTree(tree, max)
      return typeof tokens === 'string' ? tokens : { order, tree: tokens }
    },
    show: ({ order, tree }) => [order, tree.join(' ')],
  },
  start: { order: 'Preorder', tree: TREES[0].split(' ') },
  legend: [['look', 'Here now'], ['focus', 'Waiting'], ['done', 'Written']],
  pseudo: ({ order }) => code[order],
  run,
  draw,
}
export default topic
