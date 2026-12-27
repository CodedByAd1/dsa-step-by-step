import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Put tasks into an order so that each one comes after everything it depends on. Go deep first, and place each task when all that follows it is placed.',
  picture: 'You pack a suitcase from the bottom. What you need last goes in first. Depth-first search finds what comes last, places it, and works its way back to the front.',
  how: [
    'Begin at any node that is not marked, and follow the arrows as deep as you can.',
    'When all arrows out of a node are done, put that node at the front of the order.',
    'Repeat until every node is placed.',
    'If you meet a node that is on your own path, there is a cycle and no order exists.',
  ],
  cost: [
    { name: 'Time', value: 'O(V + E)', why: 'V is the number of nodes and E the number of edges. It is one depth-first search.' },
    { name: 'Space', value: 'O(V)', why: 'The marks, the path and the order.' },
  ],
  use: [
    'Courses with prerequisites, programs that must be built in order, or cells of a spreadsheet.',
    'You need the order for another method, such as shortest paths in a DAG.',
  ],
  avoid: [
    'The graph has a cycle. Then there is no such order.',
    'You want to see which tasks can be done at the same time. Kahn’s algorithm shows that better.',
  ],
  optimized: 'Both methods are as fast as possible. In the programs the nodes are added at the end and the list is turned round once, because adding at the front would be slow.',
}
