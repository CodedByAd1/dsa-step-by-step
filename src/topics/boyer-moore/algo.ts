import type { Topic } from '../../engine/types.ts'
import type { Board } from '../../engine/boards.ts'
import { plural } from '../../engine/record.ts'
import { drawMatch, type Find, findSize, findStart, findText, foundAll, matcher, matchLegend, type MatchState } from '../../engine/strings.ts'

/** How far the word may move when word[j] differs and all letters after it match. For j = -1 the whole word matched. */
export function goodMove(word: string, j: number) {
  const m = word.length
  for (let move = 1; ; move++) {
    let fits = true
    for (let k = j + 1; k < m; k++) if (k - move >= 0 && word[k - move] !== word[k]) fits = false
    if (fits && (j < 0 || j - move < 0 || word[j - move] !== word[j])) return move
  }
}

function run(input: Find) {
  const { text, word } = input
  const m = word.length
  const letters = [...new Set(word)].sort()
  const good = Array.from({ length: m }, (_, j) => goodMove(word, j))
  const whole = goodMove(word, -1)
  let [seen, from, letterAt, moveAt] = [false, m, -1, -1]
  const t = matcher(input, ['Comparisons', 'To prepare'], () => {
    const last: Board = { id: 'last', title: 'last place in word', cols: letters, cells: [letters.map((c, i) => (seen ? { text: String(word.lastIndexOf(c)), tone: i === letterAt ? 'look' as const : undefined } : { text: '', open: true }))] }
    const move: Board = { id: 'move', title: 'move by, if it differs here', cols: [...word], cells: [good.map((g, j) => (j >= from ? { text: String(g), tone: j === moveAt ? 'look' as const : undefined } : { text: '', open: true }))] }
    return [[[last], [move]], [[last, move]]]
  })
  t.step(0, `This method compares from the right end of the word. Then one wrong letter can let us jump far ahead.`)
  seen = true
  t.counts['To prepare'] += m
  t.step(1, `First table: the last place of each letter in ${word}. A letter that is not in the word has no place at all.`)
  for (let j = m - 1; j >= 0; j--) {
    from = j
    moveAt = j
    t.counts['To prepare']++
    const end = word.slice(j + 1)
    t.step(2, end ? `Second table: if ${word[j]} differs, ${end} did match. ${good[j] < m ? `Move by ${good[j]}, so that the same letters stand there again, but not behind ${word[j]}.` : `It cannot fit again inside the word, so move by all ${m}.`}` : `Second table: if the last letter differs, nothing has matched yet. This table then allows only ${good[j]}.`)
  }
  moveAt = -1
  let s = 0
  while (s + m <= text.length) {
    t.clear()
    t.shift = t.passed = s
    letterAt = moveAt = -1
    let j = m - 1
    while (j >= 0) {
      t.at = j
      t.counts.Comparisons++
      t.bad = text[s + j] !== word[j]
      if (t.bad) break
      t.step(5, `Both have ${word[j]} here. Go one letter to the left.`)
      t.good.add(j--)
    }
    if (j < 0) {
      t.at = null
      t.found.push(s)
      t.step(6, `All letters are the same, so ${word} begins at place ${s}. Then move by ${whole}.`)
      s += whole
      continue
    }
    const c = text[s + j]
    const place = word.lastIndexOf(c)
    const byLetter = j - place
    letterAt = letters.indexOf(c)
    moveAt = j
    const by = Math.max(byLetter, good[j])
    t.step(7, `${c} is not ${word[j]}. ${place < 0 ? `${c} is not in the word, so jump past it: ${byLetter}.` : place < j ? `The last ${c} in the word is at ${place}, so move by ${j} − ${place} = ${byLetter}.` : `The last ${c} is further right, so the first table does not help.`} The second table says ${good[j]}. Take the larger, ${by}.`)
    s += by
  }
  t.clear()
  letterAt = moveAt = -1
  t.shift = text.length - m
  t.passed = text.length
  t.step(3, `The word would stick out now. ${foundAll(word, t.found)} The text has ${plural(text.length, 'letter')}, and we needed ${plural(t.counts.Comparisons, 'comparison')}.`)
  return t.frames
}

const topic: Topic<Find, MatchState> = {
  slug: 'boyer-moore',
  title: 'Boyer-Moore',
  input: findSize,
  text: findText,
  start: findStart,
  legend: matchLegend,
  pseudo: [
    'boyerMoore(text, word)',
    '  last = last place of each letter in word',
    '  move = table for the letters that matched',
    '  while the word fits at place s',
    '    j = length(word) - 1',
    '    while text[s + j] = word[j], j = j - 1',
    '    if j < 0, found, s = s + move[j]',
    '    else s = s + max(j - last[c], move[j])',
  ],
  tall: true,
  run,
  draw: drawMatch,
}
export default topic
