import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Two lists are enough to get a whole tree back: its inorder list, together with its preorder or its postorder list.',
  picture: 'A detective with two witnesses. The first one tells who is in charge. The second one tells who stood on the left and who stood on the right. Together their stories give the full picture.',
  how: [
    'The first name in preorder is always the root. In postorder, the root is the last name.',
    'Find that name in the inorder list. Everything before it belongs to the left side, and everything after it to the right side.',
    'Now each side is a smaller problem of the same kind. Build both sides in the same way until a part is empty.',
    'Preorder and postorder alone are not enough. If a node has one child, they cannot tell whether it is a left or a right child. Also, all names must be different.',
  ],
  cost: [
    { name: 'Time, readable', value: 'O(n²)', why: 'Each root is searched in its part of inorder. In a chain, these searches add up.' },
    { name: 'Time, optimized', value: 'O(n)', why: 'A table gives the place of each name at once.' },
    { name: 'Space', value: 'O(n)', why: 'The tree itself, the table, and one call for each level.' },
  ],
  use: ['You save a tree in a file and want it back later.', 'You check an exam question: does this pair of lists belong to a real tree?'],
  avoid: ['The tree holds equal names. Then the root cannot be found for certain.', 'You can choose the file format. A preorder list with marks for empty places needs only one list.'],
  optimized: 'The optimized version first writes down where each name stands in the inorder list. It also passes on two numbers in place of copied parts. That brings the time down from O(n²) to O(n).',
}
