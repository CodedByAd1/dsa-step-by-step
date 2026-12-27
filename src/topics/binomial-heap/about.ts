import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A row of trees whose sizes are different powers of two. Joining two heaps works like adding two binary numbers.',
  picture: 'Coins of 1, 2, 4 and 8. You never keep two coins of the same value: two of them are traded for one of the next value. So even a large sum needs only a few coins.',
  how: [
    'A binomial tree of degree 0 is one node. Two trees of degree d are linked into one tree of degree d + 1: the larger root goes below the smaller one. So a tree of degree d has exactly 2 to the power d keys.',
    'The heap has at most one tree of each degree. 13 keys are 1101 in binary, so they need trees of 8, 4 and 1 keys.',
    'Merge two heaps: go through the degrees from 0 up. Where two trees have the same degree, link them. This is the carry of an addition.',
    'Insert: merge with a heap of one key.',
    'Remove the smallest: it is one of the roots. Take that tree out. The children of its root are binomial trees too, so merge them with the rest.',
  ],
  cost: [
    { name: 'Look at the smallest', value: 'O(log n)', why: 'There are at most log n + 1 roots to look at. With a pointer to the smallest root it is O(1).' },
    { name: 'Insert', value: 'O(log n)', why: 'In the worst case every tree is linked. Over many inserts in a row the average is only O(1).' },
    { name: 'Remove, merge', value: 'O(log n)', why: 'Each degree needs at most one link.' },
    { name: 'Lower a key', value: 'O(log n)', why: 'A tree of n keys has log n + 1 levels, and the key can climb all of them.' },
    { name: 'Space', value: 'O(n)', why: 'Each key has links to its parent and its children.' },
  ],
  use: ['You often join heaps, and every single operation must be quick.', 'You want to understand Fibonacci heaps. This is the first step.'],
  avoid: ['You never join heaps. A heap in a list is faster and simpler.', 'You lower keys very often.'],
  optimized: 'There is no separate optimized version here. The lazy binomial heap is the faster one when you insert a lot.',
}
