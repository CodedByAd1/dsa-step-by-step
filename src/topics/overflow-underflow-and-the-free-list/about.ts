import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Memory has a fixed number of cells. The unused ones form a list of their own, the free list, and new nodes are taken from it.',
  picture: 'A cloakroom has six hooks. Free hooks have a tag on them. To hang up a coat you take a tagged hook, and when the coat leaves, the tag goes back on. If no tag is left, the next coat must be refused.',
  how: [
    'Each memory cell has two parts: info, which holds a value, and link, which holds the address of another cell.',
    'start is the address of the first node of the list. avail is the address of the first free cell.',
    'To insert, take the cell at avail, write the value in it, and join it to the list. If avail is null, no cell is free. That is overflow.',
    'To delete, take the node out of the list and put its cell at the front of the free list. If start is null, there is nothing to delete. That is underflow.',
  ],
  cost: [
    { name: 'Take a free cell', value: 'O(1)', why: 'It is always the one at avail.' },
    { name: 'Give a cell back', value: 'O(1)', why: 'It goes to the front of the free list.' },
    { name: 'Insert or delete first', value: 'O(1)', why: 'Only a few links change.' },
    { name: 'Delete a key', value: 'O(n)', why: 'The key has to be found first.' },
    { name: 'Space', value: 'O(m)', why: 'm is the number of cells. They are set aside from the start.' },
  ],
  use: ['A language without pointers, where two arrays do the same job.', 'Programs that make and drop many nodes of one size. Reusing cells is quicker than asking for memory each time.'],
  avoid: ['You cannot tell how many nodes you will need. Ordinary nodes take memory as they go.', 'Your language already cleans up unused memory, and speed is not a problem.'],
  optimized: 'There is no separate version. Taking a cell and giving it back already cost one or two steps each.',
}
