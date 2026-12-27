import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Find a word in a text by trying every place, one after another.',
  picture: 'You write the word on a strip of paper and lay it on the first line of a page. Then you push the strip one letter to the right, again and again, and look each time whether all letters are the same.',
  how: [
    'Lay the word under the beginning of the text.',
    'Compare the letters from left to right.',
    'If all are the same, the word is found here.',
    'At the first difference, or after a find, move the word one place to the right and begin again.',
  ],
  cost: [
    { name: 'Worst time', value: 'O(n × m)', why: 'With a text like AAAAAA and a word like AAAB, nearly all m letters are compared at each of the n places.' },
    { name: 'Usual time', value: 'about O(n)', why: 'In normal text the first or second letter already differs at most places.' },
    { name: 'Space', value: 'O(1)', why: 'Nothing is prepared or stored.' },
  ],
  use: ['Short texts, or a single search.', 'As a simple program to check the clever ones against.'],
  avoid: ['Long texts with few different letters, such as DNA. Much is compared again and again.'],
  optimized: 'There is no separate version. The other pages in this group show how to avoid comparing the same letter twice. In real programs, use the built-in search of the language.',
}
