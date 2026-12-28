// Before a rotation, the picture must say L or R on the link that turns, and the text must name the same case.
import assert from 'node:assert/strict'
import test from 'node:test'
import { pickInt } from '../src/engine/random.ts'
import type { TreeState } from '../src/engine/searchtree.ts'
import type { Op, Topic } from '../src/engine/types.ts'
import { seeded } from './check.ts'
import avl from '../src/topics/avl-tree/algo.ts'
import redBlack from '../src/topics/red-black-tree/algo.ts'
import splay from '../src/topics/splay-tree/algo.ts'
import treap from '../src/topics/treap/algo.ts'

// The stage on a laptop, on the Compare page, on a phone, and on a phone that stands beside another.
const boxes = [{ w: 810, h: 300 }, { w: 560, h: 220 }, { w: 328, h: 270 }, { w: 328, h: 165 }]

for (const topic of [avl, redBlack, splay, treap] as Topic<any, TreeState>[]) test(`${topic.slug} shows the case before it rotates`, () => {
  const rnd = seeded(11)
  const cases = new Set<string>()
  for (let round = 0; round < 60; round++) {
    const ops: Op[] = []
    for (let i = 0; i < 40; i++) {
      const op = i < 18 ? 'insert' : ['insert', 'delete', 'search'][pickInt(0, 2, rnd)]
      ops.push([op, round % 6 ? pickInt(1, 31, rnd) : (i % 31) + 1])
      const frames = topic.run({ ops })
      frames.forEach((f, k) => {
        const { nodes } = f.state
        const lettered = nodes.filter(n => n.side)
        for (const n of lettered) assert.equal(n.side, Number(n.id) < Number(n.parent) ? 'L' : 'R')
        const named = /This is the ([LR]{2}) case/.exec(f.note)
        if (named) {
          const way = lettered.sort((a, b) => a.depth - b.depth)
          assert.deepEqual([way.map(n => n.side).join(''), way[1].parent], [named[1], way[0].id], f.note)
          cases.add(named[1])
          if (topic !== splay) assert.equal(/ then (above )?\d+( (left|right))?\.$/.test(f.note), named[1][0] !== named[1][1], `one or two rotations? ${f.note}`)
        }
        const next = frames[k + 1]
        if (next && next.counts.Rotations > f.counts.Rotations) {
          assert.equal(next.counts.Rotations, f.counts.Rotations + 1)
          // The node that goes up has its old parent below it afterwards.
          assert.ok(lettered.some(n => next.state.nodes.find(m => m.id === n.parent)?.parent === n.id), `no letter on the link that turns: ${f.note} | ${next.note}`)
        }
        if (lettered.length && nodes.length <= 20) for (const box of nodes.length > 15 ? boxes.slice(0, 2) : boxes) {
          const shapes = topic.draw(f.state, box)
          const texts = shapes.filter(s => s.kind === 'text')
          const dots = shapes.filter(s => s.kind === 'dot' && s.id.startsWith('n:'))
          const letters = shapes.filter(s => s.id.startsWith('s:'))
          assert.equal(letters.length, lettered.length)
          for (const s of letters) {
            const half = s.w! / 2
            assert.ok(s.x > half && s.x < box.w - half && s.y > half, 'a letter leaves the stage')
            for (const d of dots) assert.ok(Math.hypot(Math.max(0, Math.abs(d.x - s.x) - half), Math.max(0, Math.abs(d.y - s.y) - half)) > d.r! - 3, `${JSON.stringify(box)}, ${nodes.length} nodes: the letter of ${s.id} covers ${d.id}`)
            for (const x of texts) assert.ok(Math.abs(x.x - s.x) > half + 2 || Math.abs(x.y - s.y) > half + 3, `${JSON.stringify(box)}, ${nodes.length} nodes: the letter of ${s.id} covers ${x.id}`)
          }
        }
      })
    }
  }
  assert.deepEqual([...cases].sort(), topic === treap ? [] : ['LL', 'LR', 'RL', 'RR'])
})
