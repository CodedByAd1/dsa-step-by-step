import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A traversal visits every node of a tree exactly once. There are four common orders, and each one is useful for something else.',
  picture: 'Walk around the outside of the tree with your left hand on it. You pass every node on its left, from below and on its right. Preorder writes a name on the first pass, inorder on the second and postorder on the last.',
  how: [
    'Preorder writes the node first, then its left side, then its right side.',
    'Inorder writes the left side, then the node, then the right side. In a search tree this gives the keys in sorted order.',
    'Postorder writes the left side, then the right side, and the node last. Children always come before their parent.',
    'Level order goes from top to bottom, and from left to right on each level. It uses a queue. The other three use a stack, or recursion.',
  ],
  cost: [
    { name: 'Any traversal', value: 'O(n)', why: 'Every node is visited once.' },
    { name: 'Space, the first three', value: 'O(h)', why: 'h is the height. The stack holds the nodes between the root and the current one.' },
    { name: 'Space, level order', value: 'O(w)', why: 'w is the number of nodes on the widest level. They wait in the queue.' },
  ],
  use: ['Preorder: to copy or save a tree.', 'Inorder: to list a search tree in sorted order.', 'Postorder: to delete a tree, or to work out an expression tree.', 'Level order: to find the node that is nearest to the root.'],
  avoid: ['You look for one key in a search tree. A search visits only one node on each level.', 'The tree is very deep and you use recursion. The call stack can run out, so use the optimized version.'],
  optimized: 'All four orders must visit every node, so O(n) cannot be beaten. The optimized version keeps its own stack in place of recursion. So a tree with a million levels cannot use up the call stack.',
}
