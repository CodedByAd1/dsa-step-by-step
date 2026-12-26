import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Rewrite A + B as A B +, so that a computer can work it out from left to right without brackets.',
  picture: 'Values walk straight through a gate. Operators have to wait in a side room, and they may leave only when a weaker one comes along. Brackets are a private room with its own door.',
  how: [
    'Read the expression from left to right. A value goes straight to the output.',
    'An operator waits on the stack, because its second value has not been read yet. Before it is pushed, every stronger operator on top goes to the output. So does an equally strong one, because we work from left to right.',
    'The operator ^ is different: A ^ B ^ C means A ^ (B ^ C), so an equal ^ stays on the stack.',
    'An opening bracket is pushed as a marker. A closing bracket sends everything above the marker to the output, and then both brackets are dropped.',
    'At the end, everything left on the stack goes to the output.',
  ],
  cost: [
    { name: 'Time', value: 'O(n)', why: 'Each symbol is pushed and popped at most once.' },
    { name: 'Space', value: 'O(n)', why: 'The stack holds the operators and brackets that wait.' },
  ],
  use: ['Calculators and compilers do this before they work out an expression.', 'You want to store a formula without brackets.'],
  avoid: ['People have to read the result. Infix is easier for us.', 'The language has functions and signs such as -x. Then the method needs more rules.'],
  optimized: 'There is no separate version. Each symbol is handled in a fixed number of steps.',
}
