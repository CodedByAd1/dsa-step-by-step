import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A search tree with many keys in each node. It is wide and very low, and all its leaves are on the same level.',
  picture: 'A library with a sign at the door, a sign at each shelf, and the books behind it. Three looks are enough to find one book among thousands.',
  how: [
    'The degree, also called the order, is the most links a node may have. With degree 5, a node has at most 4 keys, and every node except the root has at least 2. Choose 3 to 6 and watch the tree get lower.',
    'To insert, put the key in its leaf. If the leaf now has too many keys, split it into two nodes, and move the middle key up. The parent may then be too full as well, and so on.',
    'The tree gets higher only when the root is split. So all leaves stay on one level.',
    'To delete, take the key out of a leaf. If a node has too few keys, borrow one from a neighbour through the parent. If no neighbour can spare one, join two nodes.',
  ],
  cost: [
    { name: 'Search', value: 'O(log n)', why: 'Real B-trees have hundreds of keys in a node, so 3 or 4 levels are enough for millions of keys.' },
    { name: 'Insert, delete', value: 'O(log n)', why: 'One way down, and at most one split, borrow or join on each level on the way back.' },
    { name: 'Disk reads', value: 'O(logₘ n)', why: 'm is the degree. One node is one block of the disk.' },
    { name: 'Space', value: 'O(n)', why: 'Every node except the root is at least half full.' },
  ],
  use: ['The data is on a disk or an SSD, where reading one block costs far more than comparing keys. File systems and databases do this.', 'There are too many keys for the memory.'],
  avoid: ['A small set of keys in memory. A binary tree is simpler.', 'You mostly read long ranges of keys. A B+ tree is better for that.'],
  optimized: 'The readable version has the best possible number of steps. Real systems use the same steps with much larger nodes, so there is no separate optimized version.',
}
