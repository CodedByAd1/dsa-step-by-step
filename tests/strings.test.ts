// Runs every string animation on many random inputs and checks it against a simple method.
import test from 'node:test'
import assert from 'node:assert/strict'
import { pickInt, type Rnd } from '../src/engine/random.ts'
import type { Find } from '../src/engine/strings.ts'
import { runs } from './check.ts'

const letters = (n: number, kinds: number, rnd: Rnd) => Array.from({ length: n }, () => String.fromCharCode(65 + pickInt(0, kinds - 1, rnd))).join('')
const places = (text: string, word: string) => [...text].map((_, i) => i).filter(i => text.startsWith(word, i))
const make = (max: number, rnd: Rnd): Find => {
  const kinds = pickInt(1, 4, rnd)
  const text = letters(pickInt(2, max, rnd), kinds, rnd)
  const m = pickInt(1, Math.min(text.length, max > 16 ? 8 : 6), rnd)
  const from = pickInt(0, text.length - m, rnd)
  return { text, word: rnd() < 0.6 ? text.slice(from, from + m) : letters(m, kinds, rnd) }
}

for (const slug of ['naive-string-matching', 'finite-automaton-matching', 'knuth-morris-pratt', 'boyer-moore', 'rabin-karp', 'z-algorithm']) {
  test(`${slug} finds every place`, () => runs(slug, 250, make, ({ text, word }, last, frames) => {
    const want = places(text, word)
    const said = last.note.match(/at (?:the places|place) ([\d, ]+)/)?.[1].split(', ').map(Number) ?? []
    assert.deepEqual(said, want)
    if (slug === 'knuth-morris-pratt') assert.ok(last.counts.Comparisons <= 2 * text.length)
    if (slug === 'z-algorithm') {
      const s = `${word}#${text}`
      const z = [...s].map((_, i) => { let n = 0; while (i + n < s.length && s[n] === s[i + n]) n++; return n })
      assert.deepEqual(last.state.values.slice(1).map((v: any) => Number(v.text)), z.slice(1))
      assert.ok(last.counts.Comparisons <= 2 * s.length)
    } else for (const f of frames) for (const [j, c] of f.state.under.entries()) if (c.tone === 'focus' || c.tone === 'done') assert.equal(c.text, f.state.text[f.state.shift + j].text, f.note)
  }, true))
}

test('Aho-Corasick finds every word at every place', () => runs('aho-corasick', 250, (max, rnd) => {
  const kinds = pickInt(2, 4, rnd)
  return { text: letters(pickInt(2, max, rnd), kinds, rnd), words: [...new Set(Array.from({ length: pickInt(1, max > 14 ? 5 : 4, rnd) }, () => letters(pickInt(1, 3, rnd), kinds, rnd)))] }
}, ({ text, words }, last) => {
  const got = [...last.state.says.matchAll(/([A-Z]+) at (\d+)/g)].map(m => `${m[1]}${m[2]}`).sort()
  assert.deepEqual(got, words.flatMap(w => places(text, w).map(p => `${w}${p}`)).sort())
}))

test('the suffix array is sorted', () => runs('suffix-array', 200, (max, rnd) => ({ text: letters(pickInt(2, max, rnd), pickInt(1, 4, rnd), rnd) }), ({ text }, last) => {
  const want = [...text].map((_, i) => i).sort((a, b) => (text.slice(a) < text.slice(b) ? -1 : 1))
  assert.deepEqual(last.state.rows.map((r: any) => r.start), want)
}))

test('the suffix tree holds every suffix', () => runs('suffix-tree', 200, (max, rnd) => ({ text: letters(pickInt(2, max, rnd), pickInt(1, 6, rnd), rnd) }), ({ text }, last) => {
  const pills = last.state.pills
  const path = (p: any): string => (p.parent === undefined ? '' : path(pills.find((q: any) => q.id === p.parent)) + p.label)
  const s = `${text}$`
  const leaves = pills.filter((p: any) => p.tag !== undefined)
  assert.equal(leaves.length, s.length)
  for (const l of leaves) assert.equal(path(l), s.slice(Number(l.tag)))
  for (const p of pills.slice(1)) if (p.tag === undefined) assert.ok(pills.filter((q: any) => q.parent === p.id).length > 1)
}))

test("Manacher's numbers are right", () => runs('manachers-algorithm', 250, (max, rnd) => ({ text: letters(pickInt(2, max, rnd), pickInt(1, 3, rnd), rnd) }), ({ text }, last) => {
  const s = `#${[...text].join('#')}#`
  const p = [...s].map((_, i) => { let n = 0; while (i - n - 1 >= 0 && s[i + n + 1] === s[i - n - 1]) n++; return n })
  assert.deepEqual(last.state.values.map((v: any) => Number(v.text)), p)
}))
