// Runs the linked lists, stacks and queues on many random operations, and checks them against plain arrays.
import test from 'node:test'
import assert from 'node:assert/strict'
import { pickInt, type Rnd } from '../src/engine/random.ts'
import type { Chain } from '../src/engine/links.ts'
import type { Desk, Slots } from '../src/engine/cells.ts'
import type { Op, OpsInput, Topic } from '../src/engine/types.ts'
import { pseudoOf } from '../src/engine/record.ts'
import { checkSteps, seeded, some } from './check.ts'
import singly from '../src/topics/singly-linked-list/algo.ts'
import doubly from '../src/topics/doubly-linked-list/algo.ts'
import circular from '../src/topics/circular-linked-list/algo.ts'
import circularDoubly from '../src/topics/circular-doubly-linked-list/algo.ts'
import freeList from '../src/topics/overflow-underflow-and-the-free-list/algo.ts'
import reversing from '../src/topics/reversing-a-linked-list/algo.ts'
import merging from '../src/topics/merging-two-sorted-lists/algo.ts'
import polynomial, { type Term } from '../src/topics/polynomial-addition-with-linked-lists/algo.ts'
import cycle from '../src/topics/cycle-detection-tortoise-and-hare/algo.ts'
import arrayStack from '../src/topics/stack-using-an-array/algo.ts'
import linkedStack from '../src/topics/stack-using-a-linked-list/algo.ts'
import brackets from '../src/topics/balanced-brackets/algo.ts'
import postfix from '../src/topics/infix-to-postfix/algo.ts'
import prefix from '../src/topics/infix-to-prefix/algo.ts'
import evaluating from '../src/topics/evaluating-a-postfix-expression/algo.ts'
import arrayQueue from '../src/topics/queue-using-an-array/algo.ts'
import linkedQueue from '../src/topics/queue-using-a-linked-list/algo.ts'
import circularQueue from '../src/topics/circular-queue/algo.ts'
import deque from '../src/topics/deque/algo.ts'
import priorityQueue from '../src/topics/priority-queue/algo.ts'
import twoStacks from '../src/topics/queue-using-two-stacks/algo.ts'

const wide = { w: 812, h: 255 } // the picture on a small laptop
const compared = [{ w: 328, h: 165 }, { w: 421, h: 145 }]
const usual = (topic: Topic) => [{ w: 328, h: topic.tall ? 300 : 270 }, wide]

/** Random operations. A few keys repeat, so that deleting and searching often find something. */
function randomOps(topic: Topic, length: number, rnd: Rnd): Op[] {
  const { actions, top = 24 } = topic.ops!
  // Half the runs mostly add, so that full structures are tested as well.
  const adding = rnd() < 0.5
  return Array.from({ length }, () => {
    const adds = actions.filter(a => a.adds)
    const a = adding && rnd() < 0.6 ? adds[pickInt(0, adds.length - 1, rnd)] : actions[pickInt(0, actions.length - 1, rnd)]
    return [a.op, pickInt(1, top, rnd), pickInt(0, 11, rnd)] as Op
  })
}
/** Checks a topic after every single operation of many random runs. `model` does the operation on a plain array and says what must be in the last sentence. It also gets the picture from before. */
function follow(topic: Topic<OpsInput, any>, model: (list: number[], op: Op, before: any) => RegExp | void, read: (state: any) => number[], small = false) {
  test(`${topic.slug} matches a plain array after every operation`, () => {
    const rnd = seeded(7)
    for (let t = 0; t < 60; t++) {
      const ops = randomOps(topic, 28, rnd)
      const list: number[] = []
      let before = topic.run({ ops: [] }).at(-1)!.state
      for (let n = 1; n <= ops.length; n++) {
        const input = { ops: ops.slice(0, n) }
        const said = model(list, ops[n - 1], before)
        const frames = topic.run(input)
        const end = frames.at(-1)!
        before = end.state
        assert.deepEqual(read(end.state), list, `${JSON.stringify(input.ops)}: ${end.note}`)
        if (said) assert.match(end.note, said, JSON.stringify(input.ops))
        checkSteps(topic, frames, small ? [...usual(topic), ...compared] : usual(topic), pseudoOf(topic, input))
      }
    }
    for (const input of [topic.start, { ops: [] }]) checkSteps(topic, topic.run(input), usual(topic), pseudoOf(topic, input))
  })
}

/** Reads a chain through its links, and checks every link, name and place on the way. */
const readChain = (first: string, last?: string) => (c: Chain) => {
  const cells = c.cells.filter(x => !x.none).sort((a, b) => a.slot - b.slot)
  assert.ok(cells.every((x, i) => !x.off && x.slot === i), 'a node is still hanging, or not in its place')
  const ids = cells.map(x => x.id)
  const closed = c.ring && ids.length > 0
  const arrows = (back: boolean) => c.links.filter(l => !!l.back === back).map(l => `${l.from}>${l.to}`).sort()
  const after = (i: number) => ids[i + 1] ?? (closed ? ids[0] : 'null')
  assert.deepEqual(arrows(false), ids.map((id, i) => `${id}>${after(i)}`).sort())
  if (c.parts === 2) assert.deepEqual(arrows(true), ids.map((id, i) => `${id}>${ids[i - 1] ?? (closed ? ids.at(-1) : '')}`).filter(l => !l.endsWith('>')).sort())
  const named = (name: string) => c.cells.find(x => x.name?.split(', ').includes(name))?.id
  if (first) assert.equal(named(first), ids[0] ?? 'null')
  if (last) assert.equal(named(last), ids.at(-1) ?? 'null')
  return cells.map(x => Number(x.text))
}
const listModel = (list: number[], [op, key = 0, place = 0]: Op) => {
  const full = list.length === 10
  if (op === 'first' && !full) list.unshift(key)
  if (op === 'last' && !full) list.push(key)
  if (op === 'at' && !full && place <= list.length) list.splice(place, 0, key)
  if (op === 'deleteFirst') list.shift()
  if (op === 'deleteLast') list.pop()
  const at = list.indexOf(key)
  if (op === 'delete' && at >= 0) list.splice(at, 1)
  if (op === 'search') return at >= 0 ? new RegExp(`^Found ${key} at position ${at}\\.`) : new RegExp(`${key} is not in (it|the list)`)
}
follow(singly, listModel, readChain('head'), true)
follow(doubly, listModel, readChain('head', 'tail'), true)
follow(circular, listModel, readChain('', 'tail'), true)
follow(circularDoubly, listModel, readChain('head'), true)

const stackModel = (list: number[], [op, key = 0]: Op) => {
  if (op === 'push' && list.length === 8) return /overflow|has room for 8/
  if (op === 'push') list.push(key)
  else if (!list.length) return /empty/
  else if (op === 'pop') return new RegExp(`The answer is ${list.pop()}\\.`)
  else return new RegExp(`\\b${list.at(-1)}\\.`)
}
/** The filled places of an array, in order, from one mark to another. */
const readSlots = (s: Slots, from: number, count: number) => {
  assert.equal(s.items.filter(Boolean).length, count, 'a value was lost or left behind')
  return Array.from({ length: count }, (_, i) => Number(s.items[(from + i) % s.items.length]!.text))
}
const mark = (s: Slots, name: string) => s.marks.find(m => m[0] === name)?.[1]
follow(arrayStack, stackModel, (s: Slots) => readSlots(s, 0, mark(s, 'top')! + 1), true)
follow(linkedStack, stackModel, (c: Chain) => readChain('top')(c).reverse(), true)

const queueModel = (hasRoom: (list: number[], before: any) => boolean) => (list: number[], [op, key = 0]: Op, before: any) => {
  if (op === 'enqueue' && !hasRoom(list, before)) return /overflow|has room for 8/
  if (op === 'enqueue') list.push(key)
  else if (!list.length) return /empty/
  else return new RegExp(op === 'dequeue' ? `^The answer is ${list[0]}\\.|^Pop ${list.shift()} ` : `\\b${list[0]}\\b`)
}
// In a plain array, eight values can join in total, however many have left.
follow(arrayQueue, queueModel((_, s: Slots) => mark(s, 'rear')! < 7), (s: Slots) => readSlots(s, mark(s, 'front')!, mark(s, 'rear')! - mark(s, 'front')! + 1), true)
follow(linkedQueue, queueModel(list => list.length < 8), readChain('front', 'rear'), true)
follow(circularQueue, queueModel(list => list.length < 8), (s: Slots) => {
  const count = Number(s.centre!.split(' ').at(-1))
  if (count) assert.equal(mark(s, 'rear'), (mark(s, 'front')! + count - 1) % 8)
  return readSlots(s, mark(s, 'front')!, count)
}, true)
const pile = (s: Slots) => s.items.filter(Boolean).map(i => Number(i!.text))
follow(twoStacks, queueModel((_, s) => pile(s.in).length < 8), s => [...pile(s.out).reverse(), ...pile(s.in)], true)
follow(deque, (list, [op, key = 0]) => {
  if (op.startsWith('add')) {
    if (list.length === 8) return /overflow/
    op === 'addRear' ? list.push(key) : list.unshift(key)
  } else if (!list.length) return /underflow/
  else return new RegExp(`The answer is ${op === 'removeFront' ? list.shift() : list.pop()}\\.`)
}, (s: Slots) => readSlots(s, mark(s, 'front')!, Number(s.centre!.split(' ').at(-1))))

test('priority-queue keeps the most urgent first, and ties in the order they came', () => {
  const rnd = seeded(8)
  for (let t = 0; t < 60; t++) {
    const ops = randomOps(priorityQueue, 28, rnd)
    const list: { key: number; job: string }[] = []
    let made = 0
    for (let n = 1; n <= ops.length; n++) {
      const [op, key = 0] = ops[n - 1]
      let said = /empty/
      if (op === 'insert') {
        said = /./
        if (list.length < 8) {
          list.push({ key, job: `job ${String.fromCharCode(65 + (made++ % 26))}` })
          list.sort((a, b) => a.key - b.key)
        }
      } else if (list.length) said = new RegExp(`${list[0].job}\\b`, 'i')
      if (op === 'remove') list.shift()
      const frames = priorityQueue.run({ ops: ops.slice(0, n) })
      const { state, note } = frames.at(-1)!
      assert.deepEqual(readChain('front')(state), list.map(x => x.key))
      assert.deepEqual(state.cells.filter(c => !c.none).map(c => c.tag), list.map(x => x.job))
      assert.match(note, said)
      checkSteps(priorityQueue, frames, usual(priorityQueue))
    }
  }
})

test('overflow-underflow-and-the-free-list never loses a memory cell', () => {
  const rnd = seeded(9)
  for (let t = 0; t < 80; t++) {
    const ops = randomOps(freeList, 24, rnd)
    const list: number[] = []
    for (let n = 1; n <= ops.length; n++) {
      const [op, key = 0] = ops[n - 1]
      let said = /./
      if (op === 'first') list.length === 6 ? (said = /^Overflow/) : list.unshift(key)
      else if (!list.length) said = /^Underflow/
      else if (op === 'deleteFirst') list.shift()
      else if (list.includes(key)) list.splice(list.indexOf(key), 1)
      else said = /not in the list/
      const frames = freeList.run({ ops: ops.slice(0, n) })
      const { state: s, note, counts } = frames.at(-1)!
      assert.match(note, said)
      const walk = (name: string) => {
        const cells: number[] = []
        for (let i = s.names.find(x => x[0] === name)![1]; i !== null; i = s.link[i]) cells.push(i)
        return cells
      }
      assert.deepEqual(walk('start').map(i => s.info[i]), list)
      assert.deepEqual([...walk('start'), ...walk('avail')].sort(), [0, 1, 2, 3, 4, 5])
      assert.deepEqual([counts['Cells in use'], counts['Free cells']], [list.length, 6 - list.length])
      for (const f of frames) assert.equal(new Set([...f.state.list, ...f.state.free]).size, 6, 'a cell disappeared for a moment')
      checkSteps(freeList, frames, usual(freeList))
    }
  }
})

test('reversing-a-linked-list turns every arrow', () => {
  for (let n = 1; n <= 12; n++) {
    const frames = reversing.run(Array.from({ length: n }, (_, i) => i + 1))
    const { links, cells } = frames.at(-1)!.state
    assert.deepEqual(links.map(l => `${l.from}>${l.to}`), Array.from({ length: n }, (_, i) => `${i}>${i ? i - 1 : 'left'}`))
    assert.equal(cells.find(c => c.name === 'head')!.id, String(n - 1))
    checkSteps(reversing, frames, n <= 8 ? undefined : [wide])
  }
})

test('merging-two-sorted-lists gives one sorted list, with equal numbers in order', () => {
  const rnd = seeded(10)
  const up = (n: number) => Array.from({ length: n }, () => pickInt(1, 20, rnd)).sort((x, y) => x - y)
  for (let t = 0; t < 300; t++) {
    const [a, b] = [up(pickInt(1, 8, rnd)), up(pickInt(1, 8, rnd))]
    const frames = merging.run({ a, b })
    const { state, counts } = frames.at(-1)!
    const next = new Map(state.links.map(l => [l.from, l.to]))
    const order: string[] = []
    for (let id = next.get('dummy')!; id !== 'end'; id = next.get(id)!) order.push(id)
    const want = [...a.map((v, i) => ({ v, id: `a${i}` })), ...b.map((v, i) => ({ v, id: `b${i}` }))].sort((x, y) => x.v - y.v)
    assert.deepEqual(order, want.map(x => x.id))
    assert.equal(counts['Links set'], counts.Comparisons + 1)
    checkSteps(merging, some(frames), a.length <= 6 && b.length <= 6 ? undefined : [wide])
  }
})

test('polynomial-addition-with-linked-lists gives the right sum', () => {
  const rnd = seeded(11)
  const some5 = () => {
    const p = Array.from({ length: 10 }, (_, e): Term => [pickInt(-3, 3, rnd), 9 - e]).filter(x => x[0] && rnd() < 0.55).slice(0, 5)
    return p.length ? p : [[2, 1] as Term]
  }
  for (let t = 0; t < 300; t++) {
    const [a, b] = [some5(), some5()]
    const want = Array.from({ length: 10 }, (_, e) => [a, b].flat().filter(x => x[1] === 9 - e).reduce((s, x) => s + x[0], 0))
    const frames = polynomial.run({ a, b })
    const { state, counts } = frames.at(-1)!
    const sum = state.cells.filter(c => c.lane === 2 && !c.none).map(c => c.text)
    assert.equal(sum.length, want.filter(Boolean).length)
    assert.equal(counts['Nodes made'], sum.length)
    const plain = sum.map(s => s.replace('−', '-').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, d => String('⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(d))))
    assert.deepEqual(plain, want.flatMap((c, i) => (c ? [`${Math.abs(c) === 1 && i < 9 ? (c < 0 ? '-' : '') : c}${i < 9 ? 'x' : ''}${i < 8 ? 9 - i : ''}`] : [])))
    checkSteps(polynomial, some(frames))
  }
})

test('cycle-detection-tortoise-and-hare finds where every loop starts', () => {
  for (let n = 1; n <= 12; n++) {
    for (const back of [null, ...Array.from({ length: n }, (_, i) => i)]) {
      const frames = cycle.run({ n, back })
      const { note } = frames.at(-1)!
      if (back === null) assert.match(note, /has no loop/)
      else assert.ok(note.includes(`the loop starts there. It holds ${n - back} node`) && note.includes(`at ${String.fromCharCode(65 + back)},`), note)
      assert.equal(new Set(frames.map(f => f.note)).size > 2 || n === 1, true)
      checkSteps(cycle, frames, n <= 10 ? undefined : [wide])
    }
  }
})

test('balanced-brackets agrees with crossing out pairs', () => {
  const rnd = seeded(12)
  let good = 0
  for (let t = 0; t < 3000; t++) {
    const tokens = Array.from({ length: pickInt(1, t % 2 ? 6 : 18, rnd) }, () => '()()[]{}a+'[pickInt(0, t % 3 ? 3 : 9, rnd)])
    let left = tokens.join('').replace(/[a+]/g, '')
    for (let was = ''; was !== left;) left = (was = left).replace(/\(\)|\[\]|\{\}/g, '')
    const frames = brackets.run(tokens)
    assert.equal(frames.at(-1)!.state.words, left ? 'not balanced' : 'balanced', tokens.join(''))
    good += left ? 0 : 1
    if (t < 200) checkSteps(brackets, frames, tokens.length <= 12 ? usual(brackets) : [wide])
  }
  assert.ok(good > 100)
})

type Tree = string | [Tree, string, Tree]
const rank: Record<string, number> = { '+': 1, '-': 1, '*': 2, '/': 2, '^': 3 }
const grow = (values: number, rnd: Rnd, leaf: () => string): Tree => {
  if (values === 1) return leaf()
  const left = pickInt(1, values - 1, rnd)
  return [grow(left, rnd, leaf), '+-*/^'[pickInt(0, 4, rnd)], grow(values - left, rnd, leaf)]
}
/** Writes a tree as people do, with only the brackets that it needs, and now and then one more. */
const infix = (t: Tree, rnd: Rnd): string[] => {
  if (typeof t === 'string') return [t]
  const [l, op, r] = t
  const side = (s: Tree, right: boolean) => {
    const inner = infix(s, rnd)
    if (typeof s === 'string') return inner
    const need = rank[s[1]] < rank[op] || (rank[s[1]] === rank[op] && (op === '^') !== right)
    return need || rnd() < 0.15 ? ['(', ...inner, ')'] : inner
  }
  return [...side(l, false), op, ...side(r, true)]
}
const post = (t: Tree): string[] => (typeof t === 'string' ? [t] : [...post(t[0]), ...post(t[2]), t[1]])
const pre = (t: Tree): string[] => (typeof t === 'string' ? [t] : [t[1], ...pre(t[0]), ...pre(t[2])])

test('infix-to-postfix and infix-to-prefix keep the meaning of every expression', () => {
  const rnd = seeded(13)
  for (let t = 0; t < 1500; t++) {
    let n = 0
    const tree = grow(pickInt(1, 7, rnd), rnd, () => String.fromCharCode(65 + n++))
    const tokens = infix(tree, rnd)
    for (const [topic, want] of [[postfix, post(tree)], [prefix, pre(tree)]] as [Topic<string[], Desk>, string[]][]) {
      const frames = topic.run(tokens)
      const { state, counts } = frames.at(-1)!
      assert.deepEqual(state.out!.map(i => i.text), want, tokens.join(' '))
      assert.equal(counts.Pushes, counts.Pops)
      if (t < 150 && tokens.length <= 17) checkSteps(topic, some(frames), tokens.length <= 13 ? usual(topic) : [wide])
    }
  }
})

test('evaluating-a-postfix-expression gets the right answer', () => {
  const rnd = seeded(14)
  const value = (t: Tree): number => {
    if (typeof t === 'string') return Number(t)
    const [a, b] = [value(t[0]), value(t[2])]
    return t[1] === '+' ? a + b : t[1] === '-' ? a - b : t[1] === '*' ? a * b : t[1] === '/' ? a / b : a ** b
  }
  let stopped = 0
  for (let t = 0; t < 1500; t++) {
    const tree = grow(pickInt(1, 6, rnd), rnd, () => String(pickInt(0, 9, rnd)))
    const frames = evaluating.run(post(tree))
    const { words } = frames.at(-1)!.state
    if (words === 'no answer') stopped++
    else {
      const got = Number(words!.replace('answer: ', '').replace('−', '-'))
      const want = value(tree)
      assert.ok(Math.abs(got - want) <= Math.max(0.0051, Math.abs(want) * 0.051), `${post(tree)}: ${got}, not ${want}`)
    }
    if (t < 200) checkSteps(evaluating, frames, usual(evaluating))
  }
  assert.ok(stopped > 10 && stopped < 700)
  assert.match(evaluating.run(['9', '3', '3', '-', '/']).at(-1)!.note, /divided by 0/)
})
