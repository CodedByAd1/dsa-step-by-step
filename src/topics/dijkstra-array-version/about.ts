import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Find the shortest path from one place to every other place by always finishing the closest one first. Here the closest one is found by looking through a simple array.',
  picture: 'You keep a list of towns with the best distance known for each. Every time, you read the whole list, choose the nearest open town, and check the roads that start there.',
  how: [
    'Give the start a distance of 0 and every other node a distance of infinity.',
    'Look through all nodes, and take the unfinished one with the smallest distance. It is now finished.',
    'Check each of its edges. If going this way is shorter, write down the new distance.',
    'Repeat until no unfinished node can be reached.',
  ],
  cost: [
    { name: 'Time', value: 'O(V²)', why: 'For each of the V nodes, all V places of the array are read. The edges add only O(E), which is never more.' },
    { name: 'Space', value: 'O(V)', why: 'The distances and the marks.' },
  ],
  use: [
    'Nearly every pair of nodes is joined. Then O(V²) is better than O(E log V) with a heap.',
    'The graph is small, and you want short and simple code.',
  ],
  avoid: [
    'The graph is large and has few edges, such as a road map. Use the version with a heap.',
    'Some lengths are negative. The answer can be wrong, so use Bellman-Ford.',
  ],
  optimized: 'The optimized version uses a heap to find the closest node. It has a page of its own, and you can compare the two side by side.',
}
