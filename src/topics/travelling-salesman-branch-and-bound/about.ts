import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Build round trips town by town, and drop every beginning that can no longer become the shortest.',
  picture: 'Every town has an exit fee and an entry fee that nobody can avoid. If you add up the smallest fees, you know what each trip costs at least. A beginning whose sum is already higher than a finished trip can be forgotten.',
  how: [
    'Write the lengths into a table. Every town must be left once, so subtract the smallest number from each row.',
    'Every town must be entered once, so do the same with each column. The sum of all these numbers is a bound: no trip is shorter.',
    'Going from one town to the next uses up a row and a column. Reduce the table again, and add what comes out to the bound.',
    'Always go on with the open node that has the smallest bound.',
    'When a complete trip is found, close all nodes whose bound is not smaller.',
  ],
  cost: [
    { name: 'Worst time', value: 'O(n! × n²)', why: 'If no node can be closed, all orders are tried, and each node reduces a table with n² numbers.' },
    { name: 'Usual time', value: 'much less', why: 'Good bounds close most of the tree. About 20 to 40 towns are possible.' },
    { name: 'Space', value: 'O(open nodes × n²)', why: 'Each open node keeps its own table.' },
  ],
  use: ['The exact answer for up to about 40 towns.', 'Lengths that differ by direction, such as one-way streets.'],
  avoid: ['Hundreds of towns, if a good trip is enough. The approximation methods are much faster.'],
  optimized: 'There is no separate version. Programs that solve thousands of towns use the same idea, with much better bounds.',
}
