import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'In a binary tree, every node has at most two children. Learn the words for its parts and its special shapes.',
  picture: 'A family tree drawn upside down. One person is at the top, lines lead down to the children, and the people at the bottom have no children yet.',
  how: [
    'The root is the node at the top. It has no parent. A leaf is a node with no children.',
    'The level of a node is the number of links between it and the root. The height of the tree is the level of its deepest leaf.',
    'A full tree has no node with exactly one child. A complete tree has every level filled from left to right, and only the end of the last level may be empty.',
    'An extended tree shows every empty place as a square. A tree with n nodes always has n + 1 squares.',
  ],
  cost: [
    { name: 'Count nodes', value: 'O(n)', why: 'Every node is visited once.' },
    { name: 'Height', value: 'O(n)', why: 'The deepest leaf can be anywhere, so every node must be checked.' },
    { name: 'Is it full?', value: 'O(n)', why: 'One look at each node, and it can stop at the first node with one child.' },
    { name: 'Is it complete?', value: 'O(n)', why: 'One pass, level by level.' },
  ],
  use: ['You want to describe a tree in a few exact words.', 'You must know if a tree fits into an array without gaps. Only a complete tree does.'],
  avoid: ['The items have no parent and child relation. Then a list or an array is simpler.', 'Items can have many parents, as friends in a network do. That is a graph.'],
  optimized: 'Each of these questions needs one visit to every node, and no method can do with less. So there is no separate optimized version.',
}
