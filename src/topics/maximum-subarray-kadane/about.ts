import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Find the neighbours in a list with the largest sum in a single walk. Drop the run so far as soon as its sum is below zero.',
  picture: 'You play a game over many rounds and may count from any round on. As long as your total is above zero, keep it, because it helps the next rounds. Once it falls below zero, forget it and start counting afresh.',
  how: [
    'Keep two sums: the best run that ends at the current number, and the best run seen anywhere.',
    'If the current run is below zero, it can only make the next one worse. Drop it.',
    'Add the next number to the run.',
    'If the run is better than the best so far, remember it.',
  ],
  cost: [
    { name: 'Time', value: 'O(n)', why: 'One walk through the list, with one addition for each number.' },
    { name: 'Space', value: 'O(1)', why: 'Two sums, and the places where the run begins and ends.' },
  ],
  use: ['The best time to buy and sell a share: use the changes from day to day.', 'Finding the brightest strip in a row of pixels.', 'As a first example of dynamic programming.'],
  avoid: ['The numbers do not have to be neighbours. Then simply add up all that are above zero.', 'No number is below zero. Then the whole list is the answer.'],
  optimized: 'There is no separate version. Every number has to be read at least once, so O(n) cannot be beaten.',
}
