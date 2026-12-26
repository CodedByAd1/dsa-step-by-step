import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Compare neighbours and swap them when they are in the wrong order, until no pair needs a swap.',
  picture: 'Children stand in a line. You walk along it and look at two neighbours at a time. If the left one is taller, they change places. After one walk the tallest child is at the end. Keep walking until nobody has to move.',
  how: [
    'Start at the left. Compare the first two numbers.',
    'If the left one is larger, swap them. Then move one place right and compare again.',
    'At the end of the pass, the largest number has reached its final place on the right.',
    'Repeat with the numbers before it. If a pass makes no swaps, the list is sorted, so stop.',
  ],
  cost: [
    { name: 'Best time', value: 'O(n)', why: 'A sorted list needs one pass with no swaps.' },
    { name: 'Average time', value: 'O(n²)', why: 'Each number moves only one place per swap, so most need many swaps.' },
    { name: 'Worst time', value: 'O(n²)', why: 'A reversed list needs every pair to be swapped.' },
    { name: 'Extra space', value: 'O(1)', why: 'It swaps inside the list.' },
  ],
  use: ['You are learning how sorting works.', 'The list is very short, or you only want to check that it is sorted.'],
  avoid: ['The list is long. Merge sort and quick sort are far faster.', 'Writing to memory is slow. Bubble sort swaps more than most methods.'],
  optimized: 'Remembers where the last swap happened. Everything after that place is already sorted, so the next pass can stop there.',
}
