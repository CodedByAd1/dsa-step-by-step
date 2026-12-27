import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Remember every answer, and a slow recursion becomes fast.',
  picture: 'You are asked the same hard sum again and again. If you write each answer on a slip of paper, you only have to look it up the next time. That is all dynamic programming is: solve each small problem once, and keep its answer.',
  how: [
    'Plain recursion asks for fib(n - 1) and fib(n - 2). Both ask for the same smaller numbers, so the work grows very fast.',
    'With memory, the recursion stays the same, but each answer is written down. When it is needed again, it is read back. This is called memoization, or top-down.',
    'With a table there is no recursion. Start from fib(0) and fib(1), and fill the cells in order. This is called bottom-up.',
    'Dynamic programming helps when a problem is made of smaller ones, and the same small ones come up many times.',
  ],
  cost: [
    { name: 'Plain recursion', value: 'O(1.62ⁿ)', why: 'Each call makes two more. fib(50) needs about 40 billion calls.' },
    { name: 'With memory', value: 'O(n)', why: 'Each number is worked out only once.' },
    { name: 'Table', value: 'O(n)', why: 'One addition for each cell.' },
    { name: 'Space', value: 'O(n)', why: 'For the memory or the table. Plain recursion also has up to n calls waiting.' },
  ],
  use: ['To understand dynamic programming before the harder topics.', 'Memory: when only some of the small problems are needed.', 'Table: when all of them are needed, or the recursion would go too deep.'],
  avoid: ['Plain recursion, for anything above about 35.'],
  optimized: 'Keeps only the last two numbers, so the extra space is O(1).',
}
