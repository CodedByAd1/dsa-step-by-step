import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Put tasks into an order so that each one comes after everything it depends on. Always take a task that waits for nothing.',
  picture: 'Getting dressed: socks before shoes, shirt before jacket. Put on anything that waits for nothing. That may free the next piece.',
  how: [
    'Count the arrows that point at each node.',
    'Put every node with the count 0 into a queue. Nothing has to come before it.',
    'Take a node from the queue. It is next in the order.',
    'Remove its arrows. Each node whose count drops to 0 goes into the queue.',
    'If nodes are left over at the end, they wait for each other in a cycle.',
  ],
  cost: [
    { name: 'Time', value: 'O(V + E)', why: 'V is the number of nodes and E the number of edges. Each node leaves the queue once, and each edge is removed once.' },
    { name: 'Space', value: 'O(V)', why: 'A count for each node, and the queue.' },
  ],
  use: [
    'Courses with prerequisites, or programs that must be built in order.',
    'You want to know which tasks can run at the same time: all that are in the queue together.',
  ],
  avoid: [
    'The graph has a cycle. The method notices it, but there is no order to find.',
  ],
  optimized: 'Every edge is touched only once, so it cannot be faster. If you want the first order in the alphabet, use a heap instead of the queue.',
}
