import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Find the neighbours in a list with the largest sum. Cut the list in halves, and also look at the runs that cross the cut.',
  picture: 'You keep a diary of money won and lost each day, and ask for your best streak. It lies in the first half of the year, in the second half, or it crosses the middle, from June into July. Check all three and keep the best.',
  how: [
    'A part with one number has only one run: the number itself.',
    'Otherwise cut the part in the middle, and find the best run of each half in the same way.',
    'A run that crosses the cut consists of two pieces. Go from the cut to the left and keep the best sum. Do the same to the right. Add both.',
    'The best of these three is the answer for the part.',
  ],
  cost: [
    { name: 'Time', value: 'O(n log n)', why: 'There are log n levels, and on each one the crossing runs take n additions together.' },
    { name: 'Space', value: 'O(log n)', why: 'For the calls that wait.' },
    { name: 'Trying all runs', value: 'O(n²)', why: 'There are about n²/2 runs. This is what the halving saves you from.' },
  ],
  use: ['Learning divide and conquer: the interesting work is in the crossing part.', 'When the list is split over several computers.'],
  avoid: ['You only need the answer. Kadane’s method is shorter and faster.'],
  optimized: 'Returns four sums for each part instead of one: the whole part, the best run from its start, the best run to its end, and the best run. Then joining takes a fixed number of steps, and the time drops to O(n).',
}
