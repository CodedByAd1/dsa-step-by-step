import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A lazy binomial heap that can also lower a key in O(1). It cuts the node off, and does not move it up step by step.',
  picture: 'Someone in a company becomes too good for their boss. They do not climb the ladder, but leave at once with their team and start a firm of their own. A boss who loses two people this way has to leave too.',
  how: [
    'The heap is a row of trees and a pointer to the smallest root. The number above each root is its degree: how many children it has.',
    'Insert: add a tree of one node to the row. Nothing is linked.',
    'Remove the smallest: its children join the row. Then link trees of the same degree until all degrees are different, and find the new smallest root.',
    'Lower a key: if it is now smaller than its parent, cut it off with everything below it. It becomes a root.',
    'A parent that loses a child gets a mark, shown as a ring. If it loses a second one, it is cut off too, and so on upwards. So no tree gets too thin.',
  ],
  cost: [
    { name: 'Insert, merge', value: 'O(1)', why: 'They only add trees to the row.' },
    { name: 'Lower a key', value: 'O(1) amortized', why: 'One lowering can cut off many nodes, but each of them was marked by an earlier one.' },
    { name: 'Remove smallest', value: 'O(log n) amortized', why: 'A root with d children has at least as many keys below it as a Fibonacci number, so d is at most about 1.44 log n. That is where the name comes from.' },
    { name: 'One removal', value: 'O(n)', why: 'After n inserts there are n trees to tidy up.' },
    { name: 'Space', value: 'O(n)', why: 'Each key has several links, a degree and a mark.' },
  ],
  use: ['Theory: with it, the algorithms of Dijkstra and Prim take O(E + V log V).', 'Keys are lowered far more often than they are removed, on very large inputs.'],
  avoid: ['Real programs, most of the time. The links cost memory and time, and an ordinary or a pairing heap is usually faster.', 'Every single operation must be quick.'],
  optimized: 'The readable version already has the best possible costs, so there is no separate optimized version. In practice the pairing heap is the faster choice.',
}
