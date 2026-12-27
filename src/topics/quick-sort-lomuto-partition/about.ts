import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Pick one number, put smaller ones on its left and larger ones on its right, then do the same to each side.',
  picture: 'A class lines up by height. One student steps out, everyone shorter moves to the left of them and everyone taller to the right. That student never has to move again. Each side then repeats this on its own.',
  how: [
    'Take the last number of the part you are sorting. This is the pivot.',
    'Check the other numbers from left to right. Swap each one that is less than or equal to the pivot into the small side at the front.',
    'Swap the pivot in between the two sides. It is now in its final place.',
    'Repeat on the small side and on the large side, until every part has one number or none.',
  ],
  cost: [
    { name: 'Best time', value: 'O(n log n)', why: 'The pivot lands in the middle every time.' },
    { name: 'Average time', value: 'O(n log n)', why: 'Most splits are uneven, but not badly.' },
    { name: 'Worst time', value: 'O(n²)', why: 'The list is already sorted, or all numbers are equal, so one side is always empty.' },
    { name: 'Extra space, average', value: 'O(log n)', why: 'Only the stack of calls. It grows to O(n) in the worst case.' },
  ],
  use: ['You want fast sorting in memory with almost no extra space.', 'The numbers arrive in no particular order.'],
  avoid: ['Equal items must keep their order. Quick sort can change it.', 'You need a guaranteed time limit. Use merge sort or heap sort.'],
  optimized: 'Chooses the median of three numbers as the pivot, switches to insertion sort for short parts, and recurses only into the shorter side. Sorted input is no longer slow. A list full of equal numbers still is, which three-way quick sort fixes.',
}
