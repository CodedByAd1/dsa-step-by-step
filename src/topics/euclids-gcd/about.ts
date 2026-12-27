import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Find the greatest number that divides two numbers. Replace the larger one by the rest of a division, until nothing is left.',
  picture: 'You want to cover a floor of 48 by 18 with square tiles, as large as possible and without cutting any. Put down the largest squares that fit. Cover the strip that is left in the same way. The last squares that fit exactly are the answer.',
  how: [
    'Divide the larger number by the smaller one and look at the rest.',
    'Whatever divides both numbers also divides this rest. So the pair can be replaced by the smaller number and the rest.',
    'Repeat. The numbers get smaller each time.',
    'When the rest is 0, the last number that is not 0 is the greatest common divisor.',
  ],
  cost: [
    { name: 'Time', value: 'O(log min(a, b))', why: 'After every two rounds, the larger number is less than half of what it was.' },
    { name: 'Slowest case', value: 'Fibonacci numbers', why: 'For neighbours such as 89 and 55, each square fits only once, so the numbers shrink slowly.' },
    { name: 'Space', value: 'O(1)', why: 'Only the two numbers are kept.' },
  ],
  use: ['Reducing a fraction: 18/48 becomes 3/8.', 'Encryption with RSA, where numbers have hundreds of digits.', 'Finding when two repeating events happen together.'],
  avoid: ['You need all the factors of a number. This method finds only the greatest common one.'],
  optimized: 'There is no separate version. This method is more than 2000 years old and is still the one to use. Python has it as math.gcd, and C++ as std::gcd.',
}
