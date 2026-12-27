import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A tree that knows the smallest number of each part. Any range is put together from a few parts.',
  picture: 'In a sports contest, each class finds its fastest runner, then each school, then each town. To find the fastest of three schools, you compare three names, and nobody has to run again.',
  how: [
    'Each box holds the smaller one of the smallest numbers of its two halves. The top box has the smallest number of all.',
    'For a question, begin at the top. A box outside of the range does not count.',
    'If a box lies completely inside, take its number and do not look further down.',
    'If a box is only partly inside, ask both halves and keep the smaller answer.',
    'If a number changes, only the boxes above it are worked out again.',
  ],
  cost: [
    { name: 'Building', value: 'O(n)', why: 'There are about 2n boxes, and each needs one comparison.' },
    { name: 'A question', value: 'O(log n)', why: 'At most four boxes are visited on each level.' },
    { name: 'A change', value: 'O(log n)', why: 'One box on each level.' },
    { name: 'Space', value: 'O(n)', why: 'About 2n boxes.' },
  ],
  use: ['The smallest or largest number of a range, while numbers change.', 'As a part of other algorithms, such as finding common ancestors in a tree.'],
  avoid: ['Numbers that never change. A sparse table needs only two cells for a question.', 'You always need the smallest number of the whole list. A heap is simpler.'],
  optimized: 'Keeps the tree in a list with 2n places and works from the bottom up with a loop. It takes the same number of steps, but each one is much faster.',
}
