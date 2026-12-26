import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Quick sort that picks its pivot at random, so no list can be prepared to make it slow.',
  picture: 'A teacher always asks the student on the last bench, so everyone knows whom to prepare. If the teacher picks a random name instead, nobody can plan against it. A random pivot protects quick sort in the same way.',
  how: [
    'Choose a random position in the part you are sorting.',
    'Swap that number to the end. It is now the pivot.',
    'Split the part around the pivot, as in the Lomuto version.',
    'Repeat on both sides, with a new random choice each time.',
  ],
  cost: [
    { name: 'Expected time', value: 'O(n log n)', why: 'This holds for every list of different numbers, in any order. It makes fewer than 2n ln n comparisons on average.' },
    { name: 'Worst time', value: 'O(n²)', why: 'Bad luck at almost every split would be needed. For long lists this practically never happens. A list of equal numbers is still slow.' },
    { name: 'Expected extra space', value: 'O(log n)', why: 'Only the stack of calls.' },
  ],
  use: ['The input may be sorted already, or may come from someone who wants to slow you down.', 'You want simple code with a strong average.'],
  avoid: ['Every run must take the same number of steps.', 'Most numbers are equal. Use the three-way version.'],
  optimized: 'Splits with the Hoare partition, which copes with equal numbers, switches to insertion sort for short parts, and recurses only into the shorter side.',
}
