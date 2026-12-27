import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Sort all endings of a text like words in a dictionary. Then any part of it can be found quickly.',
  picture: 'The index at the end of a book lists words in order, with page numbers. A suffix array is such an index for a whole text, in which every single place has an entry.',
  how: [
    'Write down where each suffix begins: 0, 1, 2 and so on.',
    'Sort the suffixes by their first letter, and give equal ones the same rank.',
    'Now sort by twice as many letters. The second half of each piece is the beginning of another suffix, whose rank is already known.',
    'Double the length until every suffix has its own rank.',
    'To find a word, use binary search. All its places stand next to each other.',
  ],
  cost: [
    { name: 'Time, simple', value: 'O(n² log n)', why: 'Sorting n suffixes, where comparing two can take n letters.' },
    { name: 'Time, by doubling', value: 'O(n log² n)', why: 'About log n rounds, and each one sorts n pairs of numbers.' },
    { name: 'Finding a word', value: 'O(m log n)', why: 'Binary search, with up to m letters compared in each step.' },
    { name: 'Space', value: 'O(n)', why: 'One number for each letter. This is much less than a suffix tree needs.' },
  ],
  use: ['Searching a fixed text many times, such as a DNA database.', 'Computing the Burrows-Wheeler transform.', 'Finding the longest part that repeats.'],
  avoid: ['The text changes often. The array has to be built again.', 'You search only once. Knuth-Morris-Pratt needs no preparation of the text.'],
  optimized: 'Sorts by 1, 2, 4, 8 letters and so on, as in the animation. The simple program compares whole suffixes, which is slow for texts with long repeats.',
}
