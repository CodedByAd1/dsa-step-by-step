import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Split the list around a pivot like quick sort, but go on only in the part that holds the answer.',
  picture: 'You want the 5th shortest of 40 students. One student steps forward, and the shorter ones go to the left. If 12 stand there, the 5th shortest is among them, and everybody else can sit down.',
  how: [
    'Take the last number as the pivot.',
    'Move smaller numbers to its left and larger ones to its right. The pivot is now in its final place.',
    'If this is place k, the pivot is the answer.',
    'If not, go on only in the part that contains place k.',
  ],
  cost: [
    { name: 'Best time', value: 'O(n)', why: 'The first pivot lands on place k.' },
    { name: 'Average time', value: 'O(n)', why: 'The part that is left shrinks quickly: n + n/2 + n/4 and so on is less than 2n.' },
    { name: 'Worst time', value: 'O(n²)', why: 'The pivot is always the smallest or largest number, as in a sorted list.' },
    { name: 'Extra space', value: 'O(1)', why: 'This needs a loop. The version that calls itself can use O(n) in the worst case.' },
  ],
  use: ['You need one number by its rank, such as the median.', 'You may change the order of the list.'],
  avoid: ['You need many ranks. Then sort once.', 'The list may be sorted already or come from an enemy. Choose the pivot at random.'],
  optimized: 'It uses a loop, takes the pivot from the middle so that a sorted list is no longer the worst case, and swaps with two pointers that move towards each other. That also copes well with many equal numbers.',
}
