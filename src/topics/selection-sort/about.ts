import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Find the smallest number, put it first, then find the smallest of the rest, and so on.',
  picture: 'You are arranging books by height. You look along the whole shelf for the shortest book and put it first. Then you look through the remaining books for the next shortest.',
  how: [
    'Look at every number that is not yet placed and remember the smallest.',
    'Swap it with the first number of that part.',
    'That place is now final. Move the start one place right.',
    'Repeat until one number is left. It must be the largest.',
  ],
  cost: [
    { name: 'Best time', value: 'O(n²)', why: 'It searches the whole remaining part even when the list is sorted.' },
    { name: 'Average time', value: 'O(n²)', why: 'It always makes n(n − 1) / 2 comparisons.' },
    { name: 'Worst time', value: 'O(n²)', why: 'The order of the numbers changes nothing.' },
    { name: 'Extra space', value: 'O(1)', why: 'It swaps inside the list.' },
  ],
  use: ['Writing is expensive, because it makes at most n − 1 swaps.', 'The list is short and you want simple code.'],
  avoid: ['The list is long or almost sorted. Insertion sort is quicker on sorted input.', 'Equal items must keep their order. A long swap can carry one past another.'],
  optimized: 'Finds the smallest and the largest number in the same pass and places both, so it needs half as many passes. It also skips swaps that change nothing.',
}
