import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Find the shortest path from one place to every other place by always finishing the closest one first.',
  picture: 'Pour water at the starting point and let it run along every road at the same speed. It reaches the nearest town first, and the moment it reaches a town is that town’s shortest distance.',
  how: [
    'Give the start a distance of 0 and every other node a distance of infinity.',
    'Take the entry with the smallest distance out of the heap. That node is now finished.',
    'Check each of its edges. If going this way is shorter, write down the new distance and put it into the heap.',
    'Repeat until the heap is empty. Skip old entries of nodes that are already finished.',
  ],
  cost: [
    { name: 'Time', value: 'O((V + E) log V)', why: 'V is the number of nodes and E the number of edges. Each edge adds at most one heap entry in each direction.' },
    { name: 'Space', value: 'O(V + E)', why: 'The graph itself, the distances and the heap.' },
  ],
  use: ['Every edge length is 0 or more: road maps, network routing, game maps.', 'You need the distances from one start to many places.'],
  avoid: ['Some lengths are negative. The answer can be wrong, so use Bellman-Ford.', 'All edges have the same length. Breadth-first search is simpler and faster.'],
  optimized: 'The heap is the optimization. Without it, finding the closest node takes a full scan each time, for O(V²) in total.',
}
