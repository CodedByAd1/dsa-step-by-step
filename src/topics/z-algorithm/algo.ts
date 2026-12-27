import type { Tone, Topic } from '../../engine/types.ts'
import { plural, recorder } from '../../engine/record.ts'
import { type Band, drawBand, type Find, findSize, findStart, findText, foundAll } from '../../engine/strings.ts'

function run({ text, word }: Find) {
  const s = `${word}#${text}`
  const m = word.length
  const z: (number | null)[] = Array(s.length).fill(null)
  let [left, right, at, twin, over] = [0, 0, -1, -1, false]
  const found: number[] = []
  const { step, counts, frames } = recorder(['Comparisons'], (): Band => ({
    name: 'letters from here that are the same as at the start',
    cells: [...s].map((c, i): { text: string; tone: Tone } => ({ text: c, tone: found.some(f => i > f + m && i <= f + 2 * m) && (over || i < at || i >= at + (z[at] ?? 0)) ? 'done' : i === at ? 'look' : i === twin ? 'move' : i >= left && i < right ? 'focus' : c === '#' ? 'line' : 'idle' })),
    values: z.map((v, i) => ({ text: v === null ? '' : String(v), tone: v === m && i > m ? 'done' : i === at ? 'look' : i === twin ? 'move' : 'dim' })),
  }))
  step(1, `Write the word, a # and the text in one line. If ${plural(m, 'letter')} from some place on are the same as the beginning, the word is there.`)
  for (let i = 1; i < s.length; i++) {
    at = i
    twin = -1
    let n = 0
    let said = ''
    if (i < right) {
      twin = i - left
      n = Math.min(z[twin]!, right - i)
      z[i] = n
      step(5, `Place ${i} is inside the blue part, which is a copy of the beginning. Its twin is place ${twin} with ${z[twin]}. So start with ${n}, without comparing.`)
      said = right - i > n ? 'The next letter is known to differ, so ' : 'Now compare on. '
    }
    if (i >= right || i + n >= right) {
      const before = n
      while (i + n < s.length && s[n] === s[i + n]) {
        n++
        counts.Comparisons++
      }
      if (i + n < s.length) counts.Comparisons++
      const more = n - before
      z[i] = n
      if (i + n > right && n) [left, right] = [i, i + n]
      twin = -1
      if (n === m && i > m) found.push(i - m - 1)
      step(n === m && i > m ? 8 : 6, n === m && i > m ? `${said}${plural(n, 'letter')} from place ${i} are the same as the beginning. That is the whole word, at place ${i - m - 1} of the text.` : said ? `${said}${more ? `${plural(more, 'more letter')} ${more > 1 ? 'are' : 'is'} the same, so it is ${n}.` : `The next one differs, so it stays ${n}.`}` : n ? `From place ${i}, ${plural(n, 'letter')} ${n > 1 ? 'are' : 'is'} the same as the beginning. This part becomes the blue one.` : `${s[i] === '#' ? '# is in no word' : `${s[i]} is not ${s[0]}`}, so write 0.`)
    }
  }
  at = twin = -1
  left = right = 0
  over = true
  step(8, `A place with ${m} is the start of the word. ${foundAll(word, found)} It took ${counts.Comparisons} comparisons for ${s.length} letters.`)
  return frames
}

const topic: Topic<Find, Band> = {
  slug: 'z-algorithm',
  title: 'Z algorithm',
  input: findSize,
  text: findText,
  start: findStart,
  legend: [['look', 'Current place'], ['focus', 'Copy of the beginning'], ['move', 'Its twin'], ['done', 'Found']],
  pseudo: [
    'zSearch(text, word)',
    '  s = word + # + text',
    '  left = right = 0 // the copy found last',
    '  for i = 1 to length(s) - 1',
    '    if i < right',
    '      z[i] = min(z[i - left], right - i)',
    '    compare on while the letters are the same',
    '    if i + z[i] > right, keep this copy',
    '    if z[i] = length(word), found',
  ],
  tall: true,
  run,
  draw: drawBand,
}
export default topic
