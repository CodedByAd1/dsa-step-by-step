import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A sorted linked list with express lanes above it. A search uses the fast lanes first and gets off close to its goal.',
  picture: 'Express trains and local trains. Take the express as far as you can, change to a slower train, and take the local train for the last stop.',
  how: [
    'Level 1 links every key in sorted order. Each higher level links only some of them, about half of the level below.',
    'To search, start at the head on the highest level. Go right while the next key is smaller. If it is not, go down one level.',
    'To insert, first find the place. Then flip a coin until it shows tails. The number of flips is the height of the new node.',
    'To delete, let the links around the node skip it on each of its levels. No other node has to move, and nothing needs to be balanced.',
  ],
  cost: [
    { name: 'Search, insert, delete', value: 'O(log n) avg', why: 'Each level skips about half of the keys that are left.' },
    { name: 'Worst case', value: 'O(n)', why: 'Only if the coin is extremely unlucky.' },
    { name: 'Space', value: 'O(n)', why: 'About 2 links for each key on average.' },
  ],
  use: ['You want a sorted structure with simple code.', 'Many threads change it at once. An insert touches only a few links nearby.'],
  avoid: ['You need a guarantee and not only very good odds.', 'You need the fastest possible search. Following links all over the memory is slow. A B-tree is better there.'],
  optimized: 'The readable version already takes O(log n) on average, so there is no separate optimized version.',
}
