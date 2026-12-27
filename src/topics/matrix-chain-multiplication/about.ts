import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Find where to put the brackets so that multiplying many matrices takes the least work.',
  picture: 'You join three pipes, and each weld costs more when the ends are wide. The finished pipe is the same in any order, but the bill is not. With matrices it is the same: (AB)C and A(BC) give the same answer, but one can need far more multiplications.',
  how: [
    'Multiplying a p×q matrix by a q×r matrix takes p × q × r multiplications.',
    'Each cell of the table holds the least work for a run of matrices, such as B to D. A single matrix costs 0.',
    'The last multiplication of a run splits it into a left and a right part. Try each split: left cost, plus right cost, plus the last multiplication.',
    'Keep the cheapest split. Solve short runs first, because long runs are built from them.',
    'Read the kept splits back to write the brackets.',
  ],
  cost: [
    { name: 'Time', value: 'O(n³)', why: 'About n²/2 cells, and up to n splits for each of them.' },
    { name: 'Space', value: 'O(n²)', why: 'A table for the costs and one for the splits.' },
    { name: 'Trying all brackets', value: 'O(4ⁿ)', why: 'The number of ways grows very fast: 5 for four matrices, 16,796 for eleven.' },
  ],
  use: ['Long products of matrices of different sizes, as in graphics and statistics.', 'To learn how to solve problems on ranges.'],
  avoid: ['All matrices are square and have the same size. Then every order costs the same.'],
  optimized: 'The three simple loops are already the usual way. Faster methods exist, such as the one by Hu and Shing in O(n log n), but they are much harder and rarely needed.',
}
