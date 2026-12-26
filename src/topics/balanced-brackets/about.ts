import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Check that every bracket is closed by its own kind, and in the right order, with one stack.',
  picture: 'Russian dolls: the last doll you opened must be closed first. If you try to close a large doll while a small one inside is still open, something is wrong.',
  how: [
    'Read the text from left to right. Skip everything that is not a bracket.',
    'An opening bracket goes on the stack, to wait for its partner.',
    'A closing bracket must match the one on top of the stack, because that was opened last. If it does, pop it.',
    'The text is balanced if no closing bracket ever failed and the stack is empty at the end.',
  ],
  cost: [
    { name: 'Time', value: 'O(n)', why: 'Each symbol is read once, and pushed and popped at most once.' },
    { name: 'Space', value: 'O(n)', why: 'If every symbol is an opening bracket, they are all on the stack.' },
  ],
  use: ['Every code editor and compiler does this before anything else.', 'Any text with parts inside parts, such as the tags of a web page.'],
  avoid: ['There is only one kind of bracket. Then a counter is enough: add one for ( and take one away for ).', 'Brackets may appear inside quoted text. Those must be left out first.'],
  optimized: 'There is no separate version. Every symbol must be read at least once, and this method reads each of them exactly once.',
}
