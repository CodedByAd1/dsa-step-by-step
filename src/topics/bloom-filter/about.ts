import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A row of bits that remembers which keys were added, without storing them. It can say yes by mistake, but never no.',
  picture: 'Everyone who enters a hall switches on three lamps chosen by their name. If one of your lamps is dark, you were certainly not there. If all are lit, you probably were, but others may have lit them.',
  how: [
    'Start with a row of bits that are all 0.',
    'To add a key, let several hash functions give places, and set these bits to 1.',
    'To check a key, look at the same places.',
    'If one bit is 0, the key was never added.',
    'If all are 1, it was probably added. Other keys may have set these bits. This mistake is called a false positive.',
  ],
  cost: [
    { name: 'Add', value: 'O(k)', why: 'k is the number of hash functions, such as 3.' },
    { name: 'Check', value: 'O(k)', why: 'It can stop at the first 0.' },
    { name: 'Space', value: 'O(n)', why: 'About 10 bits for each key give 1 mistake in 100, however long the keys are.' },
    { name: 'Mistakes', value: '(1 - e^(-kn/m))^k', why: 'This is the chance of a wrong yes, with n keys in m bits.' },
  ],
  use: ['A quick test saves a slow search, for example before reading a disk.', 'There are very many keys and little memory. Browsers have used it for lists of dangerous websites.'],
  avoid: ['A wrong yes is not allowed.', 'Keys must be deleted. Setting a bit back to 0 could remove other keys too.'],
  optimized: 'It works out the best size and the best number of hash functions for your number of keys. It packs the bits together, 8 in a byte in Python and 64 in a number in C++, and makes all places from two good hash values.',
}
