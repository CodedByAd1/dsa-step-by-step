import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Turn a whole list into a heap by starting at the bottom, where almost all numbers are and almost nothing has to move.',
  picture: 'Sort out a company from the bottom up. First each small team puts its best person on top, then each department, and at last the whole company. Most people only ever take part in one small match.',
  how: [
    'See the list as a tree. The numbers without children, about half of them, are heaps of one number already.',
    'Go backwards from the last parent to the root.',
    'At each parent, move its number down until no child is larger. Both sides below it are heaps already, so this makes one larger heap.',
    'Why it is fast: half of the numbers cannot move at all, a quarter can move 1 level, an eighth 2 levels, and so on. All these moves together are fewer than n.',
  ],
  cost: [
    { name: 'Time', value: 'O(n)', why: 'There are fewer than n swaps, and at most 2 comparisons for each level a number could go down.' },
    { name: 'Comparisons', value: 'at most 2n', why: 'For numbers in random order it is about 1.9 n.' },
    { name: 'One by one', value: 'O(n log n)', why: 'Inserting the numbers one after the other can cost this much, because half of them may climb all the way up.' },
    { name: 'Extra space', value: 'O(1)', why: 'The heap lives inside the list.' },
  ],
  use: ['All numbers are there from the start, as in heap sort.', 'You join two heaps that live in lists: put both in one list, and build the heap again.'],
  avoid: ['The numbers arrive one at a time and you need the largest in between. Then insert them.'],
  optimized: 'Moves a gap all the way down first, and then the number climbs up from there. Most numbers belong near the bottom, so in a random list this saves about one comparison in eight.',
}
