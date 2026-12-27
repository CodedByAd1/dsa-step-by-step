import type { Tone, Topic } from '../../engine/types.ts'
import { plural, recorder } from '../../engine/record.ts'
import { type Band, drawBand } from '../../engine/strings.ts'
import { type Letters, lettersText } from '../../engine/tape.ts'

function run({ text }: Letters) {
  const s = `#${[...text].join('#')}#`
  const p: (number | null)[] = Array(s.length).fill(null)
  let [mid, right, at, twin, best] = [0, 0, -1, -1, -1]
  const { step, counts, frames } = recorder(['Comparisons'], (): Band => ({
    name: 'how far it reads the same to both sides',
    cells: [...s].map((c, i): { text: string; tone: Tone } => ({ text: c === '#' ? '·' : c, tone: best >= 0 ? (Math.abs(i - best) <= p[best]! ? 'done' : 'dim') : i === at ? 'look' : i === twin ? 'move' : Math.abs(i - mid) <= right - mid && right > mid ? 'focus' : c === '#' ? 'dim' : 'idle' })),
    values: p.map((v, i) => ({ text: v === null ? '' : String(v), tone: i === best ? 'done' : i === at ? 'look' : i === twin ? 'move' : 'dim' })),
  }))
  step(1, `A palindrome reads the same in both directions, such as ANA. Put a dot between all letters, so that every palindrome has one middle.`)
  for (let i = 0; i < s.length; i++) {
    at = i
    twin = -1
    let n = 0
    let known = false
    const what = s[i] === '#' ? 'the dot' : s[i]
    if (i < right) {
      twin = 2 * mid - i
      n = Math.min(p[twin]!, right - i)
      known = p[twin]! !== right - i
      p[i] = n
      step(5, `Place ${i} is inside the blue palindrome. Its twin on the other side is place ${twin} with ${p[twin]}. ${p[twin]! > right - i ? `Only ${n} of it is inside` : `So start with ${n}`}${known ? ', and it cannot be more.' : ', without comparing.'}`)
    }
    if (known) continue
    const before = n
    while (i - n - 1 >= 0 && i + n + 1 < s.length && s[i - n - 1] === s[i + n + 1]) {
      n++
      // A dot always meets a dot, so only letters count.
      if (s[i + n] !== '#') counts.Comparisons++
    }
    const wall = i - n - 1 < 0 || i + n + 1 >= s.length
    if (!wall) counts.Comparisons++
    p[i] = n
    const wins = i + n > right
    if (wins) [mid, right] = [i, i + n]
    twin = -1
    const whole = s.slice(i - n, i + n + 1).replaceAll('#', '')
    step(6, `${n > before ? `Go outwards from ${what} at place ${i} while both sides are the same: ${plural(n, 'step')}.` : `Around ${what} at place ${i}, ${wall ? 'the text ends' : 'the two sides differ'}, so ${n === 0 ? 'write 0' : `it stays ${n}`}.`}${whole.length > 1 ? ` That is ${whole}.` : ''}${wins && n ? ' It reaches furthest to the right, so it becomes the blue one.' : ''}`)
  }
  at = twin = -1
  best = p.indexOf(Math.max(...p as number[]))
  const long = s.slice(best - p[best]!, best + p[best]! + 1).replaceAll('#', '')
  step(8, `The largest number is ${p[best]}, at place ${best}. So the longest palindrome is ${long}, with ${long.length} ${long.length > 1 ? 'letters' : 'letter'}.`)
  return frames
}

const topic: Topic<Letters, Band> = {
  slug: 'manachers-algorithm',
  title: "Manacher's algorithm",
  input: { kind: 'text', min: 2, max: 14, phoneMax: 9 },
  text: { ...lettersText, samples: [['BANANAS'], ['ABACABA'], ['NOON'], ['AAAAAA'], ['RACECAR'], ['MISSISSIPPI'], ['RAIPUR']] },
  start: { text: 'BANANAS' },
  legend: [['look', 'Current middle'], ['focus', 'Reaches furthest right'], ['move', 'Its twin'], ['done', 'Longest']],
  pseudo: [
    'longestPalindrome(text)',
    '  s = text with a dot around every letter',
    '  mid = right = 0 // reaches furthest right',
    '  for i = 0 to length(s) - 1',
    '    if i < right',
    '      p[i] = min(p[twin], right - i)',
    '    go outwards while both sides are the same',
    '    if i + p[i] > right, keep this one',
    '  return the palindrome with the largest p',
  ],
  tall: true,
  run,
  draw: drawBand,
}
export default topic
