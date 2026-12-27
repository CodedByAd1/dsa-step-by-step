import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A heap in which each node has d children and not just 2. The tree is lower, so a key moves over fewer levels.',
  picture: 'A company with 1000 people. If each boss leads 2 people, there are 10 levels. If each boss leads 10, there are only 4. News reaches the top faster, but each boss has more people to listen to.',
  how: [
    'The tree is filled level by level and lives in a list. The children of position i start at d × i + 1. Here d is 4.',
    'Insert: put the key at the end. While it is smaller than its parent, swap the two. This is one comparison for each level.',
    'Remove the smallest: move the last key to the root. Find the smallest of its d children, and swap if that one is smaller. This is d comparisons for each level.',
    'So a large d makes inserting cheaper and removing more expensive. With d = 2 it is the ordinary heap.',
  ],
  cost: [
    { name: 'Look at the smallest', value: 'O(1)', why: 'It is always at the root.' },
    { name: 'Insert, lower a key', value: 'O(log n / log d)', why: 'That is the number of levels, and each costs one comparison.' },
    { name: 'Remove smallest', value: 'O(d log n / log d)', why: 'On each level the smallest of d children has to be found.' },
    { name: 'Space', value: 'O(n)', why: 'Only the keys. No links are stored.' },
  ],
  use: ['Keys are lowered far more often than they are removed, as in the algorithms of Dijkstra and Prim on graphs with many edges.', 'The heap is large. With d = 4 the children lie side by side in memory, so this is often faster than an ordinary heap.'],
  avoid: ['You mostly remove keys and the heap is small. An ordinary heap is simpler and just as good.', 'You often join two heaps.'],
  optimized: 'There is no separate optimized version. Moving a gap, as in the faster program for the min heap, helps here in the same way.',
}
