import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Go through the list from the start and check every number until you find the one you want.',
  picture: 'You look for a friend on a train and do not know the coach. So you walk through it and look at every seat. If your friend sits in the first row, you are lucky. If they are not on the train, you only know that at the very end.',
  how: [
    'Start at position 0.',
    'Compare the number there with the one you want.',
    'If they are equal, return the position.',
    'If not, go one position on.',
    'If the list ends, the number is not in it.',
  ],
  cost: [
    { name: 'Best time', value: 'O(1)', why: 'The number is the first one.' },
    { name: 'Average time', value: 'O(n)', why: 'If it is in the list, about half of the numbers are checked.' },
    { name: 'Worst time', value: 'O(n)', why: 'It is the last number, or not in the list.' },
    { name: 'Extra space', value: 'O(1)', why: 'Only one position is stored.' },
  ],
  use: ['The list is not sorted.', 'The list is short, or you search it only once.'],
  avoid: ['You search a long list many times. Sort it and use binary search, or put it in a hash table.'],
  optimized: 'The Python version uses the search that is built into Python lists. The C++ version puts the wanted number at the end for a moment, as a guard. Then the loop does not have to check for the end of the list, so each step does one check and not two.',
}
