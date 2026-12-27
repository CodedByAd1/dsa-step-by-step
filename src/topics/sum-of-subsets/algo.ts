import type { Tone, Topic } from '../../engine/types.ts'
import { parseNumbers } from '../../engine/parse.ts'
import { plural } from '../../engine/record.ts'
import { drawSearch, type Search, searcher } from '../../engine/search.ts'

export interface Goal { list: number[]; goal: number }

function run({ list, goal }: Goal) {
  const a = [...list].sort((x, y) => x - y)
  const n = a.length
  const total = a.reduce((p, q) => p + q, 0)
  let choice: (boolean | undefined)[] = []
  let sum = 0
  let state: Tone = 'done'
  const found: string[] = []
  const written = (c: typeof choice) => a.filter((_, i) => c[i]).join(' + ')
  const s = searcher(['Tree nodes', 'Found'], () => [
    { id: 'list', title: `sum ${sum} of ${goal}`, cells: [a.map((v, i) => ({ text: String(v), tone: choice[i] ? state : choice[i] === false ? 'dim' : 'idle' }))] },
  ])
  const { step, counts, add, light } = s
  const go = (i: number, id: number, taken: typeof choice, before: number) => {
    const left = a.slice(i).reduce((p, q) => p + q, 0)
    for (const take of [true, false]) {
      const v = a[i]
      choice = [...taken, take]
      sum = before + (take ? v : 0)
      const rest = left - v
      const node = add(String(sum), id, 'look')
      light(node.id)
      counts['Tree nodes']++
      state = 'focus'
      const say = take ? `Take ${v}: ${before} + ${v} = ${sum}.` : `Back at ${before}. Now leave ${v} out.`
      if (take && sum === goal) {
        node.tone = state = 'done'
        counts.Found++
        found.push(written(choice))
        step(1, `${say} That is the goal: ${written(choice)} = ${goal}.`)
      } else if (sum > goal) {
        node.tone = state = 'red'
        step(2, `${say} That is more than ${goal}, so go back. ${i + 1 < n ? 'The numbers after it are at least as large, so they will not fit either.' : ''}`.trim())
        // Leaving it out can only help if the sum so far can still grow to the goal, and every later number is too large as well.
        return
      } else if (sum + rest < goal) {
        node.tone = state = 'red'
        step(3, `${say} ${rest ? `Even with all the others, ${sum} + ${rest} = ${sum + rest} is less than ${goal}.` : `No number is left, and ${sum} is less than ${goal}.`} Go back.`)
      } else {
        step(take ? 4 : 5, `${say} ${goal - sum} more ${goal - sum === 1 ? 'is' : 'are'} needed, and the other numbers add up to ${rest}. Go on.`)
        node.tone = 'idle'
        go(i + 1, node.id, choice, sum)
      }
    }
  }
  const root = add('0')
  root.tone = 'look'
  counts['Tree nodes']++
  step(0, `Which of these ${plural(n, 'number')} add up to ${goal}? Sort them first. Each node of the tree is a sum. Going left takes the next number, and going right leaves it out.`)
  root.tone = 'idle'
  if (total < goal) {
    root.tone = 'red'
    step(3, `All numbers together are only ${total}, so ${goal} cannot be reached.`)
    return s.end()
  }
  go(0, root.id, [], 0)
  choice = []
  sum = 0
  light(-1)
  step(6, `Everything was tried or ruled out. ${found.length ? `${found.length === 1 ? 'There is one way' : `There are ${found.length} ways`} to reach ${goal}: ${found.slice(0, 4).join(', or ')}${found.length > 4 ? ' and more' : ''}.` : `No choice adds up to ${goal}.`} The full tree would have ${2 ** (n + 1) - 1} nodes, and we looked at ${counts['Tree nodes']}.`)
  return s.end()
}

const topic: Topic<Goal, Search> = {
  slug: 'sum-of-subsets',
  title: 'Sum of subsets',
  input: { kind: 'text', min: 1, max: 6, phoneMax: 5 },
  text: {
    fields: ['Numbers', 'Sum to reach'],
    samples: [['3 5 6 7', '15'], ['5 10 12 13', '30'], ['2 4 6 8 10', '14'], ['1 2 3 4 5', '10'], ['5 10 12 13 15 18', '30'], ['4 8 12', '10']],
    read([text, wanted], max) {
      const list = parseNumbers(text, 1, max)
      if (typeof list === 'string') return list
      return /^\s*\d{1,3}\s*$/.test(wanted) && Number(wanted) >= 1 ? { list, goal: Number(wanted) } : 'Choose a sum from 1 to 999.'
    },
    show: ({ list, goal }) => [list.join(' '), String(goal)],
  },
  start: { list: [3, 5, 6, 7], goal: 15 },
  legend: [['look', 'Current sum'], ['focus', 'Taken'], ['red', 'Cannot work'], ['done', 'Found']],
  pseudo: [
    'subsets(i, sum)',
    '  if sum = goal, found one',
    '  if sum > goal, go back',
    '  if sum + all the rest < goal, go back',
    '  subsets(i + 1, sum + a[i]) // take it',
    '  subsets(i + 1, sum) // leave it out',
    '  return',
  ],
  tall: true,
  run,
  draw: drawSearch,
}
export default topic
