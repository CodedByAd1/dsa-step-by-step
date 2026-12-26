import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Search from both ends at once, and swap pairs of numbers that are both on the wrong side.',
  picture: 'Two people tidy a bookshelf, one from each end. The left one looks for a tall book, the right one for a short book. When both have found one, they exchange them. When they meet, short books are on the left and tall ones on the right.',
  how: [
    'Take the middle number of the part as the pivot.',
    'Move i right past every number less than the pivot. Move j left past every number more than the pivot.',
    'Both have stopped at a number on the wrong side, so swap them and carry on.',
    'When i and j meet, split there. Sort the left side and the right side in the same way.',
  ],
  cost: [
    { name: 'Best time', value: 'O(n log n)', why: 'Each split is even.' },
    { name: 'Average time', value: 'O(n log n)', why: 'It makes about a third as many swaps as the Lomuto version.' },
    { name: 'Worst time', value: 'O(n²)', why: 'The pivot is the smallest or largest number every time. With a middle pivot this is rare.' },
    { name: 'Extra space, average', value: 'O(log n)', why: 'Only the stack of calls. It grows to O(n) in the worst case.' },
  ],
  use: ['You want the faster of the two classic partitions.', 'The list has many equal numbers, or is already sorted. Both are handled well.'],
  avoid: ['Equal items must keep their order.', 'You need the pivot in its final place after each split. Only the Lomuto version promises that.'],
  optimized: 'Chooses the median of three numbers as the pivot, switches to insertion sort for short parts, and recurses only into the shorter side.',
}
