import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Visit every town once and come home by the shortest trip, without trying every order.',
  picture: 'A postman has visited B, C and D, and now stands at D. For the rest of the trip, the order of B and C no longer matters. Only the shortest way to get here does. So for each group of visited towns and each last town, one number is enough.',
  how: [
    'Each column stands for a set of visited towns, and each row for the town where the way ends.',
    'With only one town in the set, the way is the road straight from the start.',
    'For a larger set, try each town that could come just before the last one. Take its cell from the smaller set and add the road. Keep the smallest sum.',
    'When all towns are visited, add the road home and take the smallest total.',
    'Follow the kept towns back to read the order.',
  ],
  cost: [
    { name: 'Time', value: 'O(n² × 2ⁿ)', why: 'For each set of towns and each last town, up to n towns are tried.' },
    { name: 'Space', value: 'O(n × 2ⁿ)', why: 'One cell for each set and last town.' },
    { name: 'Trying every order', value: 'O(n!)', why: 'For 20 towns, that is over 100,000 million million trips. Held-Karp needs about 45 million steps.' },
  ],
  use: ['Up to about 20 towns, when you need the exact answer.', 'Delivery routes, or the path of a drill over a circuit board.'],
  avoid: ['Many towns. The memory runs out first. Use branch and bound, or a method that gives a good but not perfect trip.'],
  optimized: 'The C++ version already stores each set as the bits of one number, which is the usual fast way. No method is known that is quick for many towns.',
}
