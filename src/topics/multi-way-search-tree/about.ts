import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A search tree in which one node can hold several keys. A node with 3 keys has 4 links, so each step chooses between 4 ways in place of 2.',
  picture: 'Signs in a large shop. A sign says “A to F, G to M, N to S, T to Z”. One look is enough to choose one of four ways.',
  how: [
    'The keys in a node are in sorted order. Between two keys there is a link to all the keys that lie between them.',
    'To search, find the key in the node, or take the link where it belongs.',
    'To insert, go down until the link is null. If that node still has room, the key goes in. If not, a new node hangs on that link.',
    'Nothing keeps the tree level. Keys in sorted order still make a long chain of nodes. The 2-3-4 tree and the B-tree solve this.',
  ],
  cost: [
    { name: 'Search, insert, delete', value: 'O(log n) avg', why: 'If the keys arrive in random order.' },
    { name: 'Worst case', value: 'O(n)', why: 'With sorted keys, the tree becomes a chain.' },
    { name: 'Work in one node', value: 'O(m)', why: 'm is the most links in a node. Here it is 4.' },
    { name: 'Space', value: 'O(n)', why: 'Many places and links in the nodes may be empty.' },
  ],
  use: ['To understand B-trees. This is the idea behind them, without the balancing.', 'Reading a node is slow, but comparing the keys inside it is fast.'],
  avoid: ['In real programs. Use a B-tree, which has the same nodes and always stays level.', 'All data fits in memory and the keys arrive in random order. A binary search tree is simpler.'],
  optimized: 'The improvement is a rule that keeps the tree level. That gives a different structure, the B-tree, so there is no separate optimized version here.',
}
