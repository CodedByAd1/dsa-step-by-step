import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Counting in binary sometimes changes many bits, but on average less than two.',
  picture: 'Look at the kilometre counter in an old car. The last wheel turns all the time. The next one turns only every 10 km. All wheels turn together only once in a long time.',
  how: [
    'To add 1, start at the last bit.',
    'As long as the bit is 1, make it 0 and go one place to the left.',
    'Make the first 0 that you meet a 1.',
    'Pay 2 for each step. One coin pays for the new 1. The other coin stays on it.',
    'When this 1 becomes 0 later, its own coin pays for that. So 2 is always enough.',
  ],
  cost: [
    { name: 'One step, worst case', value: 'O(log n)', why: 'All bits change, as from 0111 to 1000.' },
    { name: 'n steps together', value: 'O(n)', why: 'n + n/2 + n/4 + … changes, which is less than 2n.' },
    { name: 'Each step, amortized', value: 'O(1)', why: 'The total divided by n is less than 2.' },
  ],
  use: ['The classic first example of amortized analysis.', 'Binomial heaps: inserting into one works just like adding 1 to a binary number.'],
  avoid: ['Counting up and down in turn. From 0111 to 1000 and back, all bits change each time, so the average is O(log n).'],
  optimized: 'There is no optimized version. The code counts how many bits change.',
}
