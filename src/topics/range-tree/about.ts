import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A tree sorted by x, in which every node also has a list of its points sorted by y.',
  picture: 'A phone book for each town, each region and the whole country. To find the names from K to M in three towns, you open three books, and each is already in the right order.',
  how: [
    'Sort the points by x and build a balanced tree with the points as leaves.',
    'Each node keeps a second list: all points below it, sorted by y.',
    'For a window, go down from the root. If all x of a node are outside, skip it.',
    'If all x of a node are inside, the tree has done its part. Search its list for the lowest y, and read on up to the highest.',
    'If only some x are inside, go on to both children.',
  ],
  cost: [
    { name: 'Building', value: 'O(n log n)', why: 'Sorting once. After that, the lists of two children are merged on each level.' },
    { name: 'A question', value: 'O(log² n + k)', why: 'About log n nodes are used, and each needs a binary search in its list. The k points found are read out.' },
    { name: 'Space', value: 'O(n log n)', why: 'Each point stands in one list on every level.' },
  ],
  use: ['Many questions about points that do not change, when each answer must come quickly.', 'Database questions with two conditions, such as age from 20 to 30 and salary from 40 to 60.'],
  avoid: ['Little memory. A K-D tree or a quadtree needs only one node for each point.', 'Points that come and go often. All the lists would have to be corrected.'],
  optimized: 'There is no separate version. Links from each list to the lists of the children would save all binary searches but the first, and give O(log n + k). This is called fractional cascading.',
}
