import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A binomial heap that puts off its work. Insert only adds a tree to the row, and the next removal tidies everything up.',
  picture: 'You drop letters into a box all week, which takes no time. Only when you need one do you sort the whole box. After that it is in order again.',
  how: [
    'The heap is a row of binomial trees and a pointer to the smallest root. Several trees may have the same degree. The number above each root is its degree.',
    'Insert: add a tree of one node to the row, and move the pointer if the new key is smaller. Nothing is linked.',
    'Merge two heaps: put the two rows behind each other.',
    'Remove the smallest: take out the root that the pointer shows, and add its children to the row. Then tidy up: link trees of the same degree until all degrees are different. At last look through the few roots that are left for the new smallest one.',
  ],
  cost: [
    { name: 'Look at the smallest', value: 'O(1)', why: 'A pointer shows it.' },
    { name: 'Insert, merge', value: 'O(1)', why: 'They only add trees to the row.' },
    { name: 'Remove smallest', value: 'O(log n) amortized', why: 'The inserts before it have saved up for the work. Each link makes the row one tree shorter for good.' },
    { name: 'One removal', value: 'O(n)', why: 'After n inserts there are n trees to tidy up.' },
    { name: 'Lower a key', value: 'O(log n)', why: 'The key climbs in its tree by swaps.' },
  ],
  use: ['You insert or merge much more often than you remove.', 'You want to understand the Fibonacci heap. It is this heap with one more idea.'],
  avoid: ['Every single operation must be quick. A removal can take O(n).', 'You lower keys very often. Use a Fibonacci or pairing heap.'],
  optimized: 'The readable version already inserts in O(1), so there is no separate optimized version. Lowering a key works as in the program of the binomial heap.',
}
