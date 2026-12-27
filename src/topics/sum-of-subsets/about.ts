import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Find all choices of numbers that add up to a goal, and turn back as soon as a choice cannot work.',
  picture: 'You want to pay exactly 15 rupees with the coins in your pocket. You put coins on the counter one by one. If it is too much, you take the last one back. If even all other coins would be too little, you stop at once.',
  how: [
    'Sort the numbers.',
    'For each number there are two choices: take it, or leave it out. Together they form a tree.',
    'If the sum is already too large, go back.',
    'If the sum would be too small even with all the others, go back as well.',
    'If the sum is the goal, a solution is found.',
  ],
  cost: [
    { name: 'Time', value: 'O(2ⁿ)', why: 'Each number doubles the number of choices. The two rules cut away most of the tree, but not always.' },
    { name: 'Space', value: 'O(n)', why: 'Only the current way through the tree is kept.' },
  ],
  use: ['Learning how rules cut a tree of choices.', 'Few numbers, or when all solutions are wanted.'],
  avoid: ['Many small numbers, when one answer is enough. A table like the one for the 0/1 knapsack needs only O(n × goal).'],
  optimized: 'There is no separate version. Sorting and the two rules are the improvement: without them, all 2ⁿ choices would be tried.',
}
