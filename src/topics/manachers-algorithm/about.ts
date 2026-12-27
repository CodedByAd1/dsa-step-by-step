import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Find the longest part of a text that reads the same forwards and backwards, in one pass.',
  picture: 'Stand in front of a mirror. What is on your left also appears on your right. If you already know everything on one side, you only have to look at what lies beyond the edge of the mirror.',
  how: [
    'Put a mark between all letters, so that palindromes with an even length have a middle too.',
    'For each place, count how far the text is the same on both sides.',
    'Remember the palindrome that reaches furthest to the right. Inside it, each place has a twin on the other side with the same surroundings.',
    'So begin with the number of the twin, and compare only the letters beyond the right end.',
    'The largest number belongs to the longest palindrome.',
  ],
  cost: [
    { name: 'Time', value: 'O(n)', why: 'Each equal comparison moves the right end further, and it never moves back.' },
    { name: 'Space', value: 'O(n)', why: 'One number for each letter and each mark.' },
  ],
  use: ['Finding palindromes in long texts, such as DNA, where they mark special places.', 'Counting all palindromes: add up half of each number, rounded up.'],
  avoid: ['The text is short. Going outwards from every middle takes O(n²), but the program is much simpler.'],
  optimized: 'There is no separate version. It already looks at each letter only a few times.',
}
