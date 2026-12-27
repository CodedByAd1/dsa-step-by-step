import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Compare the work at the bottom of the recursion with the work at the top. The larger one wins.',
  picture: 'A company splits every job into smaller ones. Who costs more in total: the many workers at the bottom, or the boss at the top? If one side is clearly larger, only that side counts. If all floors cost the same, count the floors.',
  how: [
    'Write the running time as T(n) = aT(n/b) + n^k: a calls of size n/b, and n^k steps of own work.',
    'Find p = log_b a. At the end there are n^p calls of size 1.',
    'Case 1: p is larger than k. The bottom decides, and T(n) = Θ(n^p).',
    'Case 2: p is equal to k. All levels cost the same, and T(n) = Θ(n^k log n).',
    'Case 3: p is smaller than k. The first call decides, and T(n) = Θ(n^k).',
    'A quick way to compare: a and b^k. Which one is larger?',
  ],
  cost: [
    { name: 'Binary search, T(n/2) + 1', value: 'Θ(log n)', why: 'p = 0 and k = 0 are equal: case 2.' },
    { name: 'Merge sort, 2T(n/2) + n', value: 'Θ(n log n)', why: 'p = 1 and k = 1 are equal: case 2.' },
    { name: 'Strassen, 7T(n/2) + n²', value: 'Θ(n^2.81)', why: 'p = 2.81 is larger than 2: case 1.' },
    { name: '2T(n/2) + n²', value: 'Θ(n²)', why: 'p = 1 is smaller than 2: case 3.' },
  ],
  use: ['Any method that divides its input into equal parts.', 'Seeing what to improve: fewer calls in case 1, or less own work in case 3.'],
  avoid: ['The calls have different sizes, or the size shrinks by a fixed number, as in T(n - 1). Use a recursion tree or iteration.', 'The own work is not a power of n, such as n log n or 2ⁿ. The full theorem covers some of these, but with more conditions.'],
  optimized: 'There is no optimized version. The code compares a with b^k in whole numbers, because logarithms are not exact on a computer.',
}
