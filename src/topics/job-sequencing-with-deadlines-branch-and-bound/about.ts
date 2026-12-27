import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Choose the jobs that lose the least profit, and drop every choice that already lost too much.',
  picture: 'You pack for a flight and must leave some things at home. Once you know a way to leave out things worth only 60 rupees, you need not think about any choice that begins by leaving out something worth 100.',
  how: [
    'Sort the jobs by profit, the highest first.',
    'Each node of the tree decides about one more job: do it, or leave it out. If you leave it out, its profit is lost.',
    'Close a node if its jobs cannot all be done by their deadlines.',
    'For each node, also compute what would be lost if all later jobs were left out too. The smallest such number is the best so far.',
    'Always go on with the open node that has lost the least. Close the nodes that have lost as much as the best or more.',
  ],
  cost: [
    { name: 'Worst time', value: 'O(2ⁿ × n log n)', why: 'If no node can be closed, all choices are looked at, and each time the deadlines are sorted and checked.' },
    { name: 'Usual time', value: 'much less', why: 'Most nodes are closed near the top of the tree.' },
    { name: 'Space', value: 'O(2ⁿ)', why: 'All open nodes are kept. In practice there are far fewer.' },
  ],
  use: ['Jobs that take different times. Then the greedy method can be wrong, and branch and bound still works.', 'Learning branch and bound with an example that is easy to check.'],
  avoid: ['All jobs take one hour, as here. The greedy method finds the best choice too, and much faster.'],
  optimized: 'There is no separate version. For jobs of one hour each, the faster program is the greedy one.',
}
