import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Turn the list into a heap, where the largest number is on top, then take the top off again and again.',
  picture: 'In a knockout tournament the winner ends up at the top. Take the winner away, let the others play for the empty place, and the next best rises. Do this until nobody is left.',
  how: [
    'See the list as a tree. The children of position i are at 2i + 1 and 2i + 2.',
    'Build a max heap: from the last parent up to the root, move each number down until no child is larger.',
    'Swap the top, which is the largest number, with the last number in the heap. It is now in its final place.',
    'Make the heap one shorter, move the new top down, and repeat.',
  ],
  cost: [
    { name: 'Best time', value: 'O(n log n)', why: 'This is for different numbers. If all are equal, it takes O(n).' },
    { name: 'Average time', value: 'O(n log n)', why: 'Each of the n numbers may move down about log n levels.' },
    { name: 'Worst time', value: 'O(n log n)', why: 'The tree is never deeper than log n levels.' },
    { name: 'Building the heap', value: 'O(n)', why: 'Most numbers are near the bottom and hardly move.' },
    { name: 'Extra space', value: 'O(1)', why: 'The heap lives inside the list.' },
  ],
  use: ['You need a time guarantee and almost no extra memory.', 'You need only the few largest numbers. Stop after taking them.'],
  avoid: ['Equal items must keep their order.', 'Average speed matters most. Quick sort is usually faster, because it reads memory in order.'],
  optimized: 'Moves a gap down the tree and writes the number once at the end, so each level costs one write and not two.',
}
