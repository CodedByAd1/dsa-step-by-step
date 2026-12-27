import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'If letters were already there a moment ago, only say how far to go back and how many to copy.',
  picture: 'You dictate a long address twice. The second time you do not spell it out. You say: “the same as three lines above”. The listener looks back and copies it.',
  how: [
    'Stand at the next letter that is not written yet, and look back at the letters before it.',
    'Find the longest piece there that is the same as what comes next.',
    'Write a token with three parts: how many steps back, how many letters to copy, and the letter after the copy.',
    'Jump behind that letter and repeat. To read it back, follow the tokens in the same order.',
  ],
  cost: [
    { name: 'Time', value: 'O(n × w)', why: 'For each token, all w places in the window behind it are tried.' },
    { name: 'Reading back', value: 'O(n)', why: 'Only copying, no searching. That is why unpacking a ZIP file is much faster than making it.' },
    { name: 'Space', value: 'O(w)', why: 'Only the window has to stay in memory.' },
  ],
  use: ['ZIP, gzip and PNG files, together with Huffman coding.', 'Web pages, which most servers send in this form.'],
  avoid: ['Files that are already compressed, such as photos and films. Nothing repeats in them.', 'Very short texts. A token is longer than a letter.'],
  optimized: 'Puts every place into a hash table by its first three letters, so only places that can give a copy of three or more are tried. Shorter copies are not worth a token.',
}
