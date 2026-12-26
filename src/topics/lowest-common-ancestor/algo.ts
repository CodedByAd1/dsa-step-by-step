import type { Box, Shape, Tone, Topic } from '../../engine/types.ts'
import { dots, parseTree, plant, type Plant, TREES } from '../../engine/plant.ts'
import { plural, recorder } from '../../engine/record.ts'
import { drawTree, type TreeDot } from '../../engine/tree.ts'

interface Input { tree: string[]; a: string; b: string }
interface State { nodes: TreeDot[] }

function run({ tree, a: first, b: second }: Input) {
  const nodes = plant(tree)
  let a = nodes.find(n => n.id === first)!
  let b = nodes.find(n => n.id === second)!
  const wentA = new Set([a])
  const wentB = new Set([b])
  let answer: Plant | null = null
  const tone = (n: Plant): Tone => (n === answer ? 'done' : n === a ? 'move' : n === b ? 'focus' : wentA.has(n) || wentB.has(n) ? 'look' : 'idle')
  const { step, counts, frames } = recorder(['Links followed'], (): State => ({
    nodes: dots(nodes, n => ({
      tone: tone(n),
      tag: a === b && n === a ? 'a, b' : n === a ? 'a' : n === b ? 'b' : undefined,
      edge: wentA.has(n) && n !== a ? 'move' : wentB.has(n) && n !== b ? 'focus' : undefined,
    })),
  }))
  const up = (n: Plant, went: Set<Plant>) => {
    counts['Links followed']++
    went.add(n.up!)
    return n.up!
  }

  step(0, `Two nodes, ${a.text} and ${b.text}. An ancestor of a node is any node on its way up to the root, and here a node also counts as its own ancestor. Find the lowest one that both share.`)
  step(1, `${a.text} is ${plural(a.depth, 'link')} below the root and ${b.text} is ${plural(b.depth, 'link')} below it. ${a.depth === b.depth ? 'They are on the same level.' : `So the deeper one, ${a.depth > b.depth ? a.text : b.text}, goes up first.`}`)
  while (a.depth > b.depth) {
    const was = a
    a = up(a, wentA)
    step(2, `a goes up from ${was.text} to ${a.text}. ${a.depth === b.depth ? 'Now both are on the same level.' : 'It is still deeper.'}`)
  }
  while (b.depth > a.depth) {
    const was = b
    b = up(b, wentB)
    step(4, `b goes up from ${was.text} to ${b.text}. ${a.depth === b.depth ? 'Now both are on the same level.' : 'It is still deeper.'}`)
  }
  while (a !== b) {
    const [wasA, wasB] = [a, b]
    a = up(a, wentA)
    b = up(b, wentB)
    step(6, `${wasA.text} and ${wasB.text} are different, so both go up one link${a === b ? `, and they meet at ${a.text}.` : `, to ${a.text} and ${b.text}.`}`)
  }
  answer = a
  step(7, `The lowest common ancestor of ${first} and ${second} is ${a.text}.${a.id === first || a.id === second ? ` It is one of the two nodes, because the other one is below it.` : ''}`)
  return frames
}

const topic: Topic<Input, State> = {
  slug: 'lowest-common-ancestor',
  title: 'Lowest common ancestor',
  input: { kind: 'text', min: 1, max: 31, phoneMax: 15 },
  text: {
    fields: ['Tree by levels (- means empty)', 'Node a', 'Node b'],
    samples: [[TREES[1], 'H', 'E'], [TREES[0], '20', '60'], [TREES[5], '1', '7'], ['A B C - D E F G - H', 'H', 'G'], [TREES[1], 'B', 'I']],
    read([text, a, b], max) {
      const tree = parseTree(text, max)
      if (typeof tree === 'string') return tree
      const names = [a, b].map(t => t.trim().toUpperCase())
      const missing = names.find(t => t === '-' || !tree.includes(t))
      return missing === undefined ? { tree, a: names[0], b: names[1] } : `${missing ? `“${missing.slice(0, 12)}” is not in the tree` : 'One of the two nodes is empty'}. Choose two nodes that are in it.`
    },
    show: ({ tree, a, b }) => [tree.join(' '), a, b],
  },
  start: { tree: 'A B C D E F G H I - J'.split(' '), a: 'H', b: 'J' },
  legend: [['move', 'a and its way up'], ['focus', 'b and its way up'], ['look', 'Passed'], ['done', 'The answer']],
  pseudo: [
    'lca(a, b)',
    '  while depth(a) > depth(b)',
    '    a = parent(a)',
    '  while depth(b) > depth(a)',
    '    b = parent(b)',
    '  while a != b',
    '    a = parent(a), b = parent(b)',
    '  return a',
  ],
  run,
  draw: (s: State, box: Box): Shape[] => drawTree(s.nodes, { x: 8, y: -8, w: box.w - 16, h: box.h + 4 }),
}
export default topic
