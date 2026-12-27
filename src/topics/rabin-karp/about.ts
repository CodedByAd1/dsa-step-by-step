import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Turn the word into a number, and compare numbers first. Letters are compared only if the numbers are equal.',
  picture: 'You look for a suitcase among thousands. Instead of opening each one, you only weigh it. If the weight is wrong, go on. Only if it is right do you open it and look inside.',
  how: [
    'Make a number out of the word, and one out of the first part of the text that is just as long.',
    'If the numbers differ, the word cannot be here.',
    'If they are equal, compare the letters. Two different texts can have the same number, but that is rare.',
    'To move on by one, take the first letter out of the number and put the next one in. This takes the same short time for every length.',
  ],
  cost: [
    { name: 'Usual time', value: 'O(n + m)', why: 'One small calculation for each place, and letters are compared only where the word really is.' },
    { name: 'Worst time', value: 'O(n × m)', why: 'If the numbers are equal at every place, all letters are compared each time.' },
    { name: 'Space', value: 'O(1)', why: 'Only two numbers are kept.' },
  ],
  use: ['Looking for many words of the same length at once: put all their numbers into a hash table.', 'Finding copied passages in essays or programs.'],
  avoid: ['You need a promise for the worst case. Then use Knuth-Morris-Pratt or the Z algorithm.'],
  optimized: 'There is no separate version. The program divides by a very large prime, so that false alarms almost never happen. The animation uses 31, so that you may see one.',
}
