import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A recursive function calls itself with a smaller problem. The computer keeps the waiting calls on a pile, the call stack.',
  picture: 'You ask a friend for 5!. They know it is 5 × 4!, so they ask the next friend for 4!, and wait. The last friend knows that 1! is 1 and answers. Then the answers travel back, and each friend does one multiplication.',
  how: [
    'Base case: 0! and 1! are 1. No new call is needed.',
    'Any other case: n! = n × (n − 1)!. So call the function with n − 1.',
    'A call that waits for an answer stays on the call stack. The new call lies on top of it.',
    'When the base case is reached, the pile shrinks again. Each call takes the answer from above and finishes its own multiplication.',
  ],
  cost: [
    { name: 'Time', value: 'O(n)', why: 'One call and one multiplication for each number from n down to 1.' },
    { name: 'Space', value: 'O(n)', why: 'At the deepest point, n calls wait on the call stack.' },
  ],
  use: ['Problems that contain a smaller copy of themselves: trees, folders inside folders, merge sort.', 'Seeing how function calls work in every language.'],
  avoid: ['The recursion gets very deep. Python stops after about 1000 waiting calls.', 'A simple loop does the same, as it does here.'],
  optimized: 'Uses a loop. It makes the same multiplications, but no call has to wait, so the space drops from O(n) to O(1).',
}
