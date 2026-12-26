import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Split the list in half until each part is one number, then join the parts back together in order.',
  picture: 'You have two piles of exam papers, each already sorted by roll number. To make one sorted pile, look only at the top paper of each pile and keep taking the smaller one.',
  how: [
    'Split the part in the middle.',
    'Sort the left half and the right half in the same way. One number on its own is already sorted.',
    'Copy both halves out. Compare their front numbers and move the smaller one back.',
    'When one half is empty, move the rest of the other half back as it is.',
  ],
  cost: [
    { name: 'Best time', value: 'O(n log n)', why: 'It always splits and joins everything, even when the list is sorted.' },
    { name: 'Average time', value: 'O(n log n)', why: 'There are about log n levels, and each one moves all n numbers.' },
    { name: 'Worst time', value: 'O(n log n)', why: 'The order of the numbers does not change the amount of splitting.' },
    { name: 'Extra space', value: 'O(n)', why: 'The halves are copied out before they are joined.' },
  ],
  use: ['Equal items must keep their order.', 'You need the same speed for every input.', 'You are sorting a linked list, or files too large for memory.'],
  avoid: ['Memory is tight. Quick sort and heap sort need far less extra space.'],
  optimized: 'Joins parts of 1, 2, 4, 8 and so on without recursion, shares one spare list for every merge, copies only the left half, and skips parts that are already in order. A sorted list then takes O(n) time.',
}
