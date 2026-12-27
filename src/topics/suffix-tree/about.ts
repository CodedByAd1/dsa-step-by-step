import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Put every ending of a text into one tree. Then any part of the text is a path from the root.',
  picture: 'Imagine a system of paths in a park. Whoever spells a word walks along the signs. If the walk is possible to the end, the word is in the text, and the numbers at the exits behind it say where.',
  how: [
    'Put an end mark behind the text, so that no suffix is the beginning of another.',
    'Take the suffixes one after another, the longest first, and follow the links as long as the letters agree.',
    'If no link fits, hang the rest there as a new leaf, with the place where the suffix begins.',
    'If the letters differ in the middle of a link, split it into two parts first.',
    'To find a word, walk along its letters. All leaves below are its places.',
  ],
  cost: [
    { name: 'Time, simple', value: 'O(n²)', why: 'Each of the n suffixes is followed from the root, letter by letter.' },
    { name: 'Time, Ukkonen', value: 'O(n)', why: 'The leaves grow by themselves, and extra links save walking down from the root each time.' },
    { name: 'Finding a word', value: 'O(m + z)', why: 'Walk m letters, then collect z leaves. The length of the text does not matter.' },
    { name: 'Space', value: 'O(n)', why: 'At most 2n nodes, if each link stores only where its letters stand in the text.' },
  ],
  use: ['Many searches in the same long text, such as DNA.', 'The longest part that repeats, or the longest part that two texts share.'],
  avoid: ['Memory is short. A suffix array does the same with a fraction of it.', 'The text changes often.'],
  optimized: 'This is Ukkonen’s algorithm. It adds one letter at a time to all suffixes at once. A leaf has no fixed end, so it grows without any work, and links between the inner nodes lead to the next shorter suffix.',
}
