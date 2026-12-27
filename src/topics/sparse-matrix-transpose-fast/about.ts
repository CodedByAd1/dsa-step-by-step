import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Turn a sparse matrix over with only two walks through its list, by first counting how many values each column has.',
  picture: 'Before guests arrive, a cinema counts how many tickets each group has bought. Then it knows where each group’s seats begin, and every guest can be sent straight to the right chair.',
  how: [
    'Walk through the triplets once and count how many are in each column.',
    'From the counts, work out where each column begins in the new list: the start of the column before it, plus its count.',
    'Walk through the triplets again. Put each one straight into the next free place of its column, with row and column swapped.',
    'Move that place on by one, so that the next triplet of this column lands right behind it.',
  ],
  cost: [
    { name: 'Time', value: 'O(columns + t)', why: 'Two walks through the t triplets, and one through the columns.' },
    { name: 'Extra space', value: 'O(columns)', why: 'Two short lists, with one number for each column.' },
  ],
  use: ['Large sparse matrices.', 'The same trick of counting first is used in counting sort and radix sort.'],
  avoid: ['The matrix is tiny. Then the simple method is just as good and shorter.', 'There are far more columns than values, because the short lists then cost more than they save.'],
  optimized: 'There is no separate version, because this already is the improved form of the simple method. One of the two short lists could be left out, but the program would be harder to read.',
}
