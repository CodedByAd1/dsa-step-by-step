import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Each cell of the answer comes from one row of the first matrix and one column of the second.',
  picture: 'A shop sells three things. One table says how many of each a customer buys, and another says what each costs in two shops. To get a bill, multiply each amount by its price and add everything up. A matrix product is a table of such bills.',
  how: [
    'The first matrix must have as many columns as the second has rows.',
    'For the cell in row i and column j, take row i of A and column j of B.',
    'Multiply the first numbers of both, the second numbers of both, and so on. Add up the products.',
    'Repeat this for every cell of the answer.',
  ],
  cost: [
    { name: 'Time', value: 'O(n³)', why: 'For two n × n matrices there are n² cells, and each needs n multiplications.' },
    { name: 'Space', value: 'O(n²)', why: 'Only the answer has to be stored.' },
  ],
  use: ['Turning and moving objects in computer graphics.', 'Neural networks, which are mostly matrix products.', 'Small and medium matrices, where it beats the clever methods.'],
  avoid: ['The matrices have many thousands of rows. Then Strassen’s method can be faster.', 'Almost all numbers are zero. Then use a method for sparse matrices.'],
  optimized: 'Swaps the two inner loops, so that both matrices are read along their rows. The number of steps stays the same, but memory is read in order. On large matrices this is often several times faster.',
}
