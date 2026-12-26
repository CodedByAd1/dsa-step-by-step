import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A tree of letters like a trie, but each node has only three links: smaller letter, next letter of the word, larger letter.',
  picture: 'Looking up a word letter by letter in a dictionary with three doors in each room. The left door is for earlier letters, the right door for later letters, and the middle door means: this letter fits, go on with the next one.',
  how: [
    'Compare the current letter of the word with the letter in the node.',
    'If it is smaller, go left. If it is larger, go right. The letter of the word stays the same.',
    'If it is equal, go down the middle and take the next letter of the word.',
    'So the nodes on the left and right links form a small search tree for one place in the word, and the middle link leads to the next place.',
  ],
  cost: [
    { name: 'Insert, search, delete', value: 'O(L + log n)', why: 'On average. L letters go down the middle, and the rest are steps to the left or right.' },
    { name: 'Worst case', value: 'O(L × 26)', why: 'When the words arrive in alphabetical order, the small trees become chains.' },
    { name: 'Space', value: 'O(total letters)', why: 'Only three links in each node.' },
  ],
  use: ['You want what a trie can do, but with less memory.', 'The alphabet is large, so a table of links in every node would be mostly empty.'],
  avoid: ['The words arrive in alphabetical order. Shuffle them first.', 'You need the fastest possible lookup and have enough memory. Use a trie or a hash table.'],
  optimized: 'With words in random order, the readable version is already fast. So there is no separate optimized version. Shuffling the words before you insert them helps the most.',
}
