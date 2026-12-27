import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Find the longest run of rising numbers, when you may skip numbers but not change their order.',
  picture: 'Children stand in a line, and you ask some of them to step out so that the rest get taller from left to right. How many can stay? For each child, find the best line that ends with a shorter child before them, and join it.',
  how: [
    'For each number, work out the longest rising run that ends exactly there.',
    'Look at all smaller numbers before it. Its run can follow any of them, so choose the one with the longest run and add 1.',
    'If no number before it is smaller, its run has length 1.',
    'The largest length is the answer. Go back from there, from each number to the one that it followed.',
  ],
  cost: [
    { name: 'Time', value: 'O(n²)', why: 'Each number is compared with all numbers before it.' },
    { name: 'With binary search', value: 'O(n log n)', why: 'See the optimized code.' },
    { name: 'Space', value: 'O(n)', why: 'One length and one position for each number.' },
  ],
  use: ['Finding a rising trend with interruptions.', 'Seeing how much of a list is already in order.'],
  avoid: ['The numbers must stand next to each other. Then one simple pass is enough.'],
  optimized: 'For each length, it keeps the smallest number that a run of this length can end with. These ends are always sorted, so binary search finds the place of each new number. The time drops to O(n log n). If several runs are the longest, it may return another one.',
}
