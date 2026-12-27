import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Cut the list into blocks and keep a sum for each. Long ranges are then added block by block.',
  picture: 'You count the pages of some books on a shelf. If each shelf board has a label with its total, you read the labels for the full boards and count single books only at both ends.',
  how: [
    'Cut the n numbers into blocks with about √n numbers each. So there are about √n blocks as well.',
    'Note the sum of each block.',
    'For a range, read single numbers until a whole block begins.',
    'Then take whole blocks, and at the end single numbers again.',
    'If a number changes, correct it and the sum of its block.',
  ],
  cost: [
    { name: 'Preparing', value: 'O(n)', why: 'Each number is added to one block.' },
    { name: 'A question', value: 'O(√n)', why: 'At most √n blocks, and fewer than √n single numbers at each end.' },
    { name: 'A change', value: 'O(1)', why: 'The number and one sum.' },
    { name: 'Space', value: 'O(√n)', why: 'One sum for each block.' },
  ],
  use: ['When you want something simple that is much faster than adding up everything.', 'Difficult questions about ranges for which no tree is known. Blocks often still work.'],
  avoid: ['A very long list with many questions. A Fenwick tree or a segment tree takes O(log n).'],
  optimized: 'There is no separate version. A block size of √n is the best balance: larger blocks make the ends longer, and smaller ones make more blocks.',
}
