import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Draw every call as a box, write its own work into it, and add up level by level.',
  picture: 'A boss splits a job between two helpers, and each helper splits it again. To know the whole cost, ask on every floor of the building: how many people work here, and how much does each one do?',
  how: [
    'Draw the first call, and write its own work into it, without the work of its helpers.',
    'Draw a line to each call that it makes. Each of them gets a smaller input.',
    'Go on until the input has size 1.',
    'Add up the work on each level: the number of calls times the work of one call.',
    'Add up all levels. If the sums grow, the last level decides. If they shrink, the first one decides. If they are equal, multiply by the number of levels.',
  ],
  cost: [
    { name: 'Levels', value: 'log_b n + 1', why: 'The size is divided by b each time, until it is 1.' },
    { name: 'Calls on the last level', value: 'n^(log_b a)', why: 'The number of calls is multiplied by a on each level.' },
    { name: '2T(n/2) + n', value: 'Θ(n log n)', why: 'Merge sort: each level has the sum n.' },
    { name: '2T(n/2) + n²', value: 'Θ(n²)', why: 'The sums n², n²/2, n²/4 and so on shrink, so the first call decides.' },
  ],
  use: ['Seeing where a recursive method spends its time.', 'Finding a good guess, which is then proved by substitution.', 'Calls of different size, such as T(n/3) + T(2n/3) + n.'],
  avoid: ['The rule has the form aT(n/b) + n^k and you only need the result. The Master theorem is quicker.', 'As a strict proof. The picture leaves out details, such as sizes that cannot be divided evenly.'],
  optimized: 'There is no optimized version. The code adds up the work of each level.',
}
