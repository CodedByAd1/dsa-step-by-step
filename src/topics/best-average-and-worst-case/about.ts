import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'The same method can be quick or slow. It depends on the input, and not only on its size.',
  picture: 'You look for a friend in a row of 100 people. Perhaps the friend stands right in front: that is the best case. Perhaps at the very end: that is the worst case. Usually it is somewhere between: that is the average case.',
  how: [
    'Fix the size n, and look at all inputs of this size.',
    'The best case is the input with the fewest steps.',
    'The worst case is the input with the most steps. Nothing can take longer.',
    'For the average case, say how likely each input is. Often all are equally likely. Then add all steps, and divide by the number of inputs.',
    'Each of the three can be written with O, Ω or Θ. “Worst case” and “O” are not the same thing.',
  ],
  cost: [
    { name: 'Sequential search', value: '1, (n + 1)/2, n', why: 'Best, average and worst case. The number is first, somewhere, or last.' },
    { name: 'Binary search', value: '1, about log₂ n - 1, log₂ n + 1', why: 'Half of all places need the full number of steps. So the average is close to the worst case.' },
  ],
  use: ['Worst case: the program must always be in time, as in a car or a hospital.', 'Average case: the program runs very often, and only the total time matters.'],
  avoid: ['Comparing methods by their best case. Almost every method has a lucky input.', 'Trusting the average when somebody else chooses the input. Quick sort with a fixed pivot is slow for lists that are sorted already.'],
  optimized: 'There is no optimized version. The code measures two search methods for every place in the list.',
}
