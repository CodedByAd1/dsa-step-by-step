import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import type { Topic } from '../src/engine/types.ts'
import { forEnglishVoice, forHindiVoice, type Hinglish, translator } from '../src/lib/hinglish.ts'

const translated = readdirSync('src/topics').filter(slug => existsSync(`src/topics/${slug}/hinglish.ts`))

for (const slug of translated) test(`${slug} says every step in Hinglish`, async () => {
  const topic: Topic = (await import(`../src/topics/${slug}/algo.ts`)).default
  const { about } = await import(`../src/topics/${slug}/about.ts`)
  const { hinglish }: { hinglish: Hinglish } = await import(`../src/topics/${slug}/hinglish.ts`)
  assert.equal(hinglish.legend.length, topic.legend.length)
  assert.deepEqual(hinglish.about.cost.map(c => [c.name, c.value]), about.cost.map((c: { name: string; value: string }) => [c.name, c.value]))
  assert.equal(hinglish.about.how.length, about.how.length)

  // Every sentence must match a rule and keep its numbers. Every rule must be needed.
  const used = new Set<string>()
  const rules = Object.keys(hinglish.say)
  const watched = Object.fromEntries(rules.map((from, i) => [from, `<${i}>${hinglish.say[from]}`]))
  const put = translator({ ...hinglish, say: watched })
  const numbers = (text: string) => [...new Set(text.match(/[−+]?\d+/g))].sort().join(' ')
  const check = (ops: unknown[]) => {
    for (const { note } of topic.run({ ...topic.start, ops })) {
      const marked = put(note)
      for (const sentence of marked.split(/(?<=[.?]) (?=<|[A-Z\d])/)) {
        const rule = /^<(.*?)>/.exec(sentence)
        assert.ok(rule, `not translated: ${note}`)
        used.add(rules[Number(rule[1])])
      }
      assert.equal(numbers(marked.replace(/<.*?>/g, '')), numbers(note), note)
    }
  }
  let seed = 7
  const random = (n: number) => (seed = (seed * 48271) % 2147483647) % n
  const kinds = topic.ops!.actions.map(a => a.op)
  for (let round = 0; round < 300; round++) {
    const ops: unknown[] = []
    check(ops)
    for (let i = random(14); i >= 0; i--) ops.push(['insert', 1 + random(round % 3 ? 30 : 99)])
    for (let i = 0; i < 3; i++) {
      check(ops)
      ops.push([kinds[random(kinds.length)], 1 + random(30)])
    }
  }
  for (const key of [5, 6]) check([['insert', 5], ['delete', key]])
  check([['search', 5]])
  assert.deepEqual(rules.filter(rule => !used.has(rule)), [], 'rules that never match')

  // A word in Latin letters reaches a Hindi voice only if it is an English term.
  const terms = new Set(readFileSync(`src/topics/${slug}/about.ts`, 'utf8').concat(Object.keys(hinglish.say).join(' '), ' total sorted child').toLowerCase().match(/[a-z]+/g))
  for (const line of [...Object.values(hinglish.say), ...Object.values(hinglish.words)]) {
    for (const word of forHindiVoice(line.replace(/\{\w+\}/g, '')).match(/[A-Za-z]+/g) ?? []) assert.ok(terms.has(word.toLowerCase()), `no Hindi letters for "${word}"`)
  }
})

test('a Hindi voice gets Hindi letters, an English voice gets spellings it can read, and an unknown sentence stays in English', () => {
  assert.equal(forHindiVoice('45, 50 se chhota hai, isliye left jaate hain.'), '45, 50 से छोटा है, इसलिए left जाते हैं.')
  assert.equal(forEnglishVoice('Ab 62 neeche, left rotate karte hain.'), 'ahb 62 neechay, left rotate kerthay hain.')
  assert.equal(translator({ say: { 'Go {side}.': '{side} jaate hain.' }, words: {} })('Go left. Then stop.'), 'left jaate hain. Then stop.')
})
