import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A linked list where every node knows both its neighbours: the next one and the previous one.',
  picture: 'People in a line hold hands on both sides. Anyone can say who is before them and who is after them. When someone leaves, the two neighbours simply join hands.',
  how: [
    'head points at the first node and tail points at the last. The two outer links are null.',
    'To insert, set both links of the new node first, and then point its two neighbours at it.',
    'To delete, point the two neighbours at each other. The node itself says who they are, so no walk is needed to find the one before.',
    'You can walk from head to tail with the next links, or from tail to head with the previous links.',
  ],
  cost: [
    { name: 'Insert or delete first', value: 'O(1)', why: 'head leads straight there.' },
    { name: 'Insert or delete last', value: 'O(1)', why: 'tail leads straight there, and the previous link gives the new last node.' },
    { name: 'Delete a known node', value: 'O(1)', why: 'Its links lead to both neighbours.' },
    { name: 'Search, insert at', value: 'O(n)', why: 'Finding a key or a position still takes a walk.' },
    { name: 'Space', value: 'O(n)', why: 'Each node holds two links besides its value.' },
  ],
  use: ['You add and remove at both ends.', 'You move back and forth, as in a music playlist or a browser history.'],
  avoid: ['Memory is very tight. The second link in every node adds up.', 'You only ever move forward. A singly linked list is simpler.'],
  optimized: 'The optimized version adds one empty node, called a sentinel, that joins both ends. Every real node then always has two neighbours, so the special cases for an empty list, the first node and the last node disappear.',
}
