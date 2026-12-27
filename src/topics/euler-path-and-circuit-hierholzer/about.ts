import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Find a walk that uses every edge of a graph exactly once, like drawing a figure without lifting the pen.',
  picture: 'A postman wants to go through each street once and never twice. He walks until he is stuck. Then he goes back to the last corner with an unused street and adds a round trip there.',
  how: [
    'Count the edges at each node. If more than two nodes have an odd number, there is no such walk.',
    'Start at an odd node. If there is none, start anywhere.',
    'Walk along unused edges until you are stuck.',
    'Then go back. Each node without an unused edge goes to the front of the final walk.',
    'At a node that still has an unused edge, walk on from there.',
  ],
  cost: [
    { name: 'Time', value: 'O(V + E)', why: 'V is the number of nodes and E the number of edges. Each edge is walked once, and taken back once.' },
    { name: 'Space', value: 'O(V + E)', why: 'Both walks can hold every edge.' },
  ],
  use: [
    'Routes for post, rubbish collection or street cleaning.',
    'Joining small pieces of text or DNA that overlap.',
  ],
  avoid: [
    'You want to visit every node once. That is a Hamiltonian path, a far harder problem.',
  ],
  optimized: 'The trick is already in the program: used edges are thrown away for good, so no edge is looked at more than twice. A simple search through all edges at each node would take O(E²).',
}
