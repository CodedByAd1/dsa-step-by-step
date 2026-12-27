import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Give each worker one job so that the total cost is as small as possible.',
  picture: 'Everybody names a price for every job. If someone asks 10 more for all jobs, their best job stays the same. So subtract from rows and columns until enough prices are 0, and give everybody a job for 0.',
  how: [
    'Subtract the smallest number of each row from that row, and then the same for each column.',
    'Cover all zeros with as few lines as possible.',
    'If there are as many lines as workers, choose one zero for each worker, no two in one column.',
    'If not, subtract the smallest open number from all open numbers, and add it where two lines cross. This makes a new zero.',
    'Repeat, and add up the real costs of the chosen cells at the end.',
  ],
  cost: [
    { name: 'Optimized', value: 'O(n³)', why: 'n is the number of workers. Each new row needs at most n steps, and each step looks at n cells.' },
    { name: 'By hand', value: 'O(n⁴)', why: 'The whole table is changed after every try, and the zeros are chosen again.' },
    { name: 'All choices', value: 'O(n!)', why: 'For 15 workers there are more than 1,300,000,000,000 choices. That is why nobody tries them all.' },
  ],
  use: [
    'Each worker gets one job, each machine one task, or each taxi one passenger, and all costs are known.',
    'You want the largest profit: subtract every number from the largest one first.',
  ],
  avoid: [
    'A pair only fits or does not fit. Bipartite matching is simpler.',
    'There are more workers than jobs. Add jobs with cost 0 first, so that the table is square.',
  ],
  optimized: 'The table is never written to. A price for each row and each column stands for all subtractions, and the rows are added one at a time.',
}
