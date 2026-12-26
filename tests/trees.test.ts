// Runs the typed trees, the trees for words and union-find on many random inputs, and checks them against simpler methods.
import test from 'node:test'
import assert from 'node:assert/strict'
import { pickInt, type Rnd, shuffle } from '../src/engine/random.ts'
import { plant, type Plant } from '../src/engine/plant.ts'
import type { TreeDot } from '../src/engine/tree.ts'
import type { Op, OpsInput, Topic } from '../src/engine/types.ts'
import { fits, seeded } from './check.ts'
import terms from '../src/topics/binary-tree-terms-and-types-full-complete-extended/algo.ts'
import stored from '../src/topics/binary-tree-array-and-linked-representation/algo.ts'
import traversals from '../src/topics/traversals-preorder-inorder-postorder-level-order/algo.ts'
import building from '../src/topics/building-a-tree-from-its-traversals/algo.ts'
import expression from '../src/topics/expression-tree/algo.ts'
import threaded from '../src/topics/threaded-binary-tree/algo.ts'
import ancestor from '../src/topics/lowest-common-ancestor/algo.ts'
import trie from '../src/topics/trie/algo.ts'
import compressed from '../src/topics/compressed-trie-radix-tree/algo.ts'
import ternary from '../src/topics/ternary-search-tree/algo.ts'
import sets from '../src/topics/disjoint-sets-union-find/algo.ts'

const minus = (s: string) => Number(s.replace('−', '-'))

// ---- Trees that someone types in ----

/** A random tree of at most 5 levels, as its parts level by level. */
function randomTree(n: number, rnd: Rnd): string[] {
  const names = shuffle(Array.from({ length: 31 }, (_, i) => (i % 2 ? String(i + 9) : String.fromCharCode(65 + i / 2))), rnd)
  const taken = new Map([[1, names[0]]])
  while (taken.size < n) {
    const open = [...taken.keys()].flatMap(p => [2 * p, 2 * p + 1]).filter(p => p < 32 && !taken.has(p))
    taken.set(open[pickInt(0, open.length - 1, rnd)], names[taken.size])
  }
  const tokens = [taken.get(1)!]
  for (const p of [...taken.keys()].sort((a, b) => a - b)) for (const kid of [2 * p, 2 * p + 1]) tokens.push(taken.get(kid) ?? '-')
  while (tokens.at(-1) === '-') tokens.pop()
  return tokens
}
const order = {
  Preorder: (n: Plant | null): string[] => (n ? [n.id, ...order.Preorder(n.left), ...order.Preorder(n.right)] : []),
  Inorder: (n: Plant | null): string[] => (n ? [...order.Inorder(n.left), n.id, ...order.Inorder(n.right)] : []),
  Postorder: (n: Plant | null): string[] => (n ? [...order.Postorder(n.left), ...order.Postorder(n.right), n.id] : []),
}

test('typed trees: terms, storage, traversals, building, threads and common ancestors', () => {
  const rnd = seeded(11)
  for (let t = 0; t < 150; t++) {
    const n = t < 4 ? 1 : pickInt(2, t % 2 ? 15 : 31, rnd)
    const tree = randomTree(n, rnd)
    const nodes = plant(tree)
    const [root] = nodes
    assert.equal(nodes.length, n)
    const about = `${tree}`
    const go = (topic: Topic, input: any) => {
      const frames = topic.run(input)
      fits(topic, frames, n, input)
      assert.deepEqual(topic.text!.read(topic.text!.show(input), topic.input.max), input, `${topic.slug} ${about}`)
      return frames
    }

    const facts = new Map((go(terms, tree).at(-1)!.state as any).facts as [string, string][])
    const kids = (p: Plant) => Number(!!p.left) + Number(!!p.right)
    const height = Math.max(...nodes.map(p => p.depth))
    // Numbered as in an array, a complete tree has no gaps.
    const places = new Map<Plant, number>()
    for (const p of nodes) places.set(p, p.up ? 2 * places.get(p.up)! + (p === p.up.left ? 1 : 2) : 0)
    const size = Math.max(...places.values()) + 1
    assert.deepEqual(Object.fromEntries(facts), {
      nodes: String(n), leaves: String(nodes.filter(p => !kids(p)).length), height: String(height),
      full: nodes.some(p => kids(p) === 1) ? 'no' : 'yes', complete: size === n ? 'yes' : 'no', extended: `+${n + 1}`,
    }, about)

    // Its array has room for 4 levels.
    if (height < 4) {
      const kept = go(stored, tree)
      const { array } = kept.findLast(f => f.state.array)!.state
      assert.deepEqual(array.map((c: any) => c?.text ?? null), Array.from({ length: size }, (_, i) => nodes.find(p => places.get(p) === i)?.text ?? null), about)
      assert.deepEqual(kept.at(-1)!.counts, { 'Array places': size, 'Empty places': size - n })
    }

    for (const name of ['Preorder', 'Inorder', 'Postorder'] as const) assert.deepEqual(go(traversals, { order: name, tree }).at(-1)!.state.written, order[name](root), `${name} ${about}`)
    assert.deepEqual(go(traversals, { order: 'Level order', tree }).at(-1)!.state.written, nodes.map(p => p.id), about)

    if (n <= 24) for (const first of ['Preorder', 'Postorder'] as const) {
      const built = go(building, { first, list: order[first](root), inorder: order.Inorder(root) }).at(-1)!.state.nodes as TreeDot[]
      const shape = (list: { id: string; parent?: string }[]) => list.map(d => `${d.id}<${d.parent}`).sort()
      assert.deepEqual(shape(built), shape(nodes.map(p => ({ id: p.id, parent: p.up?.id }))), `${first} ${about}`)
    }

    if (n <= 21) {
      const end = go(threaded, tree).at(-1)!
      const line = order.Inorder(root)
      assert.deepEqual(end.state.written, line, about)
      // Every empty link but the first and the last one becomes a thread.
      assert.equal(end.counts.Threads, n - 1, about)
      for (const { from, to } of end.state.threads) assert.equal(Math.abs(line.indexOf(from) - line.indexOf(to)), 1, about)
    }

    const [a, b] = [nodes[pickInt(0, n - 1, rnd)], nodes[pickInt(0, n - 1, rnd)]]
    const way = (p: Plant | null): Plant[] => (p ? [p, ...way(p.up)] : [])
    const both = way(a).find(p => way(b).includes(p))!
    const end = go(ancestor, { tree, a: a.id, b: b.id }).at(-1)!
    assert.match(end.note, new RegExp(`of ${a.id} and ${b.id} is ${both.id}\\.`), about)
    assert.equal(end.counts['Links followed'], a.depth + b.depth - 2 * both.depth, about)
  }
})

test('two lists that belong to no tree are refused', () => {
  const read = (first: string, list: string, inorder: string) => building.text!.read([first, list, inorder], 24)
  for (const bad of [
    ['Preorder', '', ''], ['Preorder', 'A B', 'A C'], ['Preorder', 'A B A', 'B A A'], ['Preorder', 'A B C', 'C A B'], ['Postorder', 'A B C', 'B C A'],
    ['Preorder', 'A B C', 'A B'], ['Preorder', 'A B C?', 'A B C?'], ['Preorder', 'A B C D E F G', 'A B C D E F G'],
  ]) assert.equal(typeof read(bad[0], bad[1], bad[2]), 'string', bad.join(' | '))
  assert.notEqual(typeof read('Postorder', 'b c a', 'b a c'), 'string')
})

test('expression tree gives the same value as JavaScript, and never divides by zero in silence', () => {
  const rnd = seeded(12)
  const make = (depth: number): string => (depth && rnd() < 0.8 ? `(${make(depth - 1)} ${'+-*/'[pickInt(0, 3, rnd)]} ${make(depth - 1)})` : String(pickInt(0, 12, rnd)))
  let zero = 0
  for (let t = 0; t < 500; t++) {
    const text = make(3)
    const tokens = expression.text!.read([text], 25) as string[]
    if (typeof tokens === 'string') continue
    const frames = expression.run(tokens)
    fits(expression, frames, tokens.length, tokens)
    const dots = frames.at(-1)!.state.nodes as TreeDot[]
    const root = dots.find(d => !d.parent)!
    const value = eval(text)
    if (!Number.isFinite(value) || frames.some(f => /has no answer/.test(f.note))) zero++
    else if (dots.length > 1) assert.ok(Math.abs(minus(root.tag!) - value) < 0.006 * Math.max(1, Math.abs(value)), `${text} = ${value}, not ${root.tag}`)
  }
  assert.ok(zero > 5, 'division by zero was hardly tested')
})

// ---- Trees for words, and sets ----

/** All words in the picture, read from the root down. */
const spell: Record<string, (nodes: any[]) => string[]> = {
  [trie.slug]: nodes => nodes.filter(n => n.ring).map(n => { let word = ''; for (let at = n; at?.parent; at = nodes.find(m => m.id === at.parent)) word = at.text + word; return word }),
  [compressed.slug]: nodes => nodes.filter(n => n.end).map(n => { let word = ''; for (let at = n; at?.parent; at = nodes.find(m => m.id === at.parent)) word = at.label + word; return word }),
  // Only a solid link goes on to the next letter. A dashed one looks for another letter in the same place.
  [ternary.slug]: nodes => nodes.filter(n => n.ring).map(n => { let word = n.text; for (let at = n; at.parent; at = nodes.find(m => m.id === at.parent)) if (!at.dash) word = nodes.find(m => m.id === at.parent).text + word; return word }),
}
for (const topic of [trie, compressed, ternary] as Topic<OpsInput<string>, any>[]) test(`${topic.slug} matches a plain set of words`, () => {
  const rnd = seeded(6)
  const words = topic.ops!.words!
  for (let t = 0; t < 60; t++) {
    const ops: Op<string>[] = []
    const have = new Set<string>()
    for (let k = 0; k < 36; k++) {
      const op = t % 2 && rnd() < 0.5 ? 'insert' : topic.ops!.actions[pickInt(0, 3, rnd)].op
      const word = words[pickInt(0, words.length - 1, rnd)].slice(0, op === 'starts' ? pickInt(1, 3, rnd) : 5)
      if (op === 'insert' && have.size >= topic.input.max) continue
      const had = have.has(word)
      ops.push([op, word])
      if (op === 'insert') have.add(word)
      if (op === 'delete') have.delete(word)
      const frames = topic.run({ ops })
      const { state, note, counts } = frames.at(-1)!
      const why = `${JSON.stringify(ops)}: ${note}`
      const sorted = [...have].sort()
      assert.deepEqual(spell[topic.slug](state.nodes).sort(), sorted, why)
      if (op === 'search') assert.equal(/is in the tree|is found/.test(note), had, why)
      if (op === 'starts') {
        const want = sorted.filter(w => w.startsWith(word))
        assert.ok(want.length ? note.includes(want.slice(0, 7).join(', ')) : /no word/i.test(note), why)
      }
      // No node may be left over: each one is the end of a word or has something below it.
      for (const n of state.nodes) if (n.parent) assert.ok(n.ring || n.end || state.nodes.filter((m: any) => m.parent === n.id).length > (topic === compressed ? 1 : 0), `${why}: node ${n.id} is not needed`)
      if (topic === trie) assert.equal(counts['Nodes in the tree'], new Set(sorted.flatMap(w => [...w].map((_, i) => w.slice(0, i + 1)))).size, why)
      fits(topic, frames, have.size, { ops })
    }
  }
  for (const input of [topic.start, { ops: [] }]) fits(topic, topic.run(input), 1, input)
})

test('union-find matches plain sets', () => {
  const rnd = seeded(8)
  for (let t = 0; t < 80; t++) {
    const ops: Op[] = []
    const group = Array.from({ length: 11 }, (_, i) => i)
    for (let k = 0; k < 20; k++) {
      const [a, b] = [pickInt(1, 10, rnd), pickInt(1, 10, rnd)]
      const op: Op = rnd() < 0.6 ? ['union', a, b] : ['find', a]
      ops.push(op)
      if (op[0] === 'union') { const from = group[b]; group.forEach((g, i) => { if (g === from) group[i] = group[a] }) }
      const frames = sets.run({ ops })
      const { state } = frames.at(-1)!
      const why = JSON.stringify(ops)
      const root = (i: number): number => (state.parent[i - 1].to === i ? i : root(state.parent[i - 1].to))
      for (let i = 1; i <= 10; i++) for (let j = 1; j <= 10; j++) assert.equal(root(i) === root(j), group[i] === group[j], `${why}: ${i} and ${j}`)
      for (const [r, n] of Object.entries(state.sizes)) assert.equal(n, group.filter((g, i) => i && g === group[Number(r)]).length, why)
      // Every node on the way of a search now points straight at the root.
      if (op[0] === 'find') assert.equal(state.parent[a - 1].to, root(a), why)
      fits(sets, frames, 1, { ops })
    }
  }
})
