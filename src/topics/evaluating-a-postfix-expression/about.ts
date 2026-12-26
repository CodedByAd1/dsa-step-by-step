import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Work out a postfix expression in one walk from left to right, with a stack for the numbers that wait.',
  picture: 'You keep number cards in a pile. When an operator comes, take the top two cards, do the sum, and put a card with the result back on the pile.',
  how: [
    'Read a number: push it.',
    'Read an operator: pop two numbers. The first one popped is the second value, so 8 2 - means 8 - 2, and not 2 - 8.',
    'Push the result. It may be a value for a later operator.',
    'At the end, exactly one number is on the stack. That is the answer.',
  ],
  cost: [
    { name: 'Time', value: 'O(n)', why: 'Each symbol is read once, and each operator does one calculation.' },
    { name: 'Space', value: 'O(n)', why: 'If all the numbers come first, they all wait on the stack.' },
  ],
  use: ['Calculators and compilers work this way after changing infix to postfix.', 'Small machines that have a stack and few registers.'],
  avoid: ['The expression still has brackets. Change it to postfix first.', 'It may have mistakes in it. Then check that each operator finds two numbers.'],
  optimized: 'There is no separate version. Every symbol must be read, and each one takes a fixed number of steps.',
}
