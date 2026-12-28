import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A search tree that moves every key you use to the root. Keys that you use often stay near the top.',
  picture: 'A pile of papers on a desk. You pull out the one you need and put it back on top. After a while, the papers you need every day are always near the top.',
  how: [
    'Search as in any search tree. Then splay the last node you reached: rotate it up until it is the root.',
    'Look at the node, its parent and its grandparent. If both steps go to the same side (LL or RR), rotate the parent up first, and then the node.',
    'If the steps go to different sides (LR or RL), rotate the node up twice. If there is no grandparent, one rotation is enough.',
    'Rotating the parent first matters. It makes a long way about half as long for all nodes on it.',
  ],
  cost: [
    { name: 'Any operation, average', value: 'O(log n)', why: 'Over many operations. A slow one also makes the tree lower for the next ones.' },
    { name: 'One operation, worst case', value: 'O(n)', why: 'The tree may be a long chain at that moment.' },
    { name: 'Same key again', value: 'O(1)', why: 'It is at the root already.' },
    { name: 'Space', value: 'O(n)', why: 'Nodes need no height, no colour and no size.' },
  ],
  use: ['A few keys are used again and again, as in a cache.', 'You want a simple tree that needs no extra values in its nodes.'],
  avoid: ['Every single operation must be fast. One of them can take O(n).', 'Many threads read the tree at once. Even a search changes it.'],
  optimized: 'Splaying is already the fast way: the average over many operations is O(log n). So there is no separate optimized version.',
}
