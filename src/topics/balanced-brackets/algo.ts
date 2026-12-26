import type { Tone, Topic } from '../../engine/types.ts'
import { drawDesk, type Desk, type Item } from '../../engine/cells.ts'
import { parseBrackets, spaced } from '../../engine/parse.ts'
import { recorder } from '../../engine/record.ts'

const partner: Record<string, string> = { ')': '(', ']': '[', '}': '{' }

function run(tokens: string[]) {
  const row: Item[] = tokens.map((text, i) => ({ id: String(i), text }))
  const stack: Item[] = []
  const matched = new Set<string>()
  let marks: Record<string, Tone> = {}
  let words = ''
  const tinted = (items: Item[]) => items.map(i => ({ ...i, tone: marks[i.id] ?? (matched.has(i.id) ? 'done' : 'idle') }))
  const rec = recorder(['Pushes', 'Pops'], (): Desk => ({ row: tinted(row), away: stack.map(i => i.id), stack: tinted(stack), room: 0, words }))
  const say = (line: number, note: string, tones: typeof marks = {}) => {
    marks = tones
    rec.step(line, note)
  }
  const finish = (line: number, good: boolean, note: string, tones: typeof marks = {}) => {
    words = good ? 'balanced' : 'not balanced'
    say(line, note, tones)
    const room = Math.max(...rec.frames.map(f => f.state.stack.length))
    for (const f of rec.frames) f.state.room = room
    return rec.frames
  }

  say(0, 'Every bracket that opens must be closed by one of the same kind, and the last one opened must be closed first.')
  for (let i = 0; i < row.length; i++) {
    const item = row[i]
    const c = item.text
    words = ''
    if ('([{'.includes(c)) {
      stack.push(item)
      rec.counts.Pushes++
      say(2, `Read ${c}. It opens a bracket, so push it. It waits for its partner.`, { [item.id]: 'move' })
    } else if (partner[c]) {
      const top = stack.at(-1)
      if (!top) return finish(4, false, `Read ${c}. It closes a bracket, but the stack is empty, so nothing was opened. Not balanced.`, { [item.id]: 'move' })
      if (top.text !== partner[c]) return finish(5, false, `Read ${c}. The last bracket opened is ${top.text}, which is a different kind. Not balanced.`, { [item.id]: 'move', [top.id]: 'move' })
      say(3, `Read ${c}. It closes a bracket. The last one opened is on top of the stack: ${top.text}.`, { [item.id]: 'look', [top.id]: 'look' })
      stack.pop()
      rec.counts.Pops++
      matched.add(top.id).add(item.id)
      words = `${top.text} ${c}`
      say(5, `${top.text} and ${c} are partners. Pop ${top.text}, and this pair is finished.`)
    } else {
      // Symbols in a row that are not brackets take one step together.
      const from = i
      while (i + 1 < row.length && !'()[]{}'.includes(row[i + 1].text)) i++
      const run = row.slice(from, i + 1)
      say(1, `Skip ${run.map(s => s.text).join(' ')}. Only brackets matter here.`, Object.fromEntries(run.map(s => [s.id, 'look' as Tone])))
    }
  }
  if (!stack.length) return finish(6, true, 'Everything has been read, and the stack is empty. Every bracket found its partner, so this is balanced.')
  const left = stack.map(s => s.text).join(' ')
  return finish(6, false, `Everything has been read, but ${left} ${stack.length === 1 ? 'is' : 'are'} still on the stack and never closed. Not balanced.`, Object.fromEntries(stack.map(s => [s.id, 'move' as Tone])))
}

const topic: Topic<string[], Desk> = {
  slug: 'balanced-brackets',
  title: 'Balanced brackets',
  input: { kind: 'text', min: 1, max: 18, phoneMax: 12 },
  text: {
    fields: ['Text with brackets'],
    samples: [['{ [ a + b ] ( c ) }'], ['( [ ) ]'], ['( ( a )'], ['a [ i ] )'], ['{ ( ) [ { } ] }'], ['f(a[i], {b})']],
    read: ([text], max) => parseBrackets(text, max),
    show: tokens => [spaced(tokens)],
  },
  start: ['{', '[', 'a', '+', 'b', ']', '(', 'c', ')', '}'],
  tall: true,
  legend: [['look', 'Being checked'], ['move', 'New, or wrong'], ['done', 'Matched']],
  pseudo: [
    'isBalanced(text)',
    '  for each symbol c in text',
    '    if c opens a bracket, push(c)',
    '    else if c closes a bracket',
    '      if stack is empty, return false',
    '      if pop() is not the partner of c, return false',
    '  return stack is empty',
  ],
  run,
  draw: drawDesk,
}
export default topic
