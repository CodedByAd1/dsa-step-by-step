import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'If a matrix is mostly zeros, store only the other numbers. Each one becomes a triplet: its row, its column and its value.',
  picture: 'A teacher does not write down every pupil who is present. They only note who is missing. Everybody not on the list is assumed to be there. Triplets do the same with zeros.',
  how: [
    'Note the size of the matrix and how many numbers are not zero.',
    'Go through the matrix row by row.',
    'Skip each zero. For any other number, write down its row, its column and its value.',
    'Because of this order, the triplets are sorted by row, and by column inside a row. Other methods count on that.',
  ],
  cost: [
    { name: 'Making the triplets', value: 'O(rows × columns)', why: 'Every cell is read once.' },
    { name: 'Space', value: 'O(t)', why: 'Three numbers for each of the t values that are not zero.' },
    { name: 'Reading one cell', value: 'O(log t)', why: 'With binary search in the sorted list. In a normal matrix this is O(1).' },
  ],
  use: ['Large tables that are almost empty: who follows whom, or which user rated which film.', 'Networks stored as a matrix.', 'Engineering problems with thousands of equations, each using only a few unknowns.'],
  avoid: ['More than a third of the cells are not zero. Then the triplets take more space than the matrix.', 'You need to read or change single cells all the time.'],
  optimized: 'There is no separate version. A common next step is to replace the list of rows by one starting place for each row. This is called CSR, and it makes going through one row faster.',
}
