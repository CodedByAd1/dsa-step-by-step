import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A search tree in which every key also gets a random priority. The key decides left or right, and the priority decides who is higher.',
  picture: 'A queue at a door where each guest draws a random number. People with high numbers stand near the front. No one can plan the order, so no one can make it bad on purpose.',
  how: [
    'By key it is a search tree: smaller keys left, larger keys right. By priority it is a heap: a parent always has a higher priority than its children.',
    'Insert a key as in any search tree, with a random priority. While its priority is higher than that of its parent, rotate it up. A left child rotates to the right, and a right child to the left.',
    'To delete a key, rotate its node down. The child with the higher priority goes up each time. When the node has no children left, remove it.',
    'The result is the same tree as if the keys had arrived in the order of their priorities. That order is random, so the tree is low with very high probability.',
  ],
  cost: [
    { name: 'Search, insert, delete', value: 'O(log n) avg', why: 'The random priorities keep the tree low, whatever order the keys arrive in.' },
    { name: 'Worst case', value: 'O(n)', why: 'Only if the random numbers are extremely unlucky.' },
    { name: 'Rotations', value: 'under 2', why: 'On average, for each insert or delete.' },
    { name: 'Space', value: 'O(n)', why: 'One node for each key, plus its priority.' },
  ],
  use: ['You want a balanced tree with short code.', 'You must split a tree in two or join two trees. A treap does that easily.'],
  avoid: ['You need a guarantee and not only very good odds.', 'Good random numbers are not available.'],
  optimized: 'The readable version already takes O(log n) on average for every operation, so there is no separate optimized version.',
}
