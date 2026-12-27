import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Compare from the right end of the word. One wrong letter there can let us skip many places.',
  picture: 'You look for “ELEPHANT” in a book. You check the eighth letter first. If it is a Z, no ELEPHANT can cover it, so you jump eight letters ahead without reading the seven before it.',
  how: [
    'Lay the word under the text and compare from right to left.',
    'If a letter of the text does not fit, look where this letter comes last in the word, and move the word so that both stand together. If it is not in the word, jump past it.',
    'A second table looks at the letters that did match. It says how far to go until they fit again.',
    'Take the larger of the two moves.',
  ],
  cost: [
    { name: 'Best time', value: 'O(n / m)', why: 'If the last letter is not in the word each time, only every m-th letter of the text is looked at.' },
    { name: 'Worst time', value: 'O(n × m)', why: 'If the word is found again and again, such as AAA in AAAAAA. A small addition by Galil makes it O(n).' },
    { name: 'Space', value: 'O(m + k)', why: 'One table for the letters of the word, and one for the k letters of the alphabet.' },
  ],
  use: ['The search in text editors and in the program grep.', 'Long words and large alphabets, where the jumps are longest.'],
  avoid: ['Very short words, or texts with only two or three different letters. The jumps are small.'],
  optimized: 'The simple program uses only the rule for the wrong letter. The optimized one adds the second table, as in the animation, and fills it in O(m).',
}
