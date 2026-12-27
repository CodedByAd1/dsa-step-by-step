import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Cut both matrices into quarters, multiply the quarters in the same way, and add up.',
  picture: 'Two teams have to lay a huge floor. They divide it into four fields, and each field into four smaller ones, until each worker has a single tile. The amount of work is the same, but now it can be shared.',
  how: [
    'Cut A, B and the answer C into four quarters each.',
    'Treat the quarters like single numbers. The usual rule for a 2 × 2 matrix gives each quarter of C as the sum of two products.',
    'That makes eight products of half the size. Work out each one in the same way.',
    'Stop when a matrix is only a single number.',
  ],
  cost: [
    { name: 'Time', value: 'O(n³)', why: 'Eight products of half the size: T(n) = 8 T(n/2) + O(n²). This is no better than the standard method.' },
    { name: 'Space', value: 'O(n²)', why: 'For the quarters and their sums.' },
  ],
  use: ['Understanding Strassen’s method, which saves one of the eight products.', 'Sharing the work between several processors.', 'Very large matrices, because small blocks fit into the fast memory near the processor.'],
  avoid: ['You expect it to need fewer multiplications. It needs exactly as many as the standard method.', 'The size is not a power of two, unless you fill up with zeros first.'],
  optimized: 'The better version has its own page: Strassen needs seven products instead of eight.',
}
