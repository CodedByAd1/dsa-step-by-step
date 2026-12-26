import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A tree that holds a calculation. The numbers are the leaves, and each operator joins the two parts it works on.',
  picture: 'A company where each manager waits for two reports and then writes one. The people at the bottom have the numbers. The boss at the top gets the final answer.',
  how: [
    'First change the expression into postfix form. Then its brackets and the order of the operators are no longer a problem.',
    'Read the postfix form from left to right. A number becomes a leaf and goes on a stack.',
    'An operator takes two trees from the stack. The first one it takes is its right side, the second one its left side. The new tree goes back on the stack.',
    'At the end one tree is left. To work it out, work out both sides of a node first and then use its operator. That is a postorder walk.',
  ],
  cost: [
    { name: 'Build the tree', value: 'O(n)', why: 'Each symbol goes on the stack once and leaves it once.' },
    { name: 'Work it out', value: 'O(n)', why: 'Each node is worked out once.' },
    { name: 'Space', value: 'O(n)', why: 'One node for each symbol. Brackets need no node.' },
  ],
  use: ['A program must work out the same formula many times with other numbers.', 'You want to change a formula, for example to simplify it. Compilers do this.'],
  avoid: ['You need the answer only once. Working out the postfix form with a stack is enough.', 'The formula never changes. Then simply write it in the code.'],
  optimized: 'Building and working out both take one visit to each symbol, which is the least possible. So there is no separate optimized version.',
}
