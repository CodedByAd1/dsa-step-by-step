import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Find the shortest path to one goal. It works like Dijkstra, but an estimate of the remaining distance pulls the search in the right direction.',
  picture: 'You drive to a city whose tower you can see from far away. You try roads that lead towards the tower first, and take a road that leads away from it only if the others turn out to be longer.',
  how: [
    'For each node, estimate how far it is to the goal. The straight line is a good estimate, because no road is shorter.',
    'Always take the open node with the smallest sum of distance so far + estimate.',
    'Check its edges as in Dijkstra. Write down each shorter distance.',
    'Stop when the goal itself is taken. Its distance is then final.',
  ],
  cost: [
    { name: 'Worst case', value: 'O((V + E) log V)', why: 'If the estimate says nothing, it does the same work as Dijkstra with a heap.' },
    { name: 'Usually', value: 'much less', why: 'The better the estimate, the fewer nodes are looked at. With a perfect one, only the path itself.' },
    { name: 'Space', value: 'O(V)', why: 'Distances and estimates.' },
  ],
  use: [
    'You look for the way to one goal and can estimate the rest: route planners, games, robots, puzzles.',
  ],
  avoid: [
    'You need the distances to all places. Use Dijkstra.',
    'The estimate can be too large. Then the path found may not be the shortest.',
  ],
  optimized: 'The estimate is the optimization. The programs keep the open nodes in a heap, so the best one is found in O(log V).',
}
