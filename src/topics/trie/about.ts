import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A tree of letters. Each way down from the root spells a word, and words that begin alike share the same nodes.',
  picture: 'The suggestions on your phone. You type c, then a, and with every letter the list of possible words gets shorter.',
  how: [
    'The root stands for nothing typed yet. Each link below a node adds one letter.',
    'To insert a word, follow its letters. Add a node for each letter that is missing, and mark the last node as the end of a word.',
    'A search follows the letters in the same way. The word is there only if the last node is marked. Without the mark, it is only the start of a longer word.',
    'To delete a word, remove its mark. Then go back up and remove nodes that no other word needs.',
  ],
  cost: [
    { name: 'Insert, search, delete', value: 'O(L)', why: 'L is the number of letters in the word. It does not matter how many words there are.' },
    { name: 'Words with a prefix', value: 'O(P + k)', why: 'P letters to walk down, and then the k nodes below.' },
    { name: 'Space', value: 'O(total letters)', why: 'At most one node for each letter of all words, and less when words begin alike.' },
  ],
  use: ['Suggestions while you type, and spelling checks.', 'You often ask which words start with some letters.'],
  avoid: ['Memory is tight. Each node needs a place for its links. A compressed trie needs fewer nodes.', 'You only look up whole words. A hash table is simpler.'],
  optimized: 'The number of steps is already the least possible, one for each letter. To save memory, see the compressed trie and the ternary search tree.',
}
