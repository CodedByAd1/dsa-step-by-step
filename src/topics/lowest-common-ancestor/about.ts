import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Finds the lowest node that is above both of two given nodes. It is the place where their ways to the root meet.',
  picture: 'Two cousins look for their closest common relative. Each of them asks parents, then grandparents, and so on, until both name the same person.',
  how: [
    'The depth of a node is the number of links between it and the root.',
    'If one node is deeper, move it up until both have the same depth.',
    'If both are now the same node, that is the answer. One of the two was above the other.',
    'If not, move both up one step at a time. The first node where they meet is the lowest common ancestor.',
  ],
  cost: [
    { name: 'One question, readable', value: 'O(h)', why: 'h is the height of the tree. In a chain that is n.' },
    { name: 'One question, optimized', value: 'O(log n)', why: 'Jumps of 1, 2, 4, 8 and more steps.' },
    { name: 'Preparation', value: 'O(n log n)', why: 'Only for the optimized version: a table with the ancestors 1, 2, 4, 8 and more steps up.' },
  ],
  use: ['You need the distance between two nodes. It is depth(a) + depth(b) − 2 × depth of their common ancestor.', 'You look for the closest common group, such as the folder that holds two files.'],
  avoid: ['The nodes have no links to their parents, and you ask only once. Then one search from the root is enough.', 'The tree changes often. The table of the optimized version would have to be built again.'],
  optimized: 'The optimized version stores, for each node, its ancestors 1, 2, 4, 8 and more steps up. This is called binary lifting. A walk of up to n steps becomes at most 2 × log₂ n jumps.',
}
