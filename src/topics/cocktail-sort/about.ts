import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Bubble sort that changes direction: one pass carries the largest number right, the next carries the smallest left.',
  picture: 'A bartender shakes a cocktail to one side, then to the other. This sort sweeps the list in the same way, and each sweep leaves one number at the end it reaches.',
  how: [
    'Go from left to right and swap neighbours that are in the wrong order. The largest number ends up on the right.',
    'Turn round. Go from right to left and swap in the same way. The smallest number ends up on the left.',
    'Both ends are now sorted, so work on the numbers between them.',
    'Stop when a whole round makes no swaps, or when nothing is left in the middle.',
  ],
  cost: [
    { name: 'Best time', value: 'O(n)', why: 'A sorted list needs one round with no swaps.' },
    { name: 'Average time', value: 'O(n²)', why: 'Numbers still move one place per swap.' },
    { name: 'Worst time', value: 'O(n²)', why: 'A reversed list needs every pair to be swapped, as in bubble sort.' },
    { name: 'Extra space', value: 'O(1)', why: 'It swaps inside the list.' },
  ],
  use: ['A small number is stuck near the end of an almost sorted list. Bubble sort moves it one place per pass, and cocktail sort carries it all the way at once.', 'You want to see how a small change helps bubble sort.'],
  avoid: ['The list is long. It is still a slow O(n²) method.'],
  optimized: 'Remembers the last swap in each direction and moves both ends straight to it, so parts that are already sorted are not checked again.',
}
