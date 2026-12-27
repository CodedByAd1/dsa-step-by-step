import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'How do the steps of a program grow when its input grows? O, Ω and Θ give the answer.',
  picture: 'A bicycle starts at once, and a train starts ten minutes later. For a short trip the bicycle wins. For a long trip the train always wins, however late it starts. We only ask who wins on long trips.',
  how: [
    'Count the steps of a program for n items. Call this number f(n).',
    'f(n) = O(g(n)) means: f grows at most as fast as g. There is a factor c so that f(n) ≤ c · g(n) for all large n.',
    'f(n) = Ω(g(n)) means: f grows at least as fast as g. There is a factor c so that f(n) ≥ c · g(n) for all large n.',
    'f(n) = Θ(g(n)) means that both are true. So f and g grow alike.',
    '“Large” means from some number n₀ on. What happens before n₀ does not matter.',
    'To find g, keep only the term that grows fastest, and drop its factor: 2n² + 5n is Θ(n²).',
  ],
  cost: [
    { name: 'O(1), O(log n)', value: 'best', why: 'A million items need about 20 steps with log n, as in binary search.' },
    { name: 'O(n), O(n log n)', value: 'good', why: 'A million items need 1 or 20 million steps, as in good sorting methods.' },
    { name: 'O(n²), O(n³)', value: 'slow', why: 'Twice as many items take 4 or 8 times as long.' },
    { name: 'O(2ⁿ)', value: 'hopeless', why: 'One more item takes twice as long. 60 items are already far too many.' },
  ],
  use: ['Choosing between two methods before writing any code.', 'Guessing how long a program takes if the input is ten times as large.'],
  avoid: ['Small inputs. There, a method with a small factor can win, although it grows faster.', 'Saying “O” when you mean “Θ”. 3n + 10 is also O(n²), but that says little.'],
  optimized: 'There is no optimized version. The code counts the steps of five typical loops, so that you can see how they grow.',
}
