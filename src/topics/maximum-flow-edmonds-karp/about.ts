import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Find the maximum flow like Ford-Fulkerson, but always take the path with the fewest edges.',
  picture: 'You send trucks through a city and always choose the route with the fewest streets that still have room. Short routes first means that no street is filled and emptied again too often.',
  how: [
    'Begin with no flow at all.',
    'Use breadth-first search to find the path with the fewest edges that has free space.',
    'Send as much as its narrowest place allows.',
    'Repeat until breadth-first search no longer reaches the sink.',
  ],
  cost: [
    { name: 'Time', value: 'O(V · E²)', why: 'V is the number of nodes and E the number of edges. There are at most O(V · E) paths, and each search takes O(E). The capacities do not matter.' },
    { name: 'Space', value: 'O(V + E)', why: 'The network, the free space and the queue.' },
  ],
  use: [
    'You need the maximum flow, and the capacities may be large.',
    'You want a method that is safe and still easy to write.',
  ],
  avoid: [
    'The network is large. Dinic’s algorithm needs fewer searches.',
  ],
  optimized: 'Choosing the shortest path is the optimization over Ford-Fulkerson. The next step is Dinic’s algorithm, which finds many paths with one search.',
}
