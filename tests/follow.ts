// Shared by the tests of the trees that hold keys. Both files run at the same time.
import test from 'node:test'
import assert from 'node:assert/strict'
import { pickInt } from '../src/engine/random.ts'
import { pseudoOf } from '../src/engine/record.ts'
import type { Op, Topic } from '../src/engine/types.ts'
import { fits, seeded } from './check.ts'

/** `check` gets the last picture, and `read` lists the keys in it. */
export const follow = (topic: Topic, check: (state: any, keys: Set<number>, op: Op, had: boolean, ops: Op[]) => void, read: (state: any) => number[]) => test(`${topic.slug} matches a plain set, and keeps its rules after every operation`, () => {
  const rnd = seeded(5)
  const shown = new Set<string>()
  const { input } = topic
  const names = topic.ops!.actions.map(a => a.op)
  for (let t = 0; t < 50; t++) {
    const ops: Op[] = []
    const keys = new Set<number>()
    for (let k = 0; k < 44; k++) {
      // First mostly add, then mostly delete, so that full and nearly empty trees are tested as well.
      const op = rnd() < 0.5 && t % 3 ? (k < 26 ? 'insert' : 'delete') : names[pickInt(0, names.length - 1, rnd)]
      const key = t % 5 ? pickInt(1, 45, rnd) : k + 1
      if (op === 'insert' && keys.size >= input.max) continue
      const had = keys.has(key)
      ops.push([op, key])
      if (op === 'insert') keys.add(key)
      if (op === 'delete') keys.delete(key)
      const frames = topic.run({ ops })
      const { state, note } = frames.at(-1)!
      const why = JSON.stringify(ops)
      for (const f of frames) shown.add(`${op}${f.line}`)
      const sorted = [...keys].sort((a, b) => a - b)
      assert.deepEqual(read(state), sorted, why)
      if (op === 'search') assert.equal(/Found|found/.test(note) && !/not (in|found)/.test(note), had, `${why}: ${note}`)
      if (op === 'from') {
        const list = sorted.filter(x => x >= key)
        assert.ok(list.length ? note.includes(list.slice(0, 7).join(', ')) : /no key|empty/i.test(note), `${why}: ${note}`)
      }
      check(state, keys, ops.at(-1)!, had, ops)
      fits(topic, frames, keys.size, { ops })
    }
  }
  for (const input of [topic.start, { ops: [] }]) fits(topic, topic.run(input), 1, input)
  // Every case in the pseudocode must have its moment, on its own line or on the line inside it.
  for (const op of names) (pseudoOf(topic, { ops: [[op, 1]] }) as string[]).forEach((line, i) => {
    if (/^ +(if|else|return)\b/.test(line) && !shown.has(`${op}${i}`) && !shown.has(`${op}${i + 1}`)) assert.fail(`This line is never used in ${op}: ${line.trim()}`)
  })
})
