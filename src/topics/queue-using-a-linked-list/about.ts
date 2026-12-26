import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A queue made of linked nodes. Values join at the last node and leave from the first.',
  picture: 'Each person in a line remembers only who is behind them. The first one leaves and tells you who is next. A newcomer taps the last person on the shoulder and stands behind them.',
  how: [
    'front points at the first node and rear at the last. Both are null when the queue is empty.',
    'Enqueue makes a node, points the old last node at it, and moves rear to it.',
    'Dequeue moves front to the next node, and frees the old one.',
    'If the last value leaves, front becomes null, and rear must become null as well. Forgetting this is a common mistake.',
  ],
  cost: [
    { name: 'Enqueue', value: 'O(1)', why: 'rear leads straight to the end, so there is no walk.' },
    { name: 'Dequeue', value: 'O(1)', why: 'front moves one node on.' },
    { name: 'Peek', value: 'O(1)', why: 'front leads straight to the value.' },
    { name: 'Space', value: 'O(n)', why: 'Only as much as is in use, but each value needs a link beside it.' },
  ],
  use: ['You cannot tell how long the queue will get.', 'Values come and go for a long time. No place is ever lost.'],
  avoid: ['You know the largest size. A circular queue is faster, because its values lie side by side.', 'Values must leave in order of importance. That is a priority queue.'],
  optimized: 'There is no separate version, because each operation already takes a fixed number of steps.',
}
