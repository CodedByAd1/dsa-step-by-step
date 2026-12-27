import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Not every input is equally likely. Multiply each cost by its chance, and add everything up.',
  picture: 'You keep your most used spice at the front of the shelf. The rare ones at the back take longer to find, but you hardly ever need them. So on average you are quick.',
  how: [
    'List all things that can happen, such as “the item is in place 3”.',
    'Give each one a chance between 0 and 1. All chances together make 1. This is a probability distribution.',
    'Write down the cost of each one, such as the number of looks.',
    'Multiply chance and cost for each one, and add up the results. The sum is the expected cost.',
    'If you repeat the experiment many times, the average comes close to the expected cost.',
  ],
  cost: [
    { name: 'All places equally likely', value: '(n + 1)/2', why: 'The average of 1, 2, 3, … n.' },
    { name: 'Halving chances: 1/2, 1/4, 1/8, …', value: 'less than 2', why: 'The first places are wanted so often that the long way to the others hardly counts.' },
    { name: 'Finding it by calculation', value: 'O(n)', why: 'One multiplication and one addition for each place.' },
  ],
  use: ['Average case analysis, such as for quick sort or hash tables.', 'Randomized methods, whose cost depends on the random numbers.', 'Arranging data so that common requests are quick, as in Huffman codes or optimal search trees.'],
  avoid: ['The worst case matters, as in a brake system. A good average does not help there.', 'The chances are only guessed. Then the result is only a guess, too.'],
  optimized: 'There is no optimized version. The code calculates the expected cost, and checks it with random searches.',
}
