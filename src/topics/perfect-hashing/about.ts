import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'For keys that never change: find rules by trying, until no two keys share a place.',
  picture: 'A school gives each pupil a locker for the whole year. Setting up the plan takes a while, but after that nobody ever finds a stranger at their locker.',
  how: [
    'A random rule spreads n keys over n groups.',
    'If the groups are too uneven, choose another rule.',
    'A group with s keys gets a table with s × s places, and a random rule of its own.',
    'If two keys collide there, choose another rule for this group. After about two tries one works.',
    'A search uses the first rule to find the group, and its rule to find the place.',
  ],
  cost: [
    { name: 'Search, worst', value: 'O(1)', why: 'It is always two steps. Nothing collides.' },
    { name: 'Building, expected', value: 'O(n)', why: 'A random rule is good enough at least half of the time.' },
    { name: 'Extra space', value: 'O(n)', why: 'All tables together have fewer than 4n places.' },
  ],
  use: ['The keys are fixed, such as the words of a programming language or the files on a disc.', 'A search must never be slow.'],
  avoid: ['Keys are added often. Use cuckoo hashing or rehashing.'],
  optimized: 'There is none. This is the method of Fredman, Komlós and Szemerédi. Tools for real programs squeeze the tables further, until almost no place is empty.',
}
