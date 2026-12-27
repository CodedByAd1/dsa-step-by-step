import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Check a matrix product with a random column, instead of multiplying again.',
  picture: 'A shop gives you a long bill. You do not add up everything again. You pick some lines at random, and check whether they fit together. Every check without a mistake makes you more certain.',
  how: [
    'Take a column r of random zeros and ones.',
    'Multiply B by r, and then A by the result. That is A × (B × r). At no point are two whole matrices multiplied.',
    'Multiply C by r.',
    'If the two results differ, C is certainly not A × B.',
    'If they are the same, C is probably right. A wrong C passes such a round at most half of the time.',
    'Repeat with new random columns, until you are certain enough.',
  ],
  cost: [
    { name: 'Time', value: 'O(k n²)', why: 'k rounds, and each multiplies three matrices by one column.' },
    { name: 'Multiplying again', value: 'O(n³)', why: 'With the usual method. For n = 1000, one round needs about 300 times less.' },
    { name: 'Chance of a wrong “right”', value: 'at most 1/2^k', why: 'A mistake in C can only stay hidden for half of all columns or fewer.' },
  ],
  use: ['Checking the result of another computer, or of a fast but complicated program.', 'Testing your own code for Strassen\'s matrix multiplication.'],
  avoid: ['Small matrices. Multiply them again.', 'You want to know where the mistake is. This check only says that there is one.'],
  optimized: 'There is no separate version. Already O(n²) steps are needed only to read the three matrices.',
}
