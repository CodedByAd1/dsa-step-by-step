import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Find many words in a text at the same time, while reading the text only once.',
  picture: 'A teacher checks an essay for twenty forbidden words. Instead of reading it twenty times, the teacher keeps all the words in mind at once. After “SH” both SHE and SHIP are still possible, and when the E comes, SHE and also HE are found.',
  how: [
    'Put all words into one trie. Words that begin alike share their nodes.',
    'Give each node a fallback link to the longest shorter ending that is also in the trie. From SHE it leads to HE.',
    'Read the text letter by letter and walk down the trie.',
    'If no letter fits, follow the fallback link and try again. The text never goes back.',
    'At each node, report every word that ends there, also the shorter ones behind the fallback links.',
  ],
  cost: [
    { name: 'Time', value: 'O(n + m + z)', why: 'n letters of text, m letters in all words together, and z finds to report.' },
    { name: 'Space', value: 'O(m)', why: 'At most one node for each letter of the words.' },
  ],
  use: ['Virus scanners and spam filters, with thousands of patterns.', 'Finding many short pieces in a long DNA text.'],
  avoid: ['There is only one word. Then this is the same as Knuth-Morris-Pratt, with more memory.'],
  optimized: 'There is no separate version. Very fast programs store the next node for every letter, as in the finite automaton, so no fallback has to be followed while reading.',
}
