import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Walk along the list once and turn every arrow round, so the last node becomes the first.',
  picture: 'In a line, each person points at the one in front. You walk past and tell each of them to point at the person behind instead. Nobody moves, but the line now runs the other way.',
  how: [
    'Keep three names: prev for the part already turned, cur for the node being turned, and next for the rest.',
    'Save the next node first. After the arrow of cur is turned, nothing else leads there.',
    'Point cur at prev. For the first node, prev is null, because it will be the last node.',
    'Move prev and cur on by one, and repeat. When cur is null, prev is the new head.',
  ],
  cost: [
    { name: 'Time', value: 'O(n)', why: 'Each node is visited once, and one link changes in it.' },
    { name: 'Extra space', value: 'O(1)', why: 'Three variables are enough, however long the list is.' },
  ],
  use: ['You need the values in the opposite order and may change the list.', 'As one step of a larger task, such as checking whether a list reads the same both ways.'],
  avoid: ['Something else still needs the old order. Make a copy instead.', 'The list is doubly linked. Then you can simply read it from the tail.'],
  optimized: 'There is no separate version. Every link has to change, so no method can take fewer than n steps, and this one uses only three variables. A recursive version is shorter to write, but it needs O(n) memory for its calls.',
}
