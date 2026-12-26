import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A stack made of linked nodes, where the front of the list is the top of the stack.',
  picture: 'Links of a paper chain hang from a hook. You add a new link at the hook, and you take links off at the hook. The chain can grow as long as you have paper.',
  how: [
    'top points at the first node, and each node points at the one below it.',
    'Push makes a node, points it at the old top, and moves top to it.',
    'Pop moves top to the next node, and frees the old one.',
    'The stack is empty when top is null. It is full only when the computer has no memory left.',
  ],
  cost: [
    { name: 'Push', value: 'O(1)', why: 'One new node and two links, at the front.' },
    { name: 'Pop', value: 'O(1)', why: 'top moves one node down.' },
    { name: 'Peek', value: 'O(1)', why: 'top leads straight to the value.' },
    { name: 'Space', value: 'O(n)', why: 'Only as much as is in use, but each value needs a link beside it.' },
  ],
  use: ['You cannot tell how large the stack will get.', 'Every single push must be quick. An array that grows sometimes has to stop and copy everything.'],
  avoid: ['You know the largest size. An array is faster, because its values lie side by side.', 'Memory is tight and the values are small. The links may take more room than the values.'],
  optimized: 'There is no separate version, because each operation already takes a fixed number of steps.',
}
