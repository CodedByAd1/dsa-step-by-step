import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'The mirror image of a min heap: no parent is smaller than its children, so the largest key is always at the root.',
  picture: 'A knockout cup drawn as a tree. The winner of each match stands above the loser, so the best team of all stands at the top.',
  how: [
    'The tree is filled level by level and lives in a list. The children of position i are at 2i + 1 and 2i + 2.',
    'Insert: put the key at the end of the list. While it is larger than its parent, swap the two.',
    'Remove the largest: take the root out and move the last key there. While a child is larger, swap it with its larger child.',
    'Raise a key: write the larger number, then move it up in the same way as a new key.',
  ],
  cost: [
    { name: 'Look at the largest', value: 'O(1)', why: 'It is always at the root.' },
    { name: 'Insert, raise a key', value: 'O(log n)', why: 'The key goes up at most one step for each level.' },
    { name: 'Remove largest', value: 'O(log n)', why: 'The key goes down at most one step for each level, with 2 comparisons on each.' },
    { name: 'Find the smallest', value: 'O(n)', why: 'It is in one of the leaves, and half of all keys are leaves.' },
    { name: 'Space', value: 'O(n)', why: 'Only the keys. No links are stored.' },
  ],
  use: ['You always need the largest item next, such as the highest bid.', 'You sort a list in place. Heap sort uses a max heap.', 'You keep the k smallest items seen so far, with the largest of them ready to be thrown out.'],
  avoid: ['You need the smallest key as well. Use a min-max heap or a deap.', 'You need to search for keys. Use a search tree.'],
  optimized: 'There is no separate optimized version. The faster programs on the page of the min heap work here too, if every comparison is turned around.',
}
