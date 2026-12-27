import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Find a round trip that visits every node of a graph exactly once.',
  picture: 'A bus driver wants to stop once in every village and be home in the evening, without driving through any village twice. If the bus gets stuck, the driver goes back to the last crossing and takes another road.',
  how: [
    'Begin at any node. The round trip passes through all of them, so it does not matter which one.',
    'Go on to a neighbour that was not visited yet.',
    'If there is none, go back one node and try its next neighbour.',
    'When all nodes are on the way, an edge must lead back to the start. If there is none, go back too.',
  ],
  cost: [
    { name: 'Time', value: 'O(n!)', why: 'In the worst case all orders of the nodes are tried. No fast method is known: the problem is NP-complete.' },
    { name: 'Space', value: 'O(n)', why: 'The way so far, and a mark for each node.' },
  ],
  use: ['Planning tours in which every stop is visited once.', 'Learning the difference to an Euler circuit, which uses every edge once and is easy to find.'],
  avoid: ['More than about 30 nodes, unless the graph has some special form.'],
  optimized: 'There is no separate version. It helps to look first for a node with fewer than two edges. If there is one, no round trip exists.',
}
