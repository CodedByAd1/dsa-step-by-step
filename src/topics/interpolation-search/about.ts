import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'In a sorted list, guess the place from the size of the number.',
  picture: 'You look for Sharma in a phone book. You do not open it in the middle, but far towards the end, because S comes late in the alphabet.',
  how: [
    'Look at the first and the last number of the part that is left.',
    'If the wanted number is not between them, it is not in the list.',
    'Work out how far it is from the first to the last number, and go equally far in the positions.',
    'If the guess is too small, go on to its right. If it is too large, go on to its left.',
  ],
  cost: [
    { name: 'Best time', value: 'O(1)', why: 'The first guess is right.' },
    { name: 'Average time', value: 'O(log log n)', why: 'This holds if the numbers are spread evenly.' },
    { name: 'Worst time', value: 'O(n)', why: 'If the numbers grow very unevenly, such as 1, 2, 4, 8, each guess may rule out only one.' },
    { name: 'Extra space', value: 'O(1)', why: 'Only a few positions are stored.' },
  ],
  use: ['The list is long, sorted, and spread evenly, such as roll numbers.', 'Reading a number is slow, for example from a disk.'],
  avoid: ['The numbers are spread unevenly. Then binary search is the safe choice.', 'The list is short. Each guess needs a division, and also the numbers at both ends.'],
  optimized: 'There is none. The idea is already in its shortest form. Real programs often switch to binary search after a few bad guesses, so that the worst case cannot happen.',
}
