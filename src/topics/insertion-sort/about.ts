import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Keep the left part sorted, and insert each new number where it belongs in it.',
  picture: 'You pick up playing cards one at a time. The cards in your hand are always in order. For each new card, you slide the larger ones along and drop it into the gap.',
  how: [
    'Treat the first number as a sorted part of one.',
    'Take the next number out. This leaves a gap.',
    'Move every larger number in the sorted part one place right. The gap moves left.',
    'Put the number in the gap. The sorted part is now one longer. Repeat to the end.',
  ],
  cost: [
    { name: 'Best time', value: 'O(n)', why: 'In a sorted list, each number needs one comparison and stays where it is.' },
    { name: 'Average time', value: 'O(n²)', why: 'Each number moves past about half of the sorted part.' },
    { name: 'Worst time', value: 'O(n²)', why: 'In a reversed list, each number moves past the whole sorted part.' },
    { name: 'Extra space', value: 'O(1)', why: 'It holds one number at a time.' },
  ],
  use: ['The list is short, or almost sorted. Fast library sorts use it for small parts.', 'Numbers arrive one by one and the list must stay sorted.', 'Equal items must keep their order.'],
  avoid: ['The list is long and in random order.'],
  optimized: 'Finds the place with binary search, so it makes only O(n log n) comparisons, then moves the larger numbers in one block. It still moves O(n²) numbers in the worst case.',
}
