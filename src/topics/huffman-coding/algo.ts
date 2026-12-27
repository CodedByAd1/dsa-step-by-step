import type { Topic } from '../../engine/types.ts'
import { drawJoins, joinAll, type Join, type JoinState } from '../../engine/joins.ts'
import { type Letters, lettersText } from '../../engine/tape.ts'
import { names } from '../../engine/network.ts'
import { plural, recorder } from '../../engine/record.ts'

function run({ text }: Letters) {
  const letters = [...new Set(text)].sort()
  const often = Object.fromEntries(letters.map(c => [c, [...text].filter(x => x === c).length]))
  const t = joinAll(letters.map(name => ({ name, weight: often[name] })))
  const codes: Record<string, string> = {}
  const walk = (j: Join, code: string): unknown => (j.kids ? [walk(j.kids[0], `${code}0`), walk(j.kids[1], `${code}1`)] : (codes[j.name!] = code || '0'))
  walk(t.joins.at(-1) ?? t.first[0], '')
  let made = 0
  let [lit, fresh, over]: [string[], string, boolean] = [[], '', false]
  const chars = Math.max(...letters.map(c => codes[c].length)) + 2
  const { step, counts, frames } = recorder(['Bits written'], (): JoinState => t.look(made, j => (j.id === fresh ? 'move' : lit.includes(j.id) ? 'look' : over && !j.kids ? 'done' : 'idle'), [
    over
      ? { name: 'code of each letter', items: letters.map(c => ({ id: `w${c}`, text: `${c} ${codes[c]}`, tone: 'done' })), room: letters.length, chars }
      : { name: 'still to join, rarest first', items: t.waiting(made).map(j => ({ id: `w${j.id}`, text: j.name ? `${j.name} ${j.weight}` : String(j.weight), tone: lit.includes(j.id) ? 'look' : j.id === fresh ? 'move' : 'idle' })), room: letters.length, chars },
  ], true))
  step(1, `Count the letters of ${text}. ${names(letters.map(c => `${c} ${often[c]}`))}. The plan: letters that come often get a short code, rare ones a longer one.`)
  for (const j of t.joins) {
    const [a, b] = j.kids!
    const say = (k: Join) => (k.name ? `${k.name} (${k.weight})` : `a tree (${k.weight})`)
    lit = [a.id, b.id]
    fresh = ''
    step(3, `The two that come least often are ${say(a)} and ${say(b)}.`)
    made++
    lit = []
    fresh = j.id
    step(4, `Join them under a new node with ${a.weight} + ${b.weight} = ${j.weight}. The link to the left means 0, the link to the right means 1.`)
  }
  fresh = ''
  over = true
  const top = letters.reduce((p, c) => (often[c] > often[p] ? c : p))
  const last = letters.reduce((p, c) => (codes[c].length > codes[p].length ? c : p))
  step(5, t.joins.length ? `The tree is ready. Walk down from the top to a letter and note every 0 and 1. ${top} gets ${codes[top]}, and ${last} gets ${codes[last]}.` : `There is only one letter, so one bit for each is enough. ${top} gets the code 0.`)
  counts['Bits written'] = [...text].reduce((sum, c) => sum + codes[c].length, 0)
  step(6, `Write ${text} with these codes: ${counts['Bits written']} bits. With 8 bits for each of its ${plural(text.length, 'letter')} it would be ${text.length * 8}. No code is the start of another, so it can be read back.`)
  return frames
}

const topic: Topic<Letters, JoinState> = {
  slug: 'huffman-coding',
  title: 'Huffman coding',
  input: { kind: 'text', min: 2, max: 24, phoneMax: 14, pairMax: 14 },
  text: {
    ...lettersText,
    strict: true,
    read(texts, max) {
      const s = lettersText.read(texts, max)
      const most = max > 14 ? 12 : 8
      return typeof s === 'string' || new Set(s.text).size <= most ? s : `Use up to ${most} different letters. You have ${new Set(s.text).size}.`
    },
  },
  start: { text: 'ABRACADABRA' },
  legend: [['look', 'The two rarest'], ['move', 'New node'], ['done', 'Has its code']],
  pseudo: [
    'huffman(text)',
    '  count how often each letter comes',
    '  while more than one tree is left',
    '    a, b = the two with the lowest counts',
    '    join them under a node with a + b',
    '  left link = 0, right link = 1',
    '  write the code of every letter',
  ],
  tall: true,
  run,
  draw: drawJoins,
}
export default topic
