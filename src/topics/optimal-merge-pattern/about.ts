import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Merge many sorted files into one and move as little as possible. Always merge the two smallest.',
  picture: 'You have piles of sorted exam papers and want one pile. Each time you merge two piles, every sheet in them goes through your hands. If you start with the big piles, you touch all those sheets again and again. So start with the small ones.',
  how: [
    'Find the two smallest files.',
    'Merge them. This moves every record of both.',
    'Put the merged file back with the others, as one new file.',
    'Repeat until one file is left. The tree shows how often each file was moved: once for each level above it.',
  ],
  cost: [
    { name: 'Time', value: 'O(n log n)', why: 'With a heap, finding the two smallest of n files takes O(log n), and this happens n − 1 times.' },
    { name: 'Space', value: 'O(n)', why: 'The heap holds one size for each file.' },
  ],
  use: ['Merging the sorted parts of a file that does not fit into memory.', 'Huffman coding, which builds the same tree for letters.'],
  avoid: ['You can merge many files at the same time. Then merge more than two in each step.'],
  optimized: 'There is no separate version. The heap already makes it fast.',
}
