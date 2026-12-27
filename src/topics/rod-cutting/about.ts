import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Cut a rod into pieces so that selling them brings the most money.',
  picture: 'A shop buys steel rods and sells pieces. A piece of 2 m sells for 5, and a piece of 4 m for 9. So two pieces of 2 m bring 10, more than one of 4 m. For a long rod there are too many ways to try, so we find the best way for short rods first.',
  how: [
    'Work out the best price for a rod of 1 m, then 2 m, and so on.',
    'For each length, try every first piece. The rest is a shorter rod, and its best price is already in the table.',
    'Keep the largest sum, and remember the first piece that gave it.',
    'For the full rod, read the first piece, then look up the rest in the same way until nothing is left.',
  ],
  cost: [
    { name: 'Time', value: 'O(n²)', why: 'For a rod of length j, there are j first pieces to try.' },
    { name: 'Space', value: 'O(n)', why: 'A best price and a first piece for each length.' },
    { name: 'Trying every cut', value: 'O(2ⁿ)', why: 'At each metre you can cut or not.' },
  ],
  use: ['Cutting wood, cloth, paper or steel with fixed prices.', 'To see that a problem with a best answer is often made of smaller best answers.'],
  avoid: ['Each cut costs money. Then take that cost off for every cut.', 'You need certain pieces, and want to waste as little as possible. That is a harder problem.'],
  optimized: 'One row is all it needs, and every first piece has to be tried, so there is no simpler table to use instead.',
}
