import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'An index looks at the last bits of a key. A full bucket is split in two, and the others stay as they are.',
  picture: 'A library sorts cards into drawers by the last digit. When a drawer is full, only its cards are split into two drawers, by one more digit. All other drawers stay closed.',
  how: [
    'Write the key in binary. The index uses the last d bits to find the bucket.',
    'If the bucket has room, put the key in.',
    'If it is full, split it: its keys look at one more bit.',
    'If the index does not look at that many bits yet, double it first. No key moves for this.',
  ],
  cost: [
    { name: 'Search', value: 'O(1)', why: 'One look in the index and one bucket. On a disk that is at most two reads.' },
    { name: 'Insert, average', value: 'O(1)', why: 'A split moves only the keys of one bucket.' },
    { name: 'Doubling the index', value: 'O(2^d)', why: 'Only links are copied, no keys.' },
    { name: 'Extra space', value: 'O(n) usually', why: 'If many keys end in the same bits, the index grows much larger.' },
  ],
  use: ['The table is on a disk, where reading a block is slow. Databases and file systems use it.', 'No insert may stop everything to move all keys.'],
  avoid: ['The table fits in memory. Rehashing is simpler and faster.', 'Many keys end in the same bits. Then mix the bits with a hash function first.'],
  optimized: 'There is none. In real programs a bucket is a whole block on the disk with hundreds of keys, and the bits come from a hash function that mixes the key well.',
}
