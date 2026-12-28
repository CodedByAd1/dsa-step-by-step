import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A search tree that repairs itself after every change, so it never becomes tall and slow.',
  picture: 'Think of a hanging mobile. When one arm gets too heavy, you move the hook to the next piece and it hangs level again. A rotation does this to a tree.',
  how: [
    'Smaller keys go left and larger keys go right, so each comparison rules out one whole side.',
    'Every node has a balance: the height of its left side minus the height of its right side. It must be −1, 0 or +1.',
    'After an insert or delete, walk back up to the root and check the balance of each node.',
    'If a balance reaches +2 or −2, one or two rotations around that node fix it without breaking the order of the keys.',
    'To choose the rotation, take the taller side twice, starting at that node, and note L for left and R for right. LL needs one right rotation, and RR needs one left rotation. LR and RL need two: the first one turns them into LL or RR.',
  ],
  cost: [
    { name: 'Search', value: 'O(log n)', why: 'The height never goes above about 1.44 × log₂ n.' },
    { name: 'Insert', value: 'O(log n)', why: 'One walk down, one walk up, and at most two rotations.' },
    { name: 'Delete', value: 'O(log n)', why: 'The same walks, but rotations may be needed at several levels.' },
    { name: 'Space', value: 'O(n)', why: 'One node for each key, plus its height.' },
  ],
  use: ['You search far more often than you insert or delete.', 'You need the keys in sorted order, or the next larger key.'],
  avoid: ['Inserts and deletes are very frequent. A red-black tree rotates less.', 'You only need exact lookups. A hash table is simpler and usually faster.'],
  optimized: 'The readable version already takes O(log n) for every operation, so there is no separate optimized version.',
}
