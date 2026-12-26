import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A search tree without extra values in its nodes. When it gets too deep, it finds one part that is out of balance, the scapegoat, and rebuilds that part perfectly.',
  picture: 'A room that you do not tidy every day. Only when something becomes hard to find, you look for the messiest shelf and put that whole shelf in order.',
  how: [
    'Insert as in any search tree, and count the links on the way down. A tree with n keys may be at most log n / log 1.5 links deep.',
    'If the new node is deeper, walk back up. Stop at the first node where one child holds more than two thirds of the nodes. This is the scapegoat.',
    'Write the keys below it down in sorted order. Then build that part again: the middle key becomes its root, and both halves follow in the same way.',
    'To delete, take the key out as usual. When only two thirds of the largest size are left, rebuild the whole tree.',
  ],
  cost: [
    { name: 'Search', value: 'O(log n)', why: 'The depth never goes far above the limit. This holds for every single search.' },
    { name: 'Insert, delete', value: 'O(log n) avg', why: 'A rebuild is slow, but many cheap operations must come before it.' },
    { name: 'One insert, worst case', value: 'O(n)', why: 'The scapegoat may be the root.' },
    { name: 'Space', value: 'O(n)', why: 'Only the key and two links in each node.' },
  ],
  use: ['Memory is tight, so nodes must not hold a height or a colour.', 'You search often and change the tree less often.'],
  avoid: ['Every single insert must be fast. A rebuild can take O(n).', 'You change the tree all the time. A red-black tree does less work.'],
  optimized: 'The average cost is already O(log n). So there is no separate optimized version.',
}
