import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Insertion sort that starts with numbers far apart and slowly brings the gap down to 1.',
  picture: 'You are tidying a long queue by height. First you compare people six places apart, so a short person at the back jumps far forward in one move. Then three places apart, then neighbours. By then, almost everyone is close to the right spot.',
  how: [
    'Choose a gap. Here it starts at half the length of the list.',
    'Numbers that are one gap apart form a group. Run insertion sort inside each group.',
    'Halve the gap and do it again.',
    'With a gap of 1 it is plain insertion sort, but the list is almost sorted, so little work is left.',
  ],
  cost: [
    { name: 'Best time', value: 'O(n log n)', why: 'A sorted list still needs one check of all numbers for each gap.' },
    { name: 'Average time', value: 'Varies', why: 'It depends on the gaps. In practice it is much faster than O(n²), but nobody has an exact formula.' },
    { name: 'Worst time', value: 'O(n²)', why: 'This holds for gaps that halve. Better gap lists bring it down to about O(n^1.33).' },
    { name: 'Extra space', value: 'O(1)', why: 'It moves numbers inside the list.' },
  ],
  use: ['Memory is very small and the code must be short, as in small devices.', 'The list has up to a few thousand numbers.'],
  avoid: ['Equal items must keep their order. Long jumps can carry one past another.', 'The list is very long. Quick sort is faster.'],
  optimized: 'Uses the gaps 1, 4, 10, 23, 57, 132, 301 and 701, which Marcin Ciura found by experiment. They need fewer comparisons than halving the gap.',
}
