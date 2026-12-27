import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Pay an exact amount with as few coins as possible, by solving every smaller amount first.',
  picture: 'To pay 10, some coin must be the last one you put down. If it is a 5, then 5 is left, and you already know the best way to pay 5. Try each coin as the last one, and keep the best.',
  how: [
    'Make one cell for each amount from 0 up to the one you want. Amount 0 needs 0 coins.',
    'For each amount, try every coin that fits as the last coin. What is left is a smaller amount, and its cell is already filled.',
    'Take the smallest number, add 1 for the last coin, and remember which coin it was.',
    'If no coin leads to an amount that can be paid, write ∞.',
    'Go back from the full amount: pay the remembered coin, and look at what is left.',
  ],
  cost: [
    { name: 'Time', value: 'O(k × A)', why: 'For each amount up to A, each of the k coins is tried.' },
    { name: 'Space', value: 'O(A)', why: 'Two numbers for each amount.' },
  ],
  use: ['Coins with unusual values, where taking the largest coin first can fail.', 'Stamps, weights or any other parts that must add up exactly.'],
  avoid: ['Everyday money such as ₹1, 2, 5 and 10. There, taking the largest coin first is always right, and much faster.', 'You want to count all the ways to pay. That is a different table.'],
  optimized: 'One row of numbers is all it needs, so there is no smaller table to use instead.',
}
