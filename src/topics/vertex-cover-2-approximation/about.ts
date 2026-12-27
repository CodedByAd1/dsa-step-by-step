import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Find an edge that is not covered yet, and take both of its ends.',
  picture: 'Guards should watch every corridor of a museum. A guard stands at a crossing, and sees all corridors that start there. Walk through the museum. If you find a corridor without a guard, put one at each of its two ends.',
  how: [
    'A vertex cover is a group of nodes that touches every edge. The smallest one is hard to find.',
    'Look at the edges one after the other. If an edge has an end in the cover, go on.',
    'Otherwise put both ends into the cover.',
    'The edges chosen in this way share no node. So even the best cover needs a different node for each of them.',
    'We take two nodes for each. So our cover is at most twice as large as the best one.',
  ],
  cost: [
    { name: 'Time', value: 'O(n + m)', why: 'Each edge is looked at once.' },
    { name: 'Size of the cover', value: 'at most 2 × best', why: 'Two nodes for each chosen edge, and the best cover needs at least one.' },
    { name: 'The best cover, by trying', value: 'O(2ⁿ · m)', why: 'The problem is NP-hard. No quick method is known.' },
  ],
  use: ['A large graph, where a good cover now is better than the best one never.', 'Placing cameras or guards, or choosing servers that watch all connections.'],
  avoid: ['Trees and graphs with two sides. There, the smallest cover can be found quickly.', 'Taking always the node with the most edges sounds smarter, but it can be much worse than twice the best.'],
  optimized: 'There is no separate version. Each edge is looked at only once already.',
}
