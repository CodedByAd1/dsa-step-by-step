import type { Topic } from '../../engine/types.ts'
import type { Board } from '../../engine/boards.ts'
import { drawMatch, type Find, findSize, findStart, findText, foundAll, matcher, type MatchState } from '../../engine/strings.ts'

/** Real programs divide by a huge number. This small one lets false alarms happen. */
export const PRIME = 31
const value = (c: string) => c.charCodeAt(0) - 64
export const hash = (s: string) => [...s].reduce((h, c) => (h * 26 + value(c)) % PRIME, 0)

function run(input: Find) {
  const { text, word } = input
  const m = word.length
  const want = hash(word)
  let have: number | null = null
  const t = matcher(input, ['Comparisons', 'Numbers made'], () => {
    const same = have === want
    const board: Board = { id: 'hash', rows: ['number of the word', 'number of the text above it'], cells: [[{ text: String(want), tone: same ? 'done' : undefined }], [have === null ? { text: '', open: true } : { text: String(have), tone: same ? 'done' : 'look' }]] }
    return [[[board]]]
  })
  t.counts['Numbers made']++
  t.step(1, `Turn the word into a number. With A = 1, B = 2 and so on, take the number so far × 26, add the next letter, and keep the rest after dividing by ${PRIME}. ${word} gives ${want}.`)
  const lead = Array.from({ length: m - 1 }).reduce((p: number) => (p * 26) % PRIME, 1)
  let [scans, alarms] = [0, 0]
  for (let s = 0; s + m <= text.length; s++) {
    t.shift = t.passed = s
    t.clear()
    have = s ? ((((have! - value(text[s - 1]) * lead) % PRIME) + PRIME) * 26 + value(text[s + m - 1])) % PRIME : hash(text.slice(0, m))
    t.counts['Numbers made']++
    const how = s ? `Slide on: take ${text[s - 1]} out of the number and put ${text[s + m - 1]} in.` : `Do the same with the first ${m} letters of the text.`
    if (have !== want) {
      t.step(s ? 6 : 2, `${how} ${text.slice(s, s + m)} gives ${have}, not ${want}. So it cannot be the word, and no letter has to be compared.`)
      continue
    }
    t.step(4, `${how} ${text.slice(s, s + m)} gives ${have}, the same as the word. Now compare the letters, to be sure.`)
    scans++
    let j = 0
    while (j < m) {
      t.at = j
      t.counts.Comparisons++
      t.bad = text[s + j] !== word[j]
      if (t.bad) break
      t.good.add(j++)
    }
    if (j < m) {
      alarms++
      t.step(5, `${text[s + j]} is not ${word[j]}. A false alarm: two different texts can have the same number.`)
    } else {
      t.at = null
      t.found.push(s)
      t.step(5, `All ${m} letters are the same. ${word} begins at place ${s}.`)
    }
  }
  t.clear()
  t.passed = text.length
  t.step(3, `Every place was tried. ${foundAll(word, t.found)} Letters were compared at ${scans} of ${text.length - m + 1} places${alarms ? `, ${alarms} of them for nothing` : ''}.`)
  return t.frames
}

const topic: Topic<Find, MatchState> = {
  slug: 'rabin-karp',
  title: 'Rabin-Karp',
  input: findSize,
  text: findText,
  start: findStart,
  legend: [['look', 'Number of this part'], ['done', 'Same number, or found'], ['focus', 'The same so far'], ['red', 'Different']],
  pseudo: [
    'rabinKarp(text, word)',
    '  want = hash(word)',
    '  have = hash(first letters of the text)',
    '  for each place s',
    '    if have = want',
    '      compare the letters, found if equal',
    '    have: text[s] out, next letter in',
  ],
  run,
  draw: drawMatch,
}
export default topic
