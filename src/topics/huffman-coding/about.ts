import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Make a text shorter by giving common letters short codes and rare letters long ones.',
  picture: 'Morse code does the same: the letter E is a single dot, because it comes so often in English, while Q needs four signs. Huffman coding finds the best such codes for your own text.',
  how: [
    'Count how often each letter comes. Each letter is a small tree with its count.',
    'Join the two trees with the lowest counts under a new node. Its count is the sum of the two.',
    'Repeat until one tree is left. Rare letters were joined early, so they are far down.',
    'Walk from the top to each letter. A step to the left writes 0, a step to the right writes 1.',
  ],
  cost: [
    { name: 'Time', value: 'O(n + k log k)', why: 'Count n letters. Then join k different letters with a heap.' },
    { name: 'Space', value: 'O(k)', why: 'The tree has 2k − 1 nodes.' },
  ],
  use: ['ZIP and PNG files, after LZ77.', 'JPEG pictures and MP3 music, as the last step.'],
  avoid: ['All letters come about equally often. Then the codes are all about the same length and little is saved.', 'The text is very short. The list of codes has to be stored too, and can take more room than you save.'],
  optimized: 'There is no separate version. If the counts are already sorted, two queues can replace the heap, which gives O(k).',
}
