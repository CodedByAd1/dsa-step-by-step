import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Split the edges of a network into blocks. Inside a block, no single node can be a weak spot.',
  picture: 'Think of a chain of rings that touch at single points. Each ring is a block. You can cut a ring once and it still hangs together, but at the points where two rings touch, the chain can fall apart.',
  how: [
    'Do a depth-first search with numbers and low numbers, as for articulation points.',
    'Put every edge on a stack when you first meet it.',
    'Back at u after visiting v: if v cannot get back past u, a block is complete.',
    'Take all edges down to u–v off the stack. They form one block.',
  ],
  cost: [
    { name: 'Time', value: 'O(V + E)', why: 'V is the number of nodes and E the number of edges. It is one depth-first search, and each edge enters and leaves the stack once.' },
    { name: 'Space', value: 'O(V + E)', why: 'All edges can be on the stack at the same time.' },
  ],
  use: [
    'You need to know which parts of a network stay connected if any one node fails.',
    'You want to test a graph for being planar. That is done block by block.',
  ],
  avoid: [
    'You only want the weak spots. The method for articulation points is shorter.',
  ],
  optimized: 'One search is the best possible. The edges on the stack are the only addition to the method for articulation points.',
}
