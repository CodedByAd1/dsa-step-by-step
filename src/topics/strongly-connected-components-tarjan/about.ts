import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'In a graph with one-way edges, find the groups in which everybody can reach everybody, with a single search.',
  picture: 'You walk through one-way streets and number each crossing. Whenever a street leads back to an earlier crossing, you remember that number. If you cannot get back further than where you stand, the streets behind you form a closed district.',
  how: [
    'Do a depth-first search. Give each node the next number, and put it on a stack.',
    'Remember for each node the lowest number that it can get back to.',
    'When a node is finished and its lowest number is its own number, it closes a group.',
    'Take everything down to this node off the stack. That is one group.',
  ],
  cost: [
    { name: 'Time', value: 'O(V + E)', why: 'V is the number of nodes and E the number of edges. It is one depth-first search.' },
    { name: 'Space', value: 'O(V)', why: 'Two numbers for each node, and the stack.' },
  ],
  use: [
    'You need strongly connected components fast and with little memory.',
    'You want to solve 2-SAT, or shrink a graph to its groups.',
  ],
  avoid: [
    'You want something easier to explain. Kosaraju’s algorithm uses two plain searches.',
  ],
  optimized: 'One search is the best possible, so there is no faster version. For graphs with very long paths, replace the calls by a stack of your own, as on the page for depth-first search.',
}
