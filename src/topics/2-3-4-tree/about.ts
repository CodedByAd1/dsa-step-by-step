import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A search tree whose nodes have 2, 3 or 4 children. All leaves are always on the same level.',
  picture: 'A lift that never carries more than 3 people. When it is full, the middle person gets out one floor higher, and the other two go on in two separate lifts.',
  how: [
    'A node holds 1, 2 or 3 keys, and it has one more child than keys. That is where the name comes from.',
    'To insert, go down to a leaf. On the way, split every full node: its middle key goes up. So the parent of a full node always has room.',
    'The tree only grows at the top, when the root is split. That is why all leaves stay on one level.',
    'To delete, make sure that every node you enter has at least two keys. Borrow one from a neighbour, or join two nodes.',
  ],
  cost: [
    { name: 'Search', value: 'O(log n)', why: 'The height is at most log₂(n + 1), and only half of that if the nodes are full.' },
    { name: 'Insert', value: 'O(log n)', why: 'One way down, with at most one split on each level.' },
    { name: 'Delete', value: 'O(log n)', why: 'One way down, with at most one repair on each level.' },
    { name: 'Space', value: 'O(n)', why: 'Some places in the nodes may be empty.' },
  ],
  use: ['To understand red-black trees. A black node with its red children is one node of a 2-3-4 tree.', 'One way down is enough for insert and delete, which helps when many threads use the tree.'],
  avoid: ['In real programs in memory. A red-black tree does the same with simpler nodes.', 'The data is on a disk. A B-tree with hundreds of keys in a node is much lower.'],
  optimized: 'The readable version already repairs the tree on a single way down and takes O(log n). So there is no separate optimized version.',
}
