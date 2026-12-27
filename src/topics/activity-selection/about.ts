import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Fit as many activities as possible into one room. Always take the one that ends first.',
  picture: 'Many clubs want the same hall on one day. Say yes to the club that finishes first, because then the hall is free for the others as early as possible. Then again to the one that finishes first among those that can still come.',
  how: [
    'Sort the activities by the time they end.',
    'Take the first one, and remember when it ends.',
    'Go through the others in order. If one starts after the last chosen one has ended, take it.',
    'If it starts earlier, the two would overlap, so leave it out.',
  ],
  cost: [
    { name: 'Time', value: 'O(n log n)', why: 'For sorting. The walk after it needs one comparison for each activity.' },
    { name: 'Space', value: 'O(n)', why: 'For the sorted list and the chosen activities.' },
  ],
  use: ['Planning a lecture hall, a sports field or a machine.', 'Choosing broadcasts that can all be recorded on one device.'],
  avoid: ['Some activities are worth more than others. Then the number of them is not what counts, and dynamic programming is needed.', 'You have several rooms and must fit everything in. That is a different problem.'],
  optimized: 'There is no separate version. If the list is already sorted by end, the walk alone takes O(n).',
}
