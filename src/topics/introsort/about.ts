import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Start with quick sort, switch to heap sort if the splits go badly, and finish small parts with insertion sort.',
  picture: 'You take the fast road to college. If you meet traffic again and again, you change to the longer road that is never blocked. For the last few steps, you walk.',
  how: [
    'Set a limit on how many times a part may be split. The usual limit is 2 log₂ n.',
    'Split like quick sort, and lower the limit by one for each split.',
    'If the limit reaches 0, the pivots have been poor. Sort that part with heap sort, which is never slow.',
    'If a part is very short, use insertion sort. Real code does this at about 16 numbers. The picture uses 4.',
  ],
  cost: [
    { name: 'Best time', value: 'O(n log n)', why: 'It behaves like quick sort with good splits.' },
    { name: 'Average time', value: 'O(n log n)', why: 'Heap sort is rarely needed.' },
    { name: 'Worst time', value: 'O(n log n)', why: 'The limit stops quick sort before it gets slow.' },
    { name: 'Extra space', value: 'O(log n)', why: 'The limit also keeps the stack of calls short.' },
  ],
  use: ['You want the speed of quick sort with a guarantee.', 'You write C++. The common versions of std::sort work this way.'],
  avoid: ['Equal items must keep their order. Use merge sort or Timsort.'],
  optimized: 'Chooses the median of three numbers as the pivot, loops on one side instead of calling itself twice, and leaves all short parts to one insertion sort at the end.',
}
