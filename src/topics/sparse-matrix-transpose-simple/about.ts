import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Turn a sparse matrix over, so that rows become columns. Read the whole list once for each column.',
  picture: 'You have a pile of letters sorted by sender, and want them sorted by street. You go through the pile looking for street 0, then again for street 1, and so on. It works, but you handle every letter many times.',
  how: [
    'Swapping row and column in each triplet is easy. The hard part is that the new list must be sorted by its new rows.',
    'The new row 0 is the old column 0. So read all triplets and pick those of column 0.',
    'Do the same for column 1, column 2 and so on.',
    'The old list was sorted by row, so inside each new row the order is right without any sorting.',
  ],
  cost: [
    { name: 'Time', value: 'O(columns × t)', why: 'The t triplets are read once for every column.' },
    { name: 'Extra space', value: 'O(1)', why: 'Apart from the result, nothing is needed.' },
  ],
  use: ['Matrices with only a few columns.', 'As the first step to understand the fast method.'],
  avoid: ['There are many columns. The fast method reads the list only twice.', 'The matrix is not sparse. Then this is even slower than turning over a normal matrix.'],
  optimized: 'The better version has its own page: the fast transpose counts first, so that two walks through the list are enough.',
}
