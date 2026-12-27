import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A function that calls itself twice. The calls form a tree, and the computer walks through it one branch at a time.',
  picture: 'You explore a cave where each path splits in two. You always take the left path first, down to its end. Then you go back to the last fork and try the right path. Your way back to the entrance is the call stack.',
  how: [
    'Base cases: fib(0) is 0 and fib(1) is 1.',
    'Any other number is the sum of the two before it, so the function calls itself twice.',
    'The two calls do not run at the same time. The second starts only when the first, with everything below it, is finished.',
    'The call stack holds only the path from the top to the running call. That is why it stays short although the tree is large.',
  ],
  cost: [
    { name: 'Time', value: 'O(1.62ⁿ)', why: 'The tree of calls grows by about 62% with each step of n.' },
    { name: 'Space', value: 'O(n)', why: 'The stack is never higher than the tree, which has n levels.' },
  ],
  use: ['Learning in which order recursive calls run. Trees are walked in the same way.', 'As the standard example of work that is done again and again.'],
  avoid: ['n is larger than about 35. Many calls repeat the same work, and it takes forever.', 'You want speed. The page about Fibonacci in three ways shows how a memory or a table saves almost all the calls.'],
  optimized: 'Uses a loop that remembers only the last two numbers. The time drops to O(n), and no call has to wait.',
}
