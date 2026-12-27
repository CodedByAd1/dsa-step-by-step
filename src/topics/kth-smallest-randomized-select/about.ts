import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Use quickselect, but choose every pivot at random. Then no particular list is always slow.',
  picture: 'A teacher who always tests the last bench is easy to trick. A teacher who draws names from a box is not.',
  how: [
    'Choose a random position in the part that is left, and swap its number to the end.',
    'Split the part around this pivot.',
    'If the pivot lands on place k, it is the answer.',
    'If not, go on only in the part that contains place k.',
  ],
  cost: [
    { name: 'Best time', value: 'O(n)', why: 'The first pivot lands on place k.' },
    { name: 'Expected time', value: 'O(n)', why: 'A random pivot is good enough about half of the time, whatever the list looks like.' },
    { name: 'Worst time', value: 'O(n²)', why: 'Every pivot would have to be unlucky. For a long list that practically never happens.' },
    { name: 'Extra space', value: 'O(1)', why: 'This needs a loop. The version that calls itself uses O(log n) on average.' },
  ],
  use: ['You need the median or another rank in practice.', 'You cannot trust the order of the list.'],
  avoid: ['You need a promise for the worst case. Use the median of medians.'],
  optimized: 'It splits into three parts: smaller, equal and larger. Numbers equal to the pivot are done at once. So many equal numbers make it faster, while they make the plain version slow.',
}
