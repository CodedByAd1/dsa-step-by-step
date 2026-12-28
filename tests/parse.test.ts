import test from 'node:test'
import { bestVoice, spoken } from '../src/lib/speech.ts'
import assert from 'node:assert/strict'
import { parseBrackets, parseInfix, parseNumbers, parsePostfix, spaced } from '../src/engine/parse.ts'
import { toRgb } from '../src/engine/paint.ts'
import { colour } from '../src/lib/pseudo.ts'
import { parseTree } from '../src/engine/plant.ts'
import { pseudoOf, shorten } from '../src/engine/record.ts'
import { groups, ready, topics } from '../src/data/registry.ts'
import { parsePolynomial } from '../src/topics/polynomial-addition-with-linked-lists/algo.ts'
import type { Topic } from '../src/engine/types.ts'
import { existsSync, readFileSync } from 'node:fs'

test('typed numbers', () => {
  assert.deepEqual(parseNumbers(' 4, 17 8;99\n1 ', 2, 20), [4, 17, 8, 99, 1])
  for (const bad of ['', '5', '1,2,3,4', '0 4', '-3 4', '100 4', '2.5 4', 'x 4']) assert.equal(typeof parseNumbers(bad, 2, 3), 'string', bad)
})

test('typed expressions', () => {
  assert.deepEqual(parseInfix('a+ 12*(C−d) ', 9), ['A', '+', '12', '*', '(', 'C', '-', 'D', ')'])
  assert.equal(spaced(['(', 'A', '+', 'B', ')', '*', 'C']), '(A + B) * C')
  for (const bad of ['', 'A B', 'A +', '+ A', '()', 'A (B)', '(A', 'A)', '((A)', 'A + * B', 'A & B', 'A + 100', '-A', 'A+B+C+D+E+F']) assert.equal(typeof parseInfix(bad, 9), 'string', bad)
  assert.deepEqual(parsePostfix('5 3+ 20 *', 9), ['5', '3', '+', '20', '*'])
  for (const bad of ['', '5 3', '5 +', '+', '5 3 + -', '5 A +', '100 2 +', '1 2.5 +', '1 1 + 1 + 1 + 1 + 1 +']) assert.equal(typeof parsePostfix(bad, 9), 'string', bad)
  assert.deepEqual(parseBrackets(' f( x ) ', 9), ['f', '(', 'x', ')'])
  for (const bad of ['', 'abc', '(((((((((((']) assert.equal(typeof parseBrackets(bad, 9), 'string', bad)
})

test('typed trees', () => {
  assert.deepEqual(parseTree(' 50, 30 70\n− 40; a - - ', 9), ['50', '30', '70', '-', '40', 'A'])
  assert.deepEqual(parseTree('a', 9), ['A'])
  // Too many, the same name twice, no root, a child of an empty place, more than 5 levels, and names that do not fit.
  for (const bad of ['', '- -', 'A B C D', 'A B A', '- A', 'A - - B', 'A B - C - D - E - F', '100', 'A? B', 'AAA']) assert.equal(typeof parseTree(bad, bad.length > 9 ? 9 : 3), 'string', bad)
})

test('typed polynomials', () => {
  assert.deepEqual(parsePolynomial('4x - 2 + 5x^3', 6), [[5, 3], [4, 1], [-2, 0]])
  assert.deepEqual(parsePolynomial('-x² + X + 3x^2', 6), [[2, 2], [1, 1]])
  assert.deepEqual(parsePolynomial('7', 6), [[7, 0]])
  for (const bad of ['', 'x +', '+', 'x - x', '5y', '5x^10', '100x', '60x + 60x', '3x^', 'x^3 + x^2 + x + 1', '5 x^2 x']) assert.equal(typeof parsePolynomial(bad, 3), 'string', bad)
})

test('every example can be used, and comes back as it was typed', async () => {
  for (const slug of ready) {
    const { text, input, start }: Topic = (await import(`../src/topics/${slug}/algo.ts`)).default
    if (!text) continue
    assert.deepEqual(text.read(text.show(start), input.phoneMax), start, slug)
    for (const sample of text.samples) {
      const value = text.read(sample, input.max)
      assert.notEqual(typeof value, 'string', `${slug}: ${sample} ${value}`)
      assert.deepEqual(text.read(text.show(value), input.max), value, slug)
    }
    assert.ok(text.samples.filter(s => typeof text.read(s, input.phoneMax) !== 'string').length > 1, `${slug} has too few examples for phones`)
  }
})

test('theme colours', () => {
  assert.deepEqual(toRgb(' #1b45d1'), [27, 69, 209])
  assert.deepEqual(toRgb('#fff'), [255, 255, 255])
})

test('pseudocode colours', async () => {
  const kinds = (lines: string[], at: number) => colour(lines)[at].filter(t => t[1]).map(t => t.join(':')).join(' ')
  const lines = ['insert(key)', '  search for key', '  for each edge to v', '    if height(left) > 1, return', '  // a note', '  best = infinity', '  keep best']
  assert.equal(kinds(lines, 0), 'insert:f key:v')
  assert.equal(kinds(lines, 1), 'key:v', '“for” in a sentence is not a loop')
  assert.equal(kinds(lines, 2), 'for:k each:k v:v')
  assert.equal(kinds(lines, 3), 'if:k height:f left:v 1:n return:k')
  assert.equal(kinds(lines, 4), '  // a note:c')
  assert.equal(kinds(lines, 6), 'best:v')
  assert.equal(kinds(['  if c is a value, push(a c b)'], 0), 'if:k c:v push:f a:v c:v b:v', '“a” in a sentence is not a variable')
  for (const slug of ready) {
    const topic: Topic = (await import(`../src/topics/${slug}/algo.ts`)).default
    const inputs = topic.ops ? topic.ops.actions.map(a => ({ ops: [[a.op, 1, 1]] })) : topic.text ? topic.text.samples.map(s => topic.text!.read(s, topic.input.max)) : [topic.start]
    const all: string[][] = inputs.map(i => pseudoOf(topic, i))
    for (const pseudo of all) assert.deepEqual(colour(pseudo).map(line => line.map(t => t[0]).join('')), pseudo, `${slug}: colouring must not change the text`)
  }
})

test('Compare keeps only what both pictures have room for', async () => {
  const [bubble, bst]: Topic[] = await Promise.all(['bubble-sort', 'binary-search-tree'].map(async s => (await import(`../src/topics/${s}/algo.ts`)).default))
  assert.deepEqual(shorten(bubble, [3, 1, 2], 2), [3, 1])
  const input = { ops: [['insert', 1], ['insert', 2], ['insert', 3], ['insert', 1], ['delete', 1], ['insert', 4], ['search', 3]] }
  // 3 does not fit. 1 is there already, and deleting it makes room for 4.
  assert.deepEqual(shorten(bst, input, 2).ops, [['insert', 1], ['insert', 2], ['insert', 1], ['delete', 1], ['insert', 4], ['search', 3]])
  assert.equal(shorten(bst, input, 3), input, 'an input that fits must stay the same object')
  // Each pair of a group must know the same operations for filling it.
  for (const { slugs, start } of groups) {
    const all: Topic[] = await Promise.all(slugs.map(async s => (await import(`../src/topics/${s}/algo.ts`)).default))
    assert.equal(new Set(all.map(t => t.input.kind + t.ops?.actions.find(a => a.adds)?.op)).size, 1)
    for (const t of all) if (start) assert.ok(t.run(start).length > 1)
  }
})

test('every topic marked ready exists, with its text and code', () => {
  for (const slug of [...ready, ...groups.flatMap(g => g.slugs)]) {
    assert.ok(topics.some(t => t.slug === slug), slug)
    for (const file of ['algo.ts', 'about.ts', 'readable.py', 'readable.cpp']) assert.ok(existsSync(new URL(`../src/topics/${slug}/${file}`, import.meta.url)), `${slug}/${file}`)
  }
})

test('every colour in the pictures is strong enough for a projector', () => {
  const css = readFileSync(new URL('../src/app/globals.css', import.meta.url), 'utf8')
  const light = (hex: string) => toRgb(hex).reduce((sum, c, i) => sum + [0.2126, 0.7152, 0.0722][i] * (c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4), 0)
  const contrast = (a: string, b: string) => (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05)
  for (const theme of ['light', 'dark']) {
    const block = css.slice(css.indexOf(`[data-theme='${theme}'] {`)).split('}')[0]
    const c = Object.fromEntries([...block.matchAll(/--([\w-]+): (#\w+)/g)].map(m => [m[1], m[2]]))
    for (const tone of ['idle', 'dim', 'look', 'move', 'focus', 'done', 'soft', 'line']) {
      const seen = contrast(c[`edge-${tone}`] ?? c[tone], c.sheet)
      assert.ok(seen >= 3, `${theme}: the edge of ${tone} has a contrast of only ${seen.toFixed(2)}`)
      if (tone !== 'line') assert.ok(contrast(c[tone], c[`on-${tone}`]) >= 4.5, `${theme}: a number on ${tone} has a contrast of only ${contrast(c[tone], c[`on-${tone}`]).toFixed(2)}`)
    }
  }
})

test('signs are read as words, and the best English voice is chosen', () => {
  assert.equal(spoken('The balance is −1, not +2. 7 − 3 is fine.'), 'The balance is minus 1, not plus 2. 7 minus 3 is fine.')
  const v = (name: string, lang: string, localService = true) => ({ name, lang, localService })
  assert.equal(bestVoice([v('Hans', 'de-DE')]), undefined)
  assert.equal(bestVoice([v('Google', 'en-US', false), v('Zira', 'en-US'), v('Heera', 'en-IN')])!.name, 'Heera')
  assert.equal(bestVoice([v('Google', 'en-US', false), v('Zira', 'en-US')])!.name, 'Zira')
  const mixed = [v('Heera', 'en-IN'), v('Google', 'hi-IN', false)]
  assert.deepEqual([bestVoice(mixed)!.name, bestVoice(mixed, true)!.name], ['Heera', 'Google'])
  assert.equal(bestVoice([v('Zira', 'en-US'), v('Aria Natural', 'en-US', false)])!.name, 'Aria Natural')
})
