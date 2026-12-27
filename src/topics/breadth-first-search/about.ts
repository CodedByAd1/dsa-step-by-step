import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Visit a graph level by level: first the neighbours of the start, then their neighbours, and so on.',
  picture: 'Drop a stone into a pond. The ring reaches everything one metre away first, then everything two metres away. The queue makes the search spread like this ring.',
  how: [
    'Mark the start and put it into a queue.',
    'Take the first node out of the queue.',
    'Mark each neighbour that is not marked yet, and put it at the back of the queue.',
    'Repeat until the queue is empty.',
  ],
  cost: [
    { name: 'Time', value: 'O(V + E)', why: 'V is the number of nodes and E the number of edges. Every node enters the queue once, and each edge is looked at once from each end.' },
    { name: 'Space', value: 'O(V)', why: 'The marks and the queue.' },
  ],
  use: [
    'You need the fewest steps between two places, and every step counts the same.',
    'You look for something close to the start.',
    'It is a part of many other methods, such as Edmonds-Karp and the bipartite check.',
  ],
  avoid: [
    'The edges have different lengths. Use Dijkstra.',
    'The graph is very wide. The queue can become large, and depth-first search may need less memory.',
  ],
  optimized: 'This is already as fast as possible, because every edge has to be looked at once. The queue must remove its first item in O(1). In Python that is why the program uses a deque and not a list.',
}
