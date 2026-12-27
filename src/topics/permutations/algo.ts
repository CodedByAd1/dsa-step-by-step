import type { Topic } from '../../engine/types.ts'
import { plural } from '../../engine/record.ts'
import { drawSearch, type Search, searcher } from '../../engine/search.ts'

function run({ text }: { text: string }) {
  const all = [...text]
  const n = all.length
  const way: string[] = []
  const found: string[] = []
  let done = false
  const s = searcher(['Written down', 'Taken back'], () => [
    { id: 'row', title: 'the row', cells: [all.map((_, i) => (way[i] ? { text: way[i], tone: done ? 'done' : i === way.length - 1 ? 'look' : 'focus' } : { text: '', open: true }))] },
    // Rows of four, filled up with open places.
    { id: 'found', title: 'found so far', cells: Array.from({ length: n > 3 ? 6 : n > 2 ? 2 : 1 }, (_, r) => Array.from({ length: n > 3 ? 4 : Math.min(3, n) }, (_, c) => {
      const p = found[r * (n > 3 ? 4 : Math.min(3, n)) + c]
      return p ? { text: p, tone: 'done' as const } : { text: '', open: true }
    })) },
  ])
  const { step, counts, add, light, nodes } = s
  const go = (id: number) => {
    if (way.length === n) {
      nodes[id].tone = 'done'
      done = true
      found.push(way.join(''))
      counts['Written down']++
      step(1, `All places are filled: ${way.join('')}. Write it down. It is number ${found.length}.`)
      done = false
      return
    }
    for (const c of all) {
      if (way.includes(c)) continue
      way.push(c)
      const node = add(c, id, 'look')
      light(node.id)
      const left = all.filter(x => !way.includes(x))
      step(4, `Put ${c} in place ${way.length}. ${left.length ? `Still free: ${left.join(', ')}.` : 'No letter is left.'}`)
      node.tone = 'focus'
      go(node.id)
      if (node.tone === 'focus') node.tone = 'dim'
      way.pop()
      counts['Taken back']++
      light(id)
      const more = all.slice(all.indexOf(c) + 1).find(x => !way.includes(x))
      step(6, `Take ${c} out of place ${way.length + 1} again. ${more ? `Next, try ${more} there.` : way.length ? 'All letters were tried there, so go back one more place.' : 'All letters were tried in the first place.'}`)
    }
  }
  const root = add('', -1, 'focus')
  step(0, `Write down all orders of ${all.join(', ')}. ${n > 1 ? `There are ${all.map((_, i) => n - i).join(' × ')} = ${all.reduce((p, _, i) => p * (i + 1), 1)} of them, because each letter used leaves one less for the next place.` : 'One letter has only one order.'}`)
  go(root.id)
  light(-1)
  step(7, `Finished. All ${plural(found.length, 'order')} were found, and each one is a way from the top of the tree to the bottom.`.replace('All 1 order were', 'The only order was'))
  return s.end()
}

const topic: Topic<{ text: string }, Search> = {
  slug: 'permutations',
  title: 'Permutations',
  input: { kind: 'text', min: 1, max: 4, phoneMax: 4 },
  text: {
    fields: ['Letters, all different'],
    samples: [['ABC'], ['CAT'], ['AB'], ['ABCD'], ['STOP']],
    read([text], max) {
      const word = text.replace(/[\s,]+/g, '').toUpperCase()
      if (!/^[A-Z]+$/.test(word)) return 'Use letters from A to Z, such as ABC.'
      if (new Set(word).size < word.length) return 'Use each letter only once.'
      return word.length > max ? `Use up to ${max} letters. You have ${word.length}, which makes too many orders to show.` : { text: word }
    },
    show: ({ text }) => [text],
  },
  start: { text: 'ABC' },
  legend: [['look', 'New letter'], ['focus', 'In the row'], ['done', 'Complete order'], ['dim', 'Finished']],
  pseudo: [
    'permute(row)',
    '  if the row is full, write it down',
    '  for each letter c',
    '    if c is not in the row',
    '      put c in the next place',
    '      permute(row)',
    '      take c out again',
    '  return',
  ],
  tall: true,
  run,
  draw: drawSearch,
}
export default topic
