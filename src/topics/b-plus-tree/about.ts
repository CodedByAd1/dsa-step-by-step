import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A B-tree that keeps every key in a leaf. The nodes above hold only guides, and the leaves are linked in a row.',
  picture: 'A phone book. The letters at the edge only help you to open the right page. All the numbers are on the pages, and you can simply turn to the next page and read on.',
  how: [
    'The degree, also called the order, is the most links a node may have. A node holds one key less than that. Choose 3 to 6 and watch the tree get lower.',
    'Guides are copies of keys. A search follows them down and always ends in a leaf. Keys from a guide on are to its right.',
    'When a leaf has too many keys, split it and copy the middle key up. When a node of guides is too full, its middle guide moves up.',
    'After a delete, a leaf with too few keys borrows from a neighbour or joins it. A guide may stay even when its key is gone, because it still shows the right way.',
    'To list a range, find the first leaf and then follow the links from leaf to leaf. You never go back up.',
  ],
  cost: [
    { name: 'Search', value: 'O(log n)', why: 'Always down to a leaf.' },
    { name: 'Insert, delete', value: 'O(log n)', why: 'One way down and one way back up.' },
    { name: 'List k keys in a row', value: 'O(log n + k)', why: 'Find the first one, then follow the leaves.' },
    { name: 'Space', value: 'O(n)', why: 'The guides are extra, but they are few.' },
  ],
  use: ['You ask for ranges, such as all orders from March. Most databases store their tables this way.', 'You want many guides in one block, so that the tree is as low as possible.'],
  avoid: ['You only look up single keys that you use often. In a B-tree these can be near the root.', 'A small set in memory. A simpler tree is enough.'],
  optimized: 'The readable version has the best possible number of steps. Real systems use the same steps with much larger nodes, so there is no separate optimized version.',
}
