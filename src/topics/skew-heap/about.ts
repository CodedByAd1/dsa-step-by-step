import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A leftist heap without the ranks. After each merge step the two sides are simply swapped, without any check.',
  picture: 'You always put clean plates on the right pile. If you also turn the whole table round each time, no pile gets too high in the long run, and you never have to count plates.',
  how: [
    'No parent is larger than its children. Nothing else is stored, and the tree can have any shape.',
    'Merge two heaps: the smaller root stays on top, and the other heap is merged into its right side in the same way.',
    'On the way back up, swap the two sides of every node on the way. The side that has just grown is now on the left, where the next merge does not go.',
    'Insert merges with a heap of one key. Remove the smallest takes the root out and merges the two sides.',
  ],
  cost: [
    { name: 'Look at the smallest', value: 'O(1)', why: 'It is always at the root.' },
    { name: 'Merge', value: 'O(log n) amortized', why: 'Insert and remove are one merge each. One merge can be slow, but then it makes the tree better for the next ones. Over many of them the average is O(log n).' },
    { name: 'One merge', value: 'O(n)', why: 'In the worst case the right side is as long as the whole heap.' },
    { name: 'Space', value: 'O(n)', why: 'Two links for each key, and no rank.' },
  ],
  use: ['You often join heaps and want the shortest code.', 'You want to see an amortized cost at work. The splay tree uses the same idea.'],
  avoid: ['Every single operation must be quick. Use a leftist or binomial heap.', 'You never join heaps. A heap in a list is faster.'],
  optimized: 'Merges in one loop from the top down, and swaps the sides on the way. The readable version calls itself once for each node on the way, which can fill the stack when the right side is long.',
}
