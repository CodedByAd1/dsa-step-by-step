import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Find all prime numbers up to a limit, by crossing out the multiples of each prime.',
  picture: 'Pour sand through a set of sieves. The first holds back all multiples of 2, the next all multiples of 3, then 5, and so on. What falls through all of them is prime.',
  how: [
    'Write down all numbers from 2 to n.',
    'Take the first number that is not crossed out. It is a prime.',
    'Cross out its multiples, starting at its square. The smaller multiples have a smaller factor, so they are gone already.',
    'Stop when the square of the next number is larger than n. All that is left is prime.',
  ],
  cost: [
    { name: 'Time', value: 'O(n log log n)', why: 'For n = one million, only about 2.1 crossings for each number. In practice this is as good as O(n).' },
    { name: 'Space', value: 'O(n)', why: 'One mark for each number.' },
    { name: 'Testing each number alone', value: 'O(n√n)', why: 'Each number is tried with every divisor up to its root.' },
  ],
  use: ['When you need all primes up to some limit, even many millions.', 'Finding the smallest factor of many numbers at once.'],
  avoid: ['You want to know about one large number only. Then a prime test, such as Miller-Rabin, is far better.', 'The limit is so high that the marks do not fit into memory.'],
  optimized: 'Leaves out the even numbers. This halves the memory and saves more than half of the crossings.',
}
