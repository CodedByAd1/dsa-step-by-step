import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Fill a bag with the most value, when items may be cut. Always take what is worth the most for 1 kg.',
  picture: 'You are in a spice shop with one bag. Every spice has a price for one kilogram. You fill the bag with the most expensive one first, then the next, and the last one only up to the brim.',
  how: [
    'Divide the value of each item by its weight. That is its value for 1 kg.',
    'Sort the items by this number, the highest first.',
    'Take whole items in this order as long as they fit.',
    'Cut the first item that does not fit, and fill the bag with a part of it.',
  ],
  cost: [
    { name: 'Time', value: 'O(n log n)', why: 'Sorting takes the longest. After that, one walk through the items is enough.' },
    { name: 'Space', value: 'O(n)', why: 'For the sorted list.' },
  ],
  use: ['Mixing things that can be measured out, such as oil, grain or money.', 'As a quick upper limit for the 0/1 knapsack, inside branch and bound.', 'As a first example of a greedy method that is always right.'],
  avoid: ['Items cannot be cut, such as a phone or a camera. Then this order can give a wrong answer, and you need the 0/1 knapsack.'],
  optimized: 'There is no separate version. Finding the item that is cut with quickselect would save the sorting and give O(n), but it is seldom worth the longer code.',
}
