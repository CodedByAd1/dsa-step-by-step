import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A binary tree in which smaller keys go left and larger keys go right. So every comparison tells you which side to forget.',
  picture: 'Guessing a number between 1 and 100. Each answer, higher or lower, removes a whole part of the numbers that are left.',
  how: [
    'For every node, all keys on its left are smaller, and all keys on its right are larger.',
    'To search, compare with the root and go left or right. Repeat until you find the key or reach an empty place.',
    'To insert, search for the key. The empty place where the search ends is the right place for it.',
    'To delete a node with at most one child, let the child take its place. With two children, the next larger key takes its place.',
  ],
  cost: [
    { name: 'Search, insert, delete', value: 'O(log n) avg', why: 'With keys in random order, the tree stays low.' },
    { name: 'The same, worst case', value: 'O(n)', why: 'Keys that arrive in sorted order make one long chain.' },
    { name: 'All keys in order', value: 'O(n)', why: 'One inorder walk.' },
    { name: 'Space', value: 'O(n)', why: 'One node for each key.' },
  ],
  use: ['The keys arrive in random order.', 'You need sorted order, the smallest key, or the next larger key.'],
  avoid: ['The keys may arrive sorted, or almost sorted. Use a tree that repairs itself, such as an AVL tree.', 'You only need exact lookups. A hash table is faster.'],
  optimized: 'The code is already short and fast for random keys. The real improvement is a tree that stays low for any order of keys. See the AVL tree and the red-black tree.',
}
