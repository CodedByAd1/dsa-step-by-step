import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Prepare the answers for all stretches of 1, 2, 4, 8 … numbers. Two of them cover any range.',
  picture: 'You have boards that are 1, 2, 4 and 8 metres long, and want to cover a hole of 6 metres. Two boards of 4 metres do it. They overlap in the middle, and that does not matter.',
  how: [
    'The first row of the table is the list itself.',
    'Each next row is for stretches that are twice as long. Every cell is the smaller one of two cells above it.',
    'For a range, take the longest stretch that fits into it.',
    'Put one at the beginning of the range and one at its end. The smaller one of the two answers is the result.',
  ],
  cost: [
    { name: 'Preparing', value: 'O(n log n)', why: 'There are log n rows with up to n cells.' },
    { name: 'A question', value: 'O(1)', why: 'Always two cells, no matter how long the range is.' },
    { name: 'A change', value: 'O(n)', why: 'One number is part of very many stretches.' },
    { name: 'Space', value: 'O(n log n)', why: 'The whole table is kept.' },
  ],
  use: ['Very many questions about the smallest or largest number, in a list that does not change.', 'Finding common ancestors in a tree, or common beginnings in a suffix array.'],
  avoid: ['The numbers change. Use a segment tree.', 'Sums. The overlap would be counted twice, so use prefix sums.'],
  optimized: 'There is no separate version. A question is already as fast as possible, if the size of the stretch is read from the binary length of the range.',
}
