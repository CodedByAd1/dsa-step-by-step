import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'One operation may be costly. But over many operations, each one is cheap.',
  picture: 'You pay a small deposit for each bottle that you buy. When you bring back a whole crate, nobody has to find extra money. Each bottle has already paid for its own way back.',
  how: [
    'A push puts one item on the stack and costs 1.',
    'Multipop(k) takes away up to k items, and costs 1 for each of them. So a single one can cost n.',
    'Pay 2 for each push. One coin pays for the push. The other one stays on the item.',
    'When an item is taken away, its own coin pays for this. So multipop needs no extra money.',
    'The savings never fall below 0. So the real cost of all operations is never more than what was paid.',
  ],
  cost: [
    { name: 'One push', value: 'O(1)', why: 'It puts down one item.' },
    { name: 'One multipop, worst case', value: 'O(n)', why: 'All items may leave at once.' },
    { name: 'n operations together', value: 'O(n)', why: 'An item can leave only once, and at most n items came in.' },
    { name: 'Each operation, amortized', value: 'O(1)', why: 'The total divided by n is at most 2.' },
  ],
  use: ['Methods with a loop that removes items from a stack, such as next greater element or Graham scan.', 'Showing that a loop inside a loop is not always O(n²).'],
  avoid: ['Every single operation must be quick, as in a machine that is controlled live. The amortized cost is only a promise for the total.'],
  optimized: 'There is no optimized version. The code counts the real cost of each operation.',
}
