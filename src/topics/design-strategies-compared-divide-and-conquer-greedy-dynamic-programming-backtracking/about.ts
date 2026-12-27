import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'One problem can be solved in many ways. The strategy decides how much work it takes.',
  picture: 'You plan a trip. You can always take the road that looks best now, or try every road and turn back, or split the trip in two, or first note the best way to every town on the map.',
  how: [
    'Divide and conquer cuts the problem into parts, solves each part alone, and joins the answers.',
    'Greedy takes what looks best now, and never changes its mind.',
    'Dynamic programming solves each small problem once, writes the answer down, and looks it up later.',
    'Backtracking tries a choice, goes on, and comes back to try the next one. It gives up a way as soon as it cannot win.',
    'Ask yourself: are the parts independent? Do small problems repeat? Is the choice that looks best now always right?',
  ],
  cost: [
    { name: 'Divide and conquer', value: 'often O(n log n)', why: 'Very good if the parts are independent, as in merge sort. Here they repeat, so the work explodes.' },
    { name: 'Greedy', value: 'often O(n log n)', why: 'Usually one sort and one pass. But you must prove that it is right.' },
    { name: 'Dynamic programming', value: 'O(a · c)', why: 'For amount a and c coins: each amount looks at each coin once.' },
    { name: 'Backtracking', value: 'O(2ⁿ) or more', why: 'It may have to see nearly all ways.' },
  ],
  use: [
    'Divide and conquer: sorting, closest pair of points, fast multiplication.',
    'Greedy: Huffman codes, spanning trees, choosing activities.',
    'Dynamic programming: knapsack, longest common subsequence, shortest paths.',
    'Backtracking: N queens, Sudoku, colouring a map.',
  ],
  avoid: ['Greedy without a proof. With coins 1, 3 and 4 it pays 6 with three coins, but two are enough.', 'Divide and conquer when the same small problems come up again. Write the answers down instead.'],
  optimized: 'There is no optimized version. The code solves the same coin problem with all four strategies.',
}
