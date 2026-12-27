import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'One heap that gives out both the smallest and the largest key. Its levels take turns: a min level, then a max level.',
  picture: 'A family tree in which the generations take turns. The first one is younger than everyone below it, the next is older than everyone below it, and so on. The youngest is at the top, and the oldest is right below.',
  how: [
    'The root is on a min level, its children are on a max level, and so on. A key on a min level is the smallest of everything below it. A key on a max level, shown with a ring, is the largest.',
    'So the smallest key is the root, and the largest is one of its two children.',
    'Insert: put the key at the end of the list and compare it with its parent, to see which kind of level it belongs on. Then it climbs two levels at a time, over grandparents.',
    'Remove the smallest: move the last key to the root. Swap it with the smallest of its children and grandchildren. If it is now larger than its new parent, swap those two as well. Go on from there.',
    'Remove the largest: the same from the larger child of the root, with every comparison turned around.',
  ],
  cost: [
    { name: 'Smallest and largest', value: 'O(1)', why: 'They are at the root and right below it.' },
    { name: 'Insert', value: 'O(log n)', why: 'The key climbs two levels at a time, with one comparison for each climb.' },
    { name: 'Remove either end', value: 'O(log n)', why: 'The key goes down two levels at a time, past up to 6 children and grandchildren.' },
    { name: 'Building', value: 'O(n)', why: 'It can be built from the bottom up, like an ordinary heap.' },
    { name: 'Space', value: 'O(n)', why: 'Only the keys.' },
  ],
  use: ['You need both ends, such as a waiting list that serves the most urgent job and drops the least urgent one when it is full.', 'You want this without storing any links.'],
  avoid: ['You only need one end. An ordinary heap is simpler and faster.', 'You also need to search. A balanced search tree gives both ends in O(log n).'],
  optimized: 'The readable version already does every operation in O(log n) in one list, so there is no separate optimized version.',
}
