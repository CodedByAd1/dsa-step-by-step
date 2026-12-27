import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'In a sorted list, jump ahead block by block. When a block can hold the number, go through that block.',
  picture: 'You look for a page in a book by turning ten pages at once. When you see that you have gone far enough, you go through the last few pages one by one.',
  how: [
    'Cut the sorted list into blocks. Each has about as many numbers as the square root of n.',
    'Look at the last number of a block. If it is too small, jump over the whole block.',
    'Otherwise the number can only be in this block.',
    'Go through the block from its start until you find the number or a larger one.',
  ],
  cost: [
    { name: 'Best time', value: 'O(1)', why: 'The number ends the first block or is near its start.' },
    { name: 'Average time', value: 'O(√n)', why: 'There are about √n jumps at most, and then at most √n small steps.' },
    { name: 'Worst time', value: 'O(√n)', why: 'With blocks of √n numbers, jumps and steps are balanced.' },
    { name: 'Extra space', value: 'O(1)', why: 'Only a few positions are stored.' },
  ],
  use: ['Going back is slow, for example on tape. It goes back only once, by less than one block.'],
  avoid: ['You can jump to any place quickly. Binary search needs far fewer looks.'],
  optimized: 'There is none. The size of a block is already the best one. If you want fewer looks, use binary search.',
}
