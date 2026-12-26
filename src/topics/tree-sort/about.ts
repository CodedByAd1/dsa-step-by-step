import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Put every number in a binary search tree, then read the tree from left to right.',
  picture: 'In a family of folders, you put smaller numbers in the left folder and larger ones in the right folder, at every level. When you later open the folders from left to right, everything comes out in order.',
  how: [
    'Start with an empty tree. The first number becomes the root.',
    'For each new number, start at the root. Go left if it is less, and right if it is not, until you find an empty place.',
    'When all numbers are in the tree, walk it in order: left side first, then the node, then the right side.',
    'Write each number down as you visit it. They come out sorted.',
  ],
  cost: [
    { name: 'Best time', value: 'O(n log n)', why: 'The tree is evenly filled, so it has about log n levels.' },
    { name: 'Average time', value: 'O(n log n)', why: 'Numbers in random order give a fairly even tree.' },
    { name: 'Worst time', value: 'O(n²)', why: 'A sorted list gives a tree that is one long chain. Try “Nearly sorted” to see it.' },
    { name: 'Extra space', value: 'O(n)', why: 'The tree needs one node for each number.' },
  ],
  use: ['You also need to search, insert and delete later. The tree is then already there.', 'Numbers arrive one at a time.'],
  avoid: ['You only want to sort once. Merge sort does less work with memory.', 'The input may already be sorted, unless the tree balances itself.'],
  optimized: 'There is no separate version. To make the worst case O(n log n), use a tree that balances itself, such as the AVL tree on this site.',
}
