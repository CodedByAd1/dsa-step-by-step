import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A linked list with no end: the last node links back to the first.',
  picture: 'Children stand in a circle and pass a ball to the next child. Nobody is last, so the ball can go round for ever.',
  how: [
    'Keep one variable, tail, that points at the last node. The last node links to the first, so tail.next is the first node.',
    'Both ends are now one step away: tail is the last node and tail.next is the first.',
    'A new node at either end goes between the last node and the first. At the end, tail moves on to it as well.',
    'There is no null to stop at. A walk is over when it comes back to where it started.',
  ],
  cost: [
    { name: 'Insert first or last', value: 'O(1)', why: 'tail gives both ends at once.' },
    { name: 'Delete first', value: 'O(1)', why: 'Only the link of the last node changes.' },
    { name: 'Delete last', value: 'O(n)', why: 'You must walk to the node before it.' },
    { name: 'Search, insert at', value: 'O(n)', why: 'You follow the links one by one.' },
    { name: 'Space', value: 'O(n)', why: 'One link in each node, the same as a singly linked list.' },
  ],
  use: ['Things take turns for ever: players in a game, or programs that share one processor.', 'You need both ends but want only one link in each node.'],
  avoid: ['You do not need the circle. Forgetting to stop gives a loop that never ends.', 'You delete at the end often. A doubly linked list does it in one step.'],
  optimized: 'There is no separate version. Pointing at the last node instead of the first is already the improvement: with head alone, both kinds of insertion at the ends would need a walk.',
}
