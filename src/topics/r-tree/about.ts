import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Things that lie close together share a rectangle, and rectangles share a larger one.',
  picture: 'A parcel service puts neighbouring houses into one round, and neighbouring rounds into one district. To find a house, it looks at the district, then at the round, and never at the rest of the town.',
  how: [
    'A leaf holds a few points and the smallest rectangle around them. A node above it holds a few rectangles.',
    'To insert, always go to the child whose rectangle has to grow the least.',
    'If a node holds too much, split it. The two things that are farthest apart begin the halves, and each of the others joins the side that grows less.',
    'If the root is split, a new root is put above it. So all leaves stay on the same level.',
    'To search, go only into rectangles that touch the window. Several may do, because rectangles can overlap.',
  ],
  cost: [
    { name: 'Inserting', value: 'O(log n)', why: 'One node on each level, and at most one split on each.' },
    { name: 'Searching', value: 'O(log n + k), at worst O(n)', why: 'If the rectangles hardly overlap, few paths are followed. If they all touch the window, every node is read.' },
    { name: 'Space', value: 'O(n)', why: 'Every node is at least partly full.' },
  ],
  use: ['Maps and databases: “which restaurants are on this part of the screen?”', 'Things with a size, such as buildings and roads, and not only points.', 'Data on a disk. A node with 50 or more children fits one page.'],
  avoid: ['Points that never change and must be found fast. A range tree has a guaranteed time.', 'Many directions. The rectangles then overlap almost everywhere, and a TV-tree may help.'],
  optimized: 'There is no separate version. The R*-tree inserts some points a second time instead of splitting at once, which gives smaller rectangles with less overlap.',
}
