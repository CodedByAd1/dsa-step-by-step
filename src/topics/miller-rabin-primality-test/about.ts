import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Random numbers act as witnesses. One of them is enough to prove that n is not prime.',
  picture: 'A judge asks strangers in the street whether an alibi is true. If it is true, everyone says so. If it is false, at least three of four people know that. After ten people without a “no”, it is almost certainly true.',
  how: [
    'If n is even, it is not prime (except 2).',
    'Divide n - 1 by 2 as often as possible. This gives n - 1 = 2^s · d with an odd d.',
    'Choose a random number a, and calculate a^d mod n. Then square the result up to s - 1 times.',
    'If n is prime, the row begins with 1, or n - 1 appears in it. This is a law for primes, and it has no exceptions.',
    'If neither happens, n is not prime. This answer is certain. Otherwise ask another random number.',
    'If all rounds are passed, n is prime with a very high chance.',
  ],
  cost: [
    { name: 'Time', value: 'O(k log n)', why: 'k rounds with about log n multiplications each. Trying all divisors takes √n steps.' },
    { name: 'Chance of a wrong “prime”', value: 'at most 1/4^k', why: 'For a number that is not prime, at least three quarters of all a prove it.' },
    { name: 'Chance of a wrong “not prime”', value: '0', why: 'A prime passes every round.' },
  ],
  use: ['Finding large primes for the keys that protect web pages and messages.', 'Testing a number with hundreds of digits.'],
  avoid: ['You need the divisors. The test says only that there are some.', 'Small numbers. Try all divisors, or use the Sieve of Eratosthenes.'],
  optimized: 'For all numbers below 2^64, twelve fixed witnesses are enough: the primes from 2 to 37. This was checked with computers. So no random numbers are needed, and the answer is always right.',
}
