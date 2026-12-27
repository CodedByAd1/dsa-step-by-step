import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Write down the sum up to every place once. Then the sum of any range is one subtraction.',
  picture: 'Milestones on a road show the distance from the start. To know how far two of them are apart, you do not walk the road. You subtract the smaller number from the larger one.',
  how: [
    'Go through the list once. For each place, note the sum of all numbers up to it.',
    'Put a 0 in front, for “nothing so far”.',
    'For the sum from one place to another, take the sum up to the last place.',
    'Subtract the sum of everything before the first place.',
  ],
  cost: [
    { name: 'Preparing', value: 'O(n)', why: 'One addition for each number.' },
    { name: 'A question', value: 'O(1)', why: 'Two numbers are read, no matter how long the range is.' },
    { name: 'A change', value: 'O(n)', why: 'All sums after the changed place are wrong and must be written again.' },
    { name: 'Space', value: 'O(n)', why: 'One sum for each number.' },
  ],
  use: ['Many questions about numbers that never change, such as the sales of past days.', 'Tables too: with sums in two directions, any rectangle needs only four numbers.'],
  avoid: ['The numbers change often. A Fenwick tree handles both questions and changes quickly.', 'You need the smallest number. A minimum cannot be subtracted, so use a sparse table.'],
  optimized: 'There is no separate version. A question cannot take fewer than a few steps, and the list must be read once.',
}
