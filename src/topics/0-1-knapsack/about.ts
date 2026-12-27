import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Choose the most valuable items that fit into a bag. Each item is taken whole, or left behind.',
  picture: 'You pack for a trip, and the airline allows 5 kg. Each thing has a weight and is worth something to you. You cannot take half a camera, so you must choose. The 0 and the 1 in the name mean: leave it, or take it.',
  how: [
    'Draw a table with one row for each item and one column for each bag size. A cell holds the best value with the items up to this row.',
    'If the item is too heavy for this bag size, copy the cell above.',
    'If it fits, compare two choices. Leave it: the cell above. Take it: its value, plus the best value for the weight that is left, also from the row above.',
    'The last cell is the answer. Go back up: where a value differs from the one above, that item was taken.',
  ],
  cost: [
    { name: 'Time', value: 'O(n × W)', why: 'One small step for each cell, where n is the number of items and W is the bag size.' },
    { name: 'Space', value: 'O(n × W)', why: 'The whole table is kept, so that we can see which items were taken.' },
    { name: 'Trying every choice', value: 'O(2ⁿ)', why: 'Each item can be in or out. This is what the table saves you from.' },
  ],
  use: ['Spending a fixed budget on projects.', 'Loading a truck.', 'Choosing what to keep in a small memory.'],
  avoid: ['The weights are very large numbers, because the table gets one column for each kilogram.', 'Items can be cut into parts. Then the fractional knapsack is simpler and faster.'],
  optimized: 'Keeps one row instead of the whole table, and goes through it from right to left so that no item is used twice. The extra space drops to O(W), but it returns only the value.',
}
