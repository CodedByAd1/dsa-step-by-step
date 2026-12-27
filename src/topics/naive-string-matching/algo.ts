import type { Topic } from '../../engine/types.ts'
import { drawMatch, type Find, findSize, findStart, findText, foundAll, matcher, matchLegend, type MatchState } from '../../engine/strings.ts'

function run(input: Find) {
  const { text, word } = input
  const t = matcher(input, ['Comparisons'])
  t.step(0, `Where in the text is ${word}? Lay the word under the text and compare the letters one by one.`)
  for (let s = 0; s + word.length <= text.length; s++) {
    t.shift = t.passed = s
    t.clear()
    let j = 0
    while (j < word.length) {
      t.at = j
      t.counts.Comparisons++
      t.bad = text[s + j] !== word[j]
      if (t.bad) break
      t.step(4, `Both have ${word[j]} here, so look at the next letter.`)
      t.good.add(j++)
    }
    if (j < word.length) t.step(4, `The text has ${text[s + j]}, but the word needs ${word[j]}. ${s + word.length < text.length ? 'Move the word one place to the right and begin again.' : 'The word cannot move any further.'}`)
    else {
      t.at = null
      t.found.push(s)
      t.step(5, `All ${word.length} letters are the same. ${word} begins at place ${s}.`)
    }
  }
  t.clear()
  t.passed = text.length
  t.step(1, `Every place was tried. ${foundAll(word, t.found)} It took ${t.counts.Comparisons} comparisons.`)
  return t.frames
}

const topic: Topic<Find, MatchState> = {
  slug: 'naive-string-matching',
  title: 'Naive search',
  input: findSize,
  text: findText,
  start: findStart,
  legend: matchLegend,
  pseudo: [
    'naiveSearch(text, word)',
    '  for s = 0 to length(text) - length(word)',
    '    j = 0',
    '    // compare from left to right',
    '    while text[s + j] = word[j], j = j + 1',
    '    if j = length(word), found at s',
  ],
  run,
  draw: drawMatch,
}
export default topic
