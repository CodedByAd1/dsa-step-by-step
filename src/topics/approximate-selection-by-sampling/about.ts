import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Read a few random numbers, sort them, and take the one that is equally far up.',
  picture: 'To learn what an average student in a college spends on lunch, you do not ask everybody. You ask a few at random. The answer is not exact, but it is close.',
  how: [
    'Choose about 2√n numbers at random. This is the sample.',
    'Sort the sample.',
    'If the wanted rank is 40% of the way up the list, take the number that is 40% of the way up the sample.',
    'The result is close to the true answer, but usually not exact.',
  ],
  cost: [
    { name: 'Time', value: 'O(√n log n)', why: 'Only the sample is read and sorted. The rest of the list is never touched.' },
    { name: 'Usual error', value: 'about n^(3/4) places', why: 'Around the middle of a million numbers that is some 10 000 places. A sample 4 times as large halves it.' },
    { name: 'Extra space', value: 'O(√n)', why: 'The sample is stored.' },
  ],
  use: ['The data is huge and a close answer is good enough.', 'You need a good pivot for sorting or for exact selection.'],
  avoid: ['You need the exact number.', 'The sample cannot be random, for example because only the first part can be read.'],
  optimized: 'There is none. The sorting is tiny already. To get an exact answer from the same idea, take two numbers from the sample, one a little below the rank and one a little above, and look only at the numbers between them. This is the Floyd-Rivest method.',
}
