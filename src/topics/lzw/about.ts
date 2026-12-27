import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Give every new word a number while you read. The next time it comes, write only its number.',
  picture: 'Two friends write letters to each other. Whenever a new phrase comes up, both write it into their own list under the next free number. Later one of them only writes “31”, and the other looks it up. Nobody ever has to send the list.',
  how: [
    'Begin with a dictionary that has a number for each single letter.',
    'Read letters as long as the word they form is in the dictionary.',
    'When the word is not in it, write the number of the word without its last letter.',
    'Add the new word with the next free number, and begin again with its last letter.',
  ],
  cost: [
    { name: 'Time', value: 'O(n)', why: 'Each letter is read once, and looking up a word in a hash table or trie takes a short, steady time.' },
    { name: 'Space', value: 'O(n)', why: 'At most one new word is added for each letter. Real programs stop at 4096 words.' },
  ],
  use: ['GIF pictures.', 'The old Unix program compress.', 'Text with many repeated words.'],
  avoid: ['Short texts. The dictionary needs some time before it holds useful words.', 'Texts without repeats, where the numbers take more room than the letters.'],
  optimized: 'There is no separate version. Real programs store the words in a trie, so that a word does not have to be copied to make it longer.',
}
