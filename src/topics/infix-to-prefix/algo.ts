import type { Topic } from '../../engine/types.ts'
import { drawDesk, type Desk } from '../../engine/cells.ts'
import { convert, convertCode } from '../../engine/convert.ts'
import { parseInfix, spaced } from '../../engine/parse.ts'

const topic: Topic<string[], Desk> = {
  slug: 'infix-to-prefix',
  title: 'Infix to prefix',
  input: { kind: 'text', min: 1, max: 17, phoneMax: 13 },
  text: {
    fields: ['Infix expression'],
    samples: [['(A + B) * C - D'], ['A + B * (C - D)'], ['A * B + C * D'], ['A ^ B ^ C'], ['A - B - C'], ['(A + B) * (C - D) / E']],
    read: ([text], max) => parseInfix(text, max),
    show: tokens => [spaced(tokens)],
  },
  start: ['(', 'A', '+', 'B', ')', '*', 'C', '-', 'D'],
  tall: true,
  legend: [['look', 'Being compared'], ['move', 'Just moved'], ['done', 'Answer']],
  pseudo: ['toPrefix(infix)', "  reverse infix, and swap each '(' with ')'", '  for each symbol c in infix', ...convertCode('='), '  reverse output, and return it'],
  run: tokens => convert(tokens, true),
  draw: drawDesk,
}
export default topic
