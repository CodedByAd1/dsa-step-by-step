import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A pile of values in an array, where you may only add or take at the top. The last one in is the first one out.',
  picture: 'Think of a pile of plates. You put a clean plate on top, and you take the next plate from the top. The plate at the bottom has to wait until all the others are gone.',
  how: [
    'One variable, top, holds the place of the value on top. It is -1 when the stack is empty.',
    'Push adds a value: move top up by one, and write the value there.',
    'Pop takes a value: read the one at top, and move top down by one.',
    'Peek only reads the value on top. Pushing on a full stack is overflow, and popping from an empty one is underflow.',
  ],
  cost: [
    { name: 'Push', value: 'O(1)', why: 'One value is written, and nothing else moves.' },
    { name: 'Pop', value: 'O(1)', why: 'Only top changes.' },
    { name: 'Peek', value: 'O(1)', why: 'top says exactly where to look.' },
    { name: 'Space', value: 'O(size)', why: 'The whole array is set aside from the start, even when the stack is empty.' },
  ],
  use: ['Undo in an editor, going back in a browser, and function calls inside a program.', 'You know the largest size the stack can reach.'],
  avoid: ['You need the oldest value first. That is a queue.', 'You cannot guess the size. Use a linked list, or an array that grows.'],
  optimized: 'There is no separate version, because each operation already takes one step. In real programs, use the ready-made ones: a list in Python, with append and pop, or std::stack in C++. They grow when they are full.',
}
