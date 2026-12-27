import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Keep the k smallest numbers seen so far in a heap with the largest of them on top.',
  picture: 'A shelf has room for the k cheapest books. Each new book is compared only with the dearest book on the shelf. If it is cheaper, the two change places.',
  how: [
    'Put the first k numbers in a max heap, so the largest of them is on top.',
    'Compare each other number with the top.',
    'If it is smaller, it takes the place of the top and moves down to where it belongs.',
    'If not, leave it out.',
    'At the end the top is the kth smallest number.',
  ],
  cost: [
    { name: 'Best time', value: 'O(n)', why: 'After the first k numbers, none is small enough to go into the heap.' },
    { name: 'Worst time', value: 'O(n log k)', why: 'Each number may have to move down the heap, which has log k levels.' },
    { name: 'Extra space', value: 'O(k)', why: 'Only k numbers are kept. In place it needs O(1).' },
  ],
  use: ['k is small and the list is long.', 'The numbers come one after the other, and you cannot keep them all.'],
  avoid: ['k is close to half of n and all numbers are in memory. Quickselect is faster.'],
  optimized: 'It uses the heaps that Python and C++ already have. They are tested and fast. Python has only a heap with the smallest number on top, so the numbers get a minus sign.',
}
