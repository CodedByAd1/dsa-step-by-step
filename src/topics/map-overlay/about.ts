import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Cut the lines of both maps where they cross, then walk around every region of the result.',
  picture: 'Draw a field on one sheet of glass, and a flood on another. Put one sheet on the other and hold them against the light. You see new regions that were on neither sheet.',
  how: [
    'Find all places where a side of one shape crosses a side of the other.',
    'Cut the sides there. The pieces now meet only at their ends.',
    'Walk along each piece in both directions. At every point, take the sharpest left turn. You come back to the start, and you have walked around one region.',
    'Each region lies on the left of its way. Note on which old map this place belongs to a shape.',
    'If the shapes do not cross at all, one may lie inside the other. Then it is a hole.',
  ],
  cost: [
    { name: 'This version', value: 'O(n²)', why: 'Every side of one map is checked with every side of the other.' },
    { name: 'With a sweep line', value: 'O((n + k) log n)', why: 'The sweep finds the k crossings without checking all pairs. Sorting the pieces around each point takes no longer.' },
    { name: 'Space', value: 'O(n + k)', why: 'The pieces, and the regions.' },
  ],
  use: ['Geographic information systems: which fields, houses or roads lie in the flood area?', 'Drawing programs: joining two shapes, cutting one out of the other, or keeping only what they share.'],
  avoid: ['A plain yes or no: “do the two shapes meet?”. The sweep for any crossing is enough for that.', 'Shapes that touch at a corner or share a side. This version expects that they do not, and real programs need extra rules.'],
  optimized: 'There is no separate version. For large maps, find the crossings with the Bentley–Ottmann sweep, and store the pieces as a doubly connected edge list, in which each piece knows the next one around its region.',
}
