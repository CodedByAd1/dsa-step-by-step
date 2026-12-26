import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Find parts that are already in order, and merge them. This is the family of sorts that Python and Java use.',
  picture: 'You get a stack of exam papers from several teachers. Each teacher has already sorted some of them. You do not start from zero. You keep the sorted piles as they are and only merge them.',
  how: [
    'Look for a run, a part that already rises. If a part falls, turn it round.',
    'If the run is too short, grow it with insertion sort. Real code uses 32 to 64 numbers. The picture uses 4.',
    'Keep finished runs waiting. When the last few are close in size, merge them, so that big runs are never merged with tiny ones.',
    'At the end, merge all runs that are left.',
  ],
  cost: [
    { name: 'Best time', value: 'O(n)', why: 'The list is sorted or reversed, so it is one single run.' },
    { name: 'Average time', value: 'O(n log n)', why: 'It is a merge sort at heart.' },
    { name: 'Worst time', value: 'O(n log n)', why: 'The merging rules keep the runs balanced.' },
    { name: 'Extra space', value: 'O(n)', why: 'A run is copied out before each merge.' },
  ],
  use: ['Real data, which often has sorted parts, such as a log file with a few late entries.', 'Equal items must keep their order.'],
  avoid: ['Memory is tight. Heap sort needs no extra list.', 'You sort a few numbers. Insertion sort alone is enough.'],
  optimized: 'There is no separate version, because the best one is already in your language: sorted() in Python. It adds galloping, which skips ahead when one run keeps winning, and it copies only the shorter run. Since version 3.11, Python also uses a newer rule for which runs to merge first.',
}
