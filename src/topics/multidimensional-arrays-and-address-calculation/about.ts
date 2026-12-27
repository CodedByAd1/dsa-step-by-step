import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Memory is one long line. A short formula finds any cell of a table in it.',
  picture: 'Imagine a cinema where the seats of all rows are numbered in one go: row 0 has seats 0 to 9, row 1 has 10 to 19. To find row 3, seat 4, you do not walk past the seats. You work out 3 × 10 + 4 = 34.',
  how: [
    'Row by row: all values of row 0 come first, then all of row 1, and so on. C, C++ and Python’s NumPy do this.',
    'Column by column: all values of column 0 come first. Fortran and MATLAB do this.',
    'Count how many values come before the one you want: full rows × values in a row, plus the place inside the row.',
    'Multiply by the size of one value in bytes, and add the address where the array starts.',
  ],
  cost: [
    { name: 'Finding a cell', value: 'O(1)', why: 'A few small sums, however large the table is.' },
    { name: 'Storing the table', value: 'O(rows × columns)', why: 'Each cell needs its own place, even if it holds a zero.' },
  ],
  use: ['Matrices, game boards and pictures.', 'Understanding why going through a table row by row is faster in C++ than column by column: neighbours in memory are loaded together.'],
  avoid: ['Most cells are zero. Then a sparse matrix saves a lot of space.', 'The rows have very different lengths. Then a list of lists fits better.'],
  optimized: 'There is no separate version, because the formula is already as short as it can be. The program also shows how the same idea works for three or more dimensions.',
}
