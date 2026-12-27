import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A heap is ordered from top to bottom, and a search tree from left to right.',
  picture: 'A heap is a hospital waiting room: everyone knows who is next, but not who comes tenth. A search tree is a dictionary: every word has its place, so you can find any of them.',
  how: [
    'Heap: no parent is larger than its children. Left and right mean nothing, so a key can be on any side.',
    'Search tree: smaller keys are on the left, and larger ones on the right. So each comparison rules out one whole side.',
    'Insert a key and watch both. In the heap it starts at the bottom and climbs. In the tree it starts at the root and goes down.',
    'Search for a key. The heap must look at one key after the other, and the tree walks down a single path.',
    'Insert 1, 2, 3, 4, 5 and so on. The heap stays low, because it has no gaps. This simple search tree becomes a chain. An AVL or red-black tree would stay low.',
  ],
  cost: [
    { name: 'See the smallest', value: 'O(1) or O(h)', why: 'The heap has it at the root. The tree has to go left all the way down its height h.' },
    { name: 'Insert', value: 'O(log n) or O(h)', why: 'With random keys, a heap needs only a few comparisons on average, and a tree about 2 ln n.' },
    { name: 'Remove smallest', value: 'O(log n) or O(h)', why: 'Both walk along one path.' },
    { name: 'Search for a key', value: 'O(n) or O(h)', why: 'This is the great strength of the search tree.' },
    { name: 'Height h', value: 'log n up to n', why: 'It depends on the order of the keys. A balanced tree keeps it at O(log n).' },
    { name: 'List in order', value: 'O(n log n), O(n)', why: 'The heap has to remove them all. The tree just walks from left to right.' },
  ],
  use: ['Heap: you only ever need the smallest key, as in a priority queue.', 'Search tree: you need to find keys, list them in order, or ask for the next larger one.'],
  avoid: ['Heap: do not use it to search.', 'Search tree: do not use a simple one for keys that arrive in order. Use a balanced one.'],
  optimized: 'This page is about the difference between the two, so there is no separate optimized version. The pages of the min heap and the AVL tree have fast ones.',
}
