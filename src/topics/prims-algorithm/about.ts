import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Join all nodes with the least total length. Let one tree grow, and always add the shortest edge that leads to a new node.',
  picture: 'You lay water pipes in a village. Begin at one house. Each time, choose the shortest pipe from any house that has water to one that has none.',
  how: [
    'Begin with any single node as the tree.',
    'Put its edges into a heap.',
    'Take the shortest edge out of the heap. If it leads to a node inside the tree, throw it away.',
    'Otherwise add the edge and the new node, and put the edges of that node into the heap.',
    'Repeat until all nodes are in the tree.',
  ],
  cost: [
    { name: 'Time', value: 'O(E log V)', why: 'V is the number of nodes and E the number of edges. Each edge enters and leaves the heap at most once.' },
    { name: 'Space', value: 'O(V + E)', why: 'The graph and the heap.' },
  ],
  use: [
    'You want to join all places with as little cable, pipe or road as possible.',
    'The graph has many edges. With an array in place of the heap it takes O(V²), which is best for very dense graphs.',
  ],
  avoid: [
    'The graph has separate parts. Prim stays in the part where it begins.',
    'You want the shortest way from one place to another. The tree is short as a whole, but single ways can be long.',
  ],
  optimized: 'The heap is the optimization. Without it, the shortest edge has to be searched each time among all edges that lead out.',
}
