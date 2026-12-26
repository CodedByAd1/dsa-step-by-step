import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Keeps track of groups that never overlap. It joins two groups and tells whether two items are in the same group, both in almost no time.',
  picture: 'Clubs that merge. Everyone knows someone higher up in their club, and the person at the top is the president. Two people are in the same club if they have the same president.',
  how: [
    'Every group is a tree. Each item points at its parent, and the root points at itself. The root stands for the whole group.',
    'To find the root of an item, follow the links up. Two items are in the same group if they have the same root.',
    'To join two groups, point one root at the other. The smaller group goes below the larger one, so the trees stay low.',
    'After each search, point every node on the way straight at the root. This is called path compression, and it makes the next search short.',
  ],
  cost: [
    { name: 'Find, union', value: 'O(α(n)) avg', why: 'α grows so slowly that it is never more than 4 for any number of items you can store.' },
    { name: 'One find, worst case', value: 'O(log n)', why: 'The smaller group goes below the larger one, so no way is longer than log₂ n.' },
    { name: 'Space', value: 'O(n)', why: 'One parent for each item, and one size for each group.' },
  ],
  use: ['You add connections and ask whether two things are connected. Kruskal’s algorithm does this.', 'You look for connected areas in a picture or a network.'],
  avoid: ['Groups must be split again. Union-find can only join.', 'You need a list of all items in a group. The links only lead up.'],
  optimized: 'The optimized version keeps the parent and the size in one array. It also shortens the way while it walks up, by letting each node skip one, so a single pass is enough. The number of steps stays the same, but each step is cheaper.',
}
