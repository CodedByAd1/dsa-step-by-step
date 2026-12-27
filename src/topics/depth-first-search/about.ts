import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Visit a graph by going as deep as possible. Turn back only when there is nowhere new to go.',
  picture: 'Walk through a maze with a ball of thread. Always take a corridor you have not seen. At a dead end, follow the thread back to the last crossing and try the next corridor.',
  how: [
    'Mark the node where you are.',
    'Go to the first neighbour that is not marked, and do the same there.',
    'If there is no such neighbour, go back to the node you came from.',
    'When you are back at the start and nothing is left, the search is over.',
  ],
  cost: [
    { name: 'Time', value: 'O(V + E)', why: 'V is the number of nodes and E the number of edges. Every node is visited once, and each edge is looked at once from each end.' },
    { name: 'Space', value: 'O(V)', why: 'The way back can be as long as the graph has nodes.' },
  ],
  use: [
    'You need to know what can be reached, or the order in which nodes are finished.',
    'It is the base of cycle detection, topological sort, strongly connected components and bridges.',
  ],
  avoid: [
    'You need the shortest way. Depth-first search may take a long detour first.',
  ],
  optimized: 'The short version calls itself, and Python stops after about 1,000 calls. The optimized version keeps its own stack, so long paths are no problem.',
}
