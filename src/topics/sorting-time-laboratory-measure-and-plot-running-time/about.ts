import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Do not only believe the formula. Run the methods, measure them, and draw the result.',
  picture: 'You want to know which of five friends runs fastest. You let them run 100 metres, then 200, then 400, and draw a line for each. On short ways they look alike. On long ways you see the difference.',
  how: [
    'Choose a few sizes, such as 1000, 2000, 4000 and so on.',
    'Make a list of each size. All methods get the same list.',
    'Start the clock, sort, and stop the clock. Repeat it, because other programs disturb the clock.',
    'Draw size against time, with one line for each method.',
    'Double the size: if the time is 4 times as long, the method grows like n². If it is a little more than 2 times as long, it grows like n log n.',
    'Repeat everything with sorted lists, backwards lists, and lists with many equal values.',
  ],
  cost: [
    { name: 'Selection sort', value: 'O(n²)', why: 'Always n(n - 1)/2 comparisons, for every order.' },
    { name: 'Insertion sort', value: 'O(n) to O(n²)', why: 'Very quick for sorted lists, slow for backwards ones.' },
    { name: 'Quick sort', value: 'O(n log n) to O(n²)', why: 'Here the pivot is the last number. So sorted lists are its worst case.' },
    { name: 'Heap sort, merge sort', value: 'O(n log n)', why: 'For every order.' },
  ],
  use: ['Choosing a method for your own data on your own computer.', 'Finding out where a method with more steps is still quicker, because each step is cheap.'],
  avoid: ['Measuring only one size or one order. You then see a point, and not a line.', 'Comparing times from two different computers. Count steps instead, as in the picture above.'],
  optimized: 'There is no optimized version. The programs measure the real time. The picture counts comparisons, because a browser does not give an exact clock.',
}
