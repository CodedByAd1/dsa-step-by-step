import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'In a sorted list, look at the middle. Then you know in which half to go on.',
  picture: 'You look for a word in a paper dictionary. You open it in the middle. The word comes later, so you forget the whole first half and open the second half in the middle.',
  how: [
    'The list must be sorted. low and high are the ends of the part that is left.',
    'Look at the number in the middle of this part.',
    'If it is the one you want, you are done.',
    'If it is too small, go on to its right. If it is too large, go on to its left.',
    'If low passes high, nothing is left, so the number is not in the list.',
  ],
  cost: [
    { name: 'Best time', value: 'O(1)', why: 'The number is exactly in the middle.' },
    { name: 'Average time', value: 'O(log n)', why: 'Every look throws away half of what is left.' },
    { name: 'Worst time', value: 'O(log n)', why: 'For a million numbers that is at most 20 looks.' },
    { name: 'Extra space', value: 'O(1)', why: 'Only low, mid and high are stored.' },
  ],
  use: ['The list is sorted and does not change often.', 'You search it many times.'],
  avoid: ['The list is not sorted and you search only once. Sorting costs more than one slow search.', 'The numbers are in a linked list, where you cannot jump to the middle.'],
  optimized: 'It makes only one comparison in each round, and it finds the first of several equal numbers. Python has this ready in bisect. In C++ the choice of the half needs no jump in most compiled programs, and that is quick, because the processor does not have to guess.',
}
