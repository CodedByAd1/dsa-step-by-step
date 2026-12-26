import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Join two sorted lists into one by always taking the smaller of the two front nodes.',
  picture: 'Two lines of children, each ordered by height, must become one line. The two at the front compare heights, and the shorter one walks over. Then the next two compare.',
  how: [
    'Make an empty dummy node. The merged list will grow behind it, and tail marks its end.',
    'Compare the front nodes of both lists. Point tail at the smaller one, and move on in that list.',
    'If they are equal, take the one from the first list. Equal values then keep their order.',
    'When one list is empty, point tail at the rest of the other list. It is already sorted, so one link is enough.',
  ],
  cost: [
    { name: 'Time', value: 'O(n + m)', why: 'Each comparison places one node. n and m are the sizes of the two lists.' },
    { name: 'Best case', value: 'O(min(n, m))', why: 'If one list comes first completely, the other joins with a single link.' },
    { name: 'Extra space', value: 'O(1)', why: 'The same nodes are used again. Only links change.' },
  ],
  use: ['It is the main step of merge sort for linked lists.', 'Two sorted lists, such as two class registers, must become one.'],
  avoid: ['The lists are not sorted. Sort them first, or simply join them and sort once.', 'The old lists are still needed. Their nodes now belong to the merged list.'],
  optimized: 'There is no separate version. Each comparison places a node, so nothing is wasted, and no node is copied.',
}
