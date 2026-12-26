import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A circle of nodes with links in both directions. The first and the last node are neighbours.',
  picture: 'Think of friends holding hands round a camp fire. Everyone has a neighbour on each side, so there is no loose end anywhere, and you can go round either way.',
  how: [
    'head points at the first node. The last node is head.prev, so no tail variable is needed.',
    'Every node always has two neighbours. A node alone is its own neighbour on both sides.',
    'To insert, put the new node between two neighbours. That changes four links, and it is the same everywhere in the list.',
    'To delete, join the two neighbours of the node. If it was the first, move head on.',
  ],
  cost: [
    { name: 'Insert first or last', value: 'O(1)', why: 'head and head.prev are both known at once.' },
    { name: 'Delete first or last', value: 'O(1)', why: 'The node leads to both its neighbours.' },
    { name: 'Insert at, delete key', value: 'O(n)', why: 'The change is quick, but finding the place takes a walk.' },
    { name: 'Search', value: 'O(n)', why: 'You may go all the way round.' },
    { name: 'Space', value: 'O(n)', why: 'Two links in each node besides its value.' },
  ],
  use: ['You go round and round in both directions, as when switching between open windows.', 'You want quick changes at both ends with a single variable.'],
  avoid: ['You only move forward. The extra links are wasted.', 'You need the value at position i. An array gives it in one step.'],
  optimized: 'There is no separate version. Every change already takes a fixed number of steps, and only the walk to a key or a position depends on the size of the list.',
}
