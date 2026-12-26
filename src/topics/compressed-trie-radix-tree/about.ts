import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A trie without its boring parts. When a node has only one way on, it is joined with the next one, so a node can hold several letters.',
  picture: 'A train that does not stop at stations where nobody can change. It stops only where the line splits, or where someone gets out.',
  how: [
    'Each node holds a piece of text, its label. Every node except the root is the end of a word or has at least two ways on.',
    'To insert a word, follow the labels while they fit. If nothing begins with the next letter, one new node takes the whole rest of the word.',
    'If the word leaves in the middle of a label, split that node in two at the first letter that differs.',
    'To delete a word, remove its mark. If a node is left with only one way on and no word ends there, join the two labels.',
  ],
  cost: [
    { name: 'Insert, search, delete', value: 'O(L)', why: 'L is the number of letters in the word. They are compared piece by piece.' },
    { name: 'Nodes', value: 'up to 2n', why: 'n is the number of words. A plain trie may need one node for every letter.' },
    { name: 'Space', value: 'O(total letters)', why: 'The letters are still there, but with far fewer links.' },
  ],
  use: ['Long words with long parts in common, such as web addresses or file paths.', 'Routers use it to find the longest matching address.'],
  avoid: ['The words are short and share few letters. A plain trie is simpler and almost as small.', 'You only look up whole words. A hash table is simpler.'],
  optimized: 'This tree is itself the optimized form of the trie. It takes the same number of letters to compare, but far fewer nodes.',
}
