// Shared by the tests of the animations.
import assert from 'node:assert/strict'
import type { Rnd } from '../src/engine/random.ts'
import { pseudoOf } from '../src/engine/record.ts'
import type { Frame, Shape, Topic } from '../src/engine/types.ts'

export function seeded(seed: number): Rnd {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32
  }
}

/** Things that must hold for every step of every topic, on a phone and on a wide screen. */
export function checkSteps(topic: Topic, frames: Frame<any>[], sizes = [{ w: 336, h: topic.tall ? 430 : 300 }, { w: 860, h: 440 }], pseudo = topic.pseudo as string[]) {
  assert.ok(frames.length > 0)
  // Where the method itself speaks of null, so may its sentences.
  const broken = topic.ops || pseudo.join().includes('null') ? /undefined|NaN|Infinity/ : /undefined|NaN|Infinity|null/
  for (const f of frames) {
    assert.ok(pseudo[f.line]?.trim(), `${topic.slug}: line ${f.line} is empty`)
    assert.ok(f.note && !broken.test(f.note), `${topic.slug}: bad sentence "${f.note}"`)
    for (const [name, n] of Object.entries(f.counts)) assert.ok(Number.isFinite(n), `${topic.slug}: ${name} is ${n}`)
    for (const box of sizes) {
      const shapes = topic.draw(f.state, box)
      assert.equal(new Set(shapes.map(s => s.id)).size, shapes.length, `${topic.slug}: two shapes share an id`)
      // Millions of shapes pass here, so a sentence is only written when something is wrong.
      const wrong = (s: Shape, what: string) => assert.fail(`${topic.slug}: ${s.id} "${s.text ?? ''}" ${what} at ${s.x},${s.y} in ${box.w}x${box.h}: ${f.note}`)
      for (const s of shapes) {
        for (const k in s) if (typeof s[k as keyof Shape] === 'number' && !Number.isFinite(s[k as keyof Shape])) wrong(s, `has ${k} = ${s[k as keyof Shape]}`)
        // Words and boxes must fit as a whole, not only by their middle. The width of a word is a careful guess.
        const high = s.kind === 'text' ? (s.size ?? 14) * 0.4 : s.kind === 'box' ? s.h! / 2 : s.kind === 'dot' ? s.r! : 0
        const wide = s.kind === 'text' ? (s.text!.length * (s.size ?? 14) * 0.42) / 2 : s.kind === 'box' ? s.w! / 2 : high
        if (s.clip) continue
        if (!(s.y - high >= -2 && s.y + high <= box.h + 2 && s.x - wide >= -2 && s.x + wide <= box.w + 2)) wrong(s, 'is cut off')
        if (!(s.x >= -1 && s.x <= box.w + 1 && s.y >= -1 && s.y <= box.h + 1)) wrong(s, 'is off the stage')
      }
    }
  }
}
export const some = <T>(frames: T[]) => (frames.length < 12 ? frames : [frames[0], ...frames.filter((_, i) => i % Math.ceil(frames.length / 10) === 0), frames.at(-1)!])

const wide = { w: 812, h: 255 } // the picture on a small laptop
const phone = { w: 328, h: 270 }
const compared = [{ w: 328, h: 165 }, { w: 421, h: 145 }]

/** Every step must fit: up to the phone limit in all pictures, and up to the full limit on a laptop. */
export function fits(topic: Topic, frames: Frame<any>[], size: number, input: unknown) {
  const pseudo = pseudoOf(topic, input)
  if (size <= topic.input.phoneMax) checkSteps(topic, some(frames), [phone, wide, ...(topic.ops && topic.slug !== 'disjoint-sets-union-find' ? compared : [])], pseudo)
  else checkSteps(topic, some(frames), [wide], pseudo)
}
