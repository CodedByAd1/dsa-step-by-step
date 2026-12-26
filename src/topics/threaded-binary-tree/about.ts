import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A binary tree whose empty links are used. In place of null, they lead to the node that comes before or after in sorted order.',
  picture: 'A house with many dead ends. Someone hangs a rope at the end of each one, and the rope leads straight to the next room of the tour. Nobody has to walk back the same way.',
  how: [
    'A tree with n nodes has 2n links, and n + 1 of them are null. That is more than half.',
    'If a node has no left child, its left link becomes a thread to the node before it in inorder. If it has no right child, its right link becomes a thread to the node after it.',
    'A small mark in each node tells whether a link leads to a child or is a thread.',
    'To walk in order, start at the leftmost node. If the right link is a thread, follow it. If not, go right once and then left as far as possible.',
  ],
  cost: [
    { name: 'Add the threads', value: 'O(n)', why: 'One inorder walk.' },
    { name: 'Walk in order', value: 'O(n)', why: 'No link is used more than once.' },
    { name: 'Space for the walk', value: 'O(1)', why: 'No stack and no recursion. This is the gain.' },
    { name: 'Next node', value: 'O(1) avg', why: 'One step may go down several links, but over the whole walk the steps add up to O(n).' },
  ],
  use: ['You walk through the tree in order very often.', 'Memory is so tight that there is no room for a stack.'],
  avoid: ['The tree changes often. Every insert and delete must also repair the threads.', 'You rarely walk through the whole tree. Then the marks are only extra work.'],
  optimized: 'The walk already needs no extra memory and visits each node once. So there is no separate optimized version.',
}
