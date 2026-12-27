import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A tree of sums over a list. Any range is put together from a few ready-made sums.',
  picture: 'A shop adds up its sales for each day, each week and each month. To know the sales from March to the second week of May, you add two months and two weeks, and not all single days.',
  how: [
    'The top node holds the sum of the whole list. Each node is cut into two halves, down to single numbers.',
    'For a question, begin at the top. A node outside of the range counts as 0.',
    'If a node lies completely inside, take its sum and do not look further down.',
    'If a node is only partly inside, ask both halves.',
    'If a number changes, only the nodes above it change, one on each level.',
  ],
  cost: [
    { name: 'Building', value: 'O(n)', why: 'There are about 2n nodes, and each needs one addition.' },
    { name: 'A question', value: 'O(log n)', why: 'At most four nodes are visited on each level.' },
    { name: 'A change', value: 'O(log n)', why: 'One node on each level.' },
    { name: 'Space', value: 'O(n)', why: 'About 2n nodes.' },
  ],
  use: ['Numbers that change, and many questions about ranges.', 'Not only sums: also the smallest or the largest number, or counting.'],
  avoid: ['Numbers that never change. Prefix sums answer at once.', 'You only need sums. A Fenwick tree is shorter and smaller.'],
  optimized: 'Keeps the tree in a list with 2n places and works from the bottom up with a loop. It takes the same number of steps, but each one is much faster.',
}
