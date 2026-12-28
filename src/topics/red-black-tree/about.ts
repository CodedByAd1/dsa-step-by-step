import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A search tree that colours its nodes red and black. A few rules about the colours keep it low, with very few rotations.',
  picture: 'A road with a speed limit. The colours are the road signs: as long as nobody breaks the rules, no way through the tree can become more than twice as long as another.',
  how: [
    'The root is black. A red node never has a red child. Every way from a node down to an empty place passes the same number of black nodes.',
    'So the longest way down, red and black in turn, is at most twice as long as the shortest way, which is all black.',
    'A new node starts red. If its parent is red too, look at the uncle, the other child of the grandparent. A red uncle: change the colours and look again two levels higher. A black uncle: one or two rotations, and it is done.',
    'To choose the rotation, go from the grandparent to the parent and on to the new node, and note L for left and R for right. LL and RR need one rotation. LR and RL need two: the first one turns them into LL or RR.',
    'After a black node is deleted, one side has a black node too few. A red node nearby is recoloured or rotated over to fill the gap.',
  ],
  cost: [
    { name: 'Search', value: 'O(log n)', why: 'The height is never more than 2 × log₂(n + 1).' },
    { name: 'Insert', value: 'O(log n)', why: 'At most two rotations. The rest is only a change of colours.' },
    { name: 'Delete', value: 'O(log n)', why: 'At most three rotations.' },
    { name: 'Space', value: 'O(n)', why: 'One node for each key, plus one bit for its colour.' },
  ],
  use: ['You insert and delete about as often as you search.', 'You want the standard choice. The ordered maps in C++ and Java are usually red-black trees.'],
  avoid: ['You search far more often than you change the tree. An AVL tree is a little lower.', 'The data is on a disk. A B-tree reads far fewer blocks.'],
  optimized: 'The readable version already takes O(log n) for every operation. Fast libraries use the same steps, so there is no separate optimized version.',
}
