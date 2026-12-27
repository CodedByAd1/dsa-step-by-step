import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A heap made of linked nodes that leans to the left. Two of these heaps can be joined quickly, along their short right sides.',
  picture: 'Two queues at an office are joined into one. The staff only walk along the short side aisle and let people in there. All the long rows on the other side stay as they are.',
  how: [
    'No parent is larger than its children, as in every min heap. But the tree can have any shape, so it is stored with links.',
    'The rank of a node is the number of steps to the right until a place is empty. The number below each node shows it. The left child never has a smaller rank than the right one.',
    'Merge two heaps: the smaller root stays on top, and the other heap is merged into its right side in the same way.',
    'On the way back up, swap the two sides of a node where the left one has the smaller rank.',
    'Everything else is a merge. Insert merges with a heap of one key. Remove the smallest takes the root out and merges the two sides.',
  ],
  cost: [
    { name: 'Look at the smallest', value: 'O(1)', why: 'It is always at the root.' },
    { name: 'Merge', value: 'O(log n)', why: 'It only walks down the right sides. A right side of r nodes needs at least 2 to the power r, minus 1, nodes in the tree.' },
    { name: 'Insert, remove smallest', value: 'O(log n)', why: 'Each is one merge.' },
    { name: 'Height', value: 'up to n', why: 'The left side may be very long, but no operation walks down there.' },
    { name: 'Space', value: 'O(n)', why: 'Two links and a rank for each key.' },
  ],
  use: ['You often join two heaps, and every single operation must be quick.', 'You write in a style where nothing is ever changed in place. Its merge suits that well.'],
  avoid: ['You never join heaps. A heap in a list is faster and smaller.', 'Average speed is enough. A skew heap is simpler, and a pairing heap is faster.'],
  optimized: 'The readable version already merges in O(log n), so there is no separate optimized version. The skew heap does without the ranks.',
}
