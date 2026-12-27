import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Sums of well-chosen parts of a list. The binary form of a place says which parts to add.',
  picture: 'To pay 7 rupees, you take a 4, a 2 and a 1. In the same way, the sum of the first 7 numbers is put together from a part of 4 numbers, a part of 2 and a part of 1.',
  how: [
    'Node t[i] stands above place i. It covers the numbers up to there, as many as the last 1 of i stands for in binary: 6 is 110, so t[6] covers 2 numbers.',
    'For the sum up to place i, add t[i]. Then take away the last 1 of i, and go on until i is 0.',
    'For the sum of a range, subtract: everything up to its end, minus everything before its beginning.',
    'If a number changes, add the difference to t[i]. Then add the last 1 to i, and go on to the end of the list.',
  ],
  cost: [
    { name: 'Building', value: 'O(n)', why: 'Each node passes its sum on once.' },
    { name: 'A question or a change', value: 'O(log n)', why: 'A number has at most log n binary digits, and each step deals with one of them.' },
    { name: 'Space', value: 'O(n)', why: 'As many nodes as numbers. A segment tree needs twice as many.' },
  ],
  use: ['Sums of ranges while single numbers change.', 'Counting, for example how many pairs in a list are in the wrong order.'],
  avoid: ['The smallest or largest number of a range. That cannot be subtracted, so use a segment tree.', 'Numbers that never change. Prefix sums need only one subtraction.'],
  optimized: 'There is no separate version. The program is already as short and as fast as it gets, and it is named after Peter Fenwick, who described it in 1994.',
}
