import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A min heap and a max heap side by side in one list. The name is short for double-ended heap.',
  picture: 'Two teams stand in the same formation, face to face. The left team has its smallest player in front, the right team its largest. And no player on the left is larger than the one opposite.',
  how: [
    'Position 0 stays empty. The min heap hangs below position 1, and the max heap, shown with rings, below position 2.',
    'Each place on the left has a partner in the same place on the right. If that place is still empty, the partner is the parent of it. The key on the left is never larger than its partner.',
    'Insert: put the key at the end of the list. Compare it with its partner, and swap the two if they are the wrong way round. Then the key climbs in the heap where it is now.',
    'Remove the smallest: take the root of the min heap out. Move the smaller child up again and again, until the empty place has no children. Put the last key of the list there, and go on as in insert.',
    'Remove the largest: the same in the max heap.',
  ],
  cost: [
    { name: 'Smallest and largest', value: 'O(1)', why: 'They are the roots of the two heaps.' },
    { name: 'Insert', value: 'O(log n)', why: 'One look at the partner, then one comparison for each level.' },
    { name: 'Remove either end', value: 'O(log n)', why: 'The empty place goes down one heap, and then a key climbs up.' },
    { name: 'Building', value: 'O(n)', why: 'It can be built from the bottom up.' },
    { name: 'Space', value: 'O(n)', why: 'Only the keys, and one empty place.' },
  ],
  use: ['You need both the smallest and the largest key, and want to store no links.', 'You compare it with a min-max heap. Both have the same costs, but here each half is an ordinary heap.'],
  avoid: ['You only need one end. An ordinary heap is simpler.', 'You also need to search. Use a balanced search tree.'],
  optimized: 'The readable version already does every operation in O(log n) in one list, so there is no separate optimized version.',
}
