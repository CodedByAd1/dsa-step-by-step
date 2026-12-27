import type { Topic } from '../../engine/types.ts'
import type { Board } from '../../engine/boards.ts'
import { plural } from '../../engine/record.ts'
import { drawMatch, type Find, findSize, findStart, findText, foundAll, matcher, matchLegend, type MatchState } from '../../engine/strings.ts'

function run(input: Find) {
  const { text, word } = input
  const m = word.length
  const keep: number[] = []
  let lit = -1
  const t = matcher(input, ['Comparisons', 'To prepare'], () => {
    const board: Board = { id: 'keep', title: 'letters that can be kept', cols: [...word], cells: [[...word].map((_, i) => (i < keep.length ? { text: String(keep[i]), tone: i === lit ? 'look' as const : undefined } : { text: '', open: true }))] }
    return [[[board]]]
  })
  const matched = (k: number) => {
    t.clear()
    for (let j = 0; j < k; j++) t.good.add(j)
  }

  // The word is first searched inside itself, so it stands in both rows.
  t.text = word
  t.shift = m
  t.step(1, `First look at the word alone. For each letter, find how many letters at the end so far are also the beginning of ${word}.`)
  keep.push(0)
  lit = 0
  t.step(1, `For the first letter this is 0, because there is nothing before it.`)
  let k = 0
  for (let i = 1; i < m; i++) {
    for (;;) {
      matched(k)
      t.shift = i - k
      t.at = k
      t.bad = word[k] !== word[i]
      t.counts['To prepare']++
      if (!t.bad || !k) break
      lit = k - 1
      t.step(1, `${word[i]} is not ${word[k]}. Fall back: after ${plural(k, 'letter')}, ${keep[k - 1]} can be kept.`)
      k = keep[k - 1]
    }
    if (!t.bad) k++
    keep.push(k)
    lit = i
    t.step(1, t.bad ? `${word[i]} is not the first letter, ${word[0]}, so nothing can be kept here: 0.` : `${word.slice(0, i + 1)} ends with ${word.slice(0, k)}, and the word also begins with ${word.slice(0, k)}. So ${plural(k, 'letter')} can be kept.`)
  }

  t.text = text
  t.shift = 0
  t.clear()
  lit = -1
  t.step(2, 'The table is ready. Now lay the word under the text and compare.')
  k = 0
  let i = 0
  while (i - k + m <= text.length) {
    matched(k)
    t.shift = i - k
    t.passed = t.shift
    t.at = k
    t.bad = text[i] !== word[k]
    t.counts.Comparisons++
    lit = -1
    if (!t.bad) {
      t.step(4, `Both have ${word[k]} here, so go on.`)
      k++
      i++
      if (k < m) continue
      matched(m)
      t.found.push(i - m)
      lit = m - 1
      k = keep[m - 1]
      t.step(6, `Found ${word} at place ${i - m}. ${k ? `Its last ${plural(k, 'letter')} can already be the start of the next one, so keep ${k > 1 ? 'them' : 'it'}.` : 'Nothing can be kept, so begin behind it.'}`)
    } else if (k) {
      lit = k - 1
      t.step(5, `${text[i]} is not ${word[k]}. The table says ${keep[k - 1]} for the ${plural(k, 'letter')} before it. So move the word by ${k} − ${keep[k - 1]} = ${k - keep[k - 1]}, and stay at ${text[i]}.`)
      k = keep[k - 1]
    } else {
      t.step(3, `${text[i]} is not ${word[0]}, and nothing has matched yet. Go to the next letter of the text.`)
      i++
    }
  }
  t.clear()
  t.passed = text.length
  t.shift = text.length - m
  lit = -1
  t.step(3, `The word does not fit into the rest. ${foundAll(word, t.found)} We never went back in the text.`)
  return t.frames
}

const topic: Topic<Find, MatchState> = {
  slug: 'knuth-morris-pratt',
  title: 'Knuth-Morris-Pratt',
  input: findSize,
  text: findText,
  start: findStart,
  legend: matchLegend,
  pseudo: [
    'kmp(text, word)',
    '  keep = table of the word with itself',
    '  k = 0 // letters that match',
    '  for each letter c of the text',
    '    if c = word[k], k = k + 1',
    '    else k = keep[k - 1], compare c again',
    '    if k = length(word), found, fall back',
  ],
  tall: true,
  run,
  draw: drawMatch,
}
export default topic
