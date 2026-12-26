import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Split into three groups, less, equal and more, so that equal numbers are never sorted again.',
  picture: 'You sort laundry into three piles: smaller than your size, your size, and larger than your size. The middle pile is finished at once. Only the other two still need work.',
  how: [
    'Take the first number of the part as the pivot.',
    'Check the next number. If it is less, swap it to the left group. If it is more, swap it to the right group. If it is equal, leave it.',
    'When every number has been checked, all copies of the pivot are together in the middle, in their final places.',
    'Repeat on the left group and on the right group.',
  ],
  cost: [
    { name: 'Best time', value: 'O(n)', why: 'All numbers are equal, so one round finishes them.' },
    { name: 'Average time', value: 'O(n log n)', why: 'With only k different values it drops to O(n log k).' },
    { name: 'Worst time', value: 'O(n²)', why: 'All numbers differ and the first one is always the smallest or largest, as in a sorted list.' },
    { name: 'Extra space, average', value: 'O(log n)', why: 'Only the stack of calls.' },
  ],
  use: ['The list has many repeats, such as marks, ages or grades.', 'You need the Dutch national flag idea: three groups in one pass.'],
  avoid: ['All numbers are different. The extra checks then bring nothing.', 'Equal items must keep their order.'],
  optimized: 'Chooses a random pivot, so sorted lists are no longer slow, and uses insertion sort for short parts.',
}
