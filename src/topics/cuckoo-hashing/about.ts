import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Every key has two possible places. A new key throws out the old one, which goes to its other place.',
  picture: 'A young cuckoo pushes the other eggs out of the nest. Here a key that is pushed out flies to its second nest, and may push out somebody there.',
  how: [
    'There are two tables with two hash functions, so a key has one place in each.',
    'A new key always takes its place in table 1.',
    'If a key lived there, it is thrown out and goes to its place in the other table.',
    'This goes on until somebody finds an empty place.',
    'If it never ends, the keys go round in a circle. Then make larger tables and insert all keys again.',
  ],
  cost: [
    { name: 'Search, worst', value: 'O(1)', why: 'There are only two places to look at.' },
    { name: 'Delete, worst', value: 'O(1)', why: 'Look at two places and empty one. No mark is needed.' },
    { name: 'Insert, average', value: 'O(1)', why: 'This holds while less than half of all places are taken.' },
    { name: 'Extra space', value: 'O(n)', why: 'More than half of the places stay empty.' },
  ],
  use: ['Searching must always be quick, for example in network devices.'],
  avoid: ['Memory is short. Below half full it works well, above that inserts soon fail.', 'Keys are inserted much more often than searched.'],
  optimized: 'There is none. In practice a place often has room for four keys. Then the tables can be over 90% full.',
}
