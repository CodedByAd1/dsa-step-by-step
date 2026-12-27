import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Quickselect with a pivot that is sure to be good: the median of the medians of small groups.',
  picture: 'You want an average student without measuring everybody against everybody. Each bench of five sends its middle one, and from these you take the middle one again.',
  how: [
    'Cut the list into groups of five and sort each group.',
    'Take the middle number of each group, its median.',
    'Find the median of these medians in the same way, and use it as the pivot.',
    'Split the list around it, and go on only in the part that contains place k.',
  ],
  cost: [
    { name: 'Best time', value: 'O(n)', why: 'All groups have to be sorted once.' },
    { name: 'Average time', value: 'O(n)', why: 'Each round leaves only a part of the list.' },
    { name: 'Worst time', value: 'O(n)', why: 'About 3 in 10 numbers are sure to be on each side, so a round leaves at most about 7 in 10.' },
    { name: 'Extra space', value: 'O(log n)', why: 'The calls that look for a pivot wait for each other.' },
  ],
  use: ['You need a promise that it is never slow, for example in a system that must react in time.'],
  avoid: ['You only care about the usual speed. Randomized select does much less work for each number.'],
  optimized: 'There is none. Sorting the groups is what makes the promise possible, and it has its price. In practice programs start with a random pivot and use this method only when the pivots turn out badly.',
}
