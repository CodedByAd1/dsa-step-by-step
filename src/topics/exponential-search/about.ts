import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'In a sorted list, double the step until you are past the number. Then use binary search on the last stretch.',
  picture: 'You look for a house in a very long street and do not know where the street ends. You go 1 house on, then to number 2, 4, 8, 16. Once you are past it, you search only between the last two stops.',
  how: [
    'Check position 0.',
    'Then look at positions 1, 2, 4, 8 and so on, until the number there is too large or the list ends.',
    'The wanted number can only be between the last two of these positions.',
    'Use binary search there.',
  ],
  cost: [
    { name: 'Best time', value: 'O(1)', why: 'The number is at the start.' },
    { name: 'Average time', value: 'O(log i)', why: 'i is the position of the number. Doubling takes about log i looks, and so does the binary search after it.' },
    { name: 'Worst time', value: 'O(log n)', why: 'The number is near the end. Then it needs up to twice as many looks as binary search.' },
    { name: 'Extra space', value: 'O(1)', why: 'Only a few positions are stored.' },
  ],
  use: ['The number is probably near the start.', 'You do not know how long the list is, for example when data keeps coming in.'],
  avoid: ['The number can be anywhere and you know the length. Plain binary search needs fewer looks.'],
  optimized: 'There is none. The first part cannot be shorter, and for the second part you can use the faster program from the page about binary search.',
}
