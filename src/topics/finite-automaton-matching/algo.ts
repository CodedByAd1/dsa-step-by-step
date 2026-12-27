import type { Topic } from '../../engine/types.ts'
import type { Board } from '../../engine/boards.ts'
import { drawMatch, type Find, findSize, findStart, findText, foundAll, matcher, type MatchState } from '../../engine/strings.ts'

function run(input: Find) {
  const { text, word } = input
  const m = word.length
  const letters = [...new Set(word)].sort()
  /** The longest beginning of the word that `s` ends with. */
  const state = (s: string) => {
    let k = Math.min(m, s.length)
    while (!s.endsWith(word.slice(0, k))) k--
    return k
  }
  const next = Array.from({ length: m + 1 }, (_, k) => letters.map(c => state(word.slice(0, k) + c)))
  let [ready, now, lit] = [0, -1, -1]
  const t = matcher(input, ['Comparisons', 'To prepare'], () => {
    const row = (k: number) => next[k].map((v, c) => (k < ready ? { text: String(v), tone: k === now ? (c === lit ? 'look' as const : 'focus' as const) : undefined } : { text: '', open: true }))
    const all: Board = { id: 'next', title: 'next state', cols: letters, rows: next.map((_, k) => `state ${k}`), cells: next.map((_, k) => row(k)) }
    const at = Math.max(0, now)
    // Where there is little room, only the row in use is shown.
    const one: Board = { ...all, rows: [`state ${at}`], cells: [row(at)] }
    return [[[all]], [[one]]]
  })
  t.shown = 0
  t.step(1, `The state is the number of letters that match so far. A table will say, for every state and letter, which state comes next.`)
  for (let k = 0; k <= m; k++) {
    ready = k + 1
    now = k
    t.counts['To prepare'] += letters.length
    const back = letters.findIndex((c, i) => c !== word[k] && next[k][i] > 0)
    t.step(1, `${k ? `State ${k} means ${word.slice(0, k)} was read. ` : 'State 0 means nothing matches yet. '}${k < m ? `${word[k]} leads to state ${k + 1}.` : 'The whole word was found.'}${back >= 0 ? ` With ${letters[back]}, the end is still ${word.slice(0, next[k][back])}, so go to state ${next[k][back]}.` : ''}`)
  }
  now = 0
  t.step(2, 'The table is ready. Read the text once, and only look up the next state each time. Letters that are not in the word lead to state 0.')
  let k = 0
  for (let i = 0; i < text.length; i++) {
    const before = k
    const c = letters.indexOf(text[i])
    k = c < 0 ? 0 : next[k][c]
    t.counts.Comparisons++
    now = before
    lit = c
    t.clear()
    t.shift = i + 1 - k
    t.shown = k
    t.passed = i + 1 - k
    for (let j = 0; j < k; j++) t.good.add(j)
    if (k < m) t.at = k ? k - 1 : null
    if (k === m) t.found.push(i + 1 - m)
    const said = c < 0 ? `${text[i]} is not in the word, so go back to state 0.` : `State ${before} and letter ${text[i]}: the table says ${k}.`
    t.step(k === m ? 5 : 4, k === m ? `${said} That is the last state, so ${word} was found at place ${i + 1 - m}.` : `${said} ${k > before ? `Now ${word.slice(0, k)} matches.` : k ? `The text still ends with ${word.slice(0, k)}.` : c < 0 ? '' : 'Nothing matches any more.'}`.trim())
  }
  now = k
  lit = -1
  t.clear()
  t.shown = 0
  t.step(3, `The text is read. ${foundAll(word, t.found)} Each of the ${text.length} letters was looked up exactly once.`)
  return t.frames
}

const topic: Topic<Find, MatchState> = {
  slug: 'finite-automaton-matching',
  title: 'Finite automaton',
  input: findSize,
  text: findText,
  start: findStart,
  legend: [['look', 'Letter just read'], ['focus', 'Matches so far, state'], ['done', 'Found']],
  pseudo: [
    'automatonSearch(text, word)',
    '  next = table for every state and letter',
    '  state = 0',
    '  for each letter c of the text',
    '    state = next[state][c]',
    '    if state = length(word), found',
  ],
  tall: true,
  run,
  draw: drawMatch,
}
export default topic
