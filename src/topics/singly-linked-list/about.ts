import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A row of separate nodes, where each node holds a value and a link to the next node.',
  picture: 'A treasure hunt works this way. Each clue tells you only where the next clue is. To reach the fifth clue you must follow the first four, but adding a new clue in the middle means changing just one of them.',
  how: [
    'A variable called head points at the first node. The last node points at null, which means nothing comes after it.',
    'To insert, make a new node, point it at the node that will follow it, and then point the node before it at the new one.',
    'To delete, point the node before it at the node after it. The list then skips the deleted node.',
    'To find a key or a position, start at head and follow the links one by one.',
  ],
  cost: [
    { name: 'Insert or delete first', value: 'O(1)', why: 'Only head and one link change.' },
    { name: 'Insert or delete last', value: 'O(n)', why: 'Only head is known, so you must walk to the end first.' },
    { name: 'Insert at, delete key', value: 'O(n)', why: 'Changing the links is quick, but finding the place takes a walk.' },
    { name: 'Search', value: 'O(n)', why: 'The key may be in the last node, or not there at all.' },
    { name: 'Space', value: 'O(n)', why: 'Each node holds one extra link besides its value.' },
  ],
  use: ['You add and remove mostly at the front, as a stack does.', 'You do not know how many values there will be.'],
  avoid: ['You need the value at position i quickly. An array gives it in one step.', 'You need to walk backwards. A doubly linked list can.'],
  optimized: 'The optimized version also remembers the last node and the size. Insert last then takes one step, and a bad position is refused without walking. Delete last still needs the walk, because a node cannot see the one before it.',
}
