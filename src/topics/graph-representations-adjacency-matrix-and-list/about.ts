import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A computer cannot look at a drawing. It stores a graph as a table of all pairs, or as a list of neighbours for each node.',
  picture: 'The matrix is like the distance table at the back of a road atlas: one row and one column for every city. The list is like a phone book: for every person, only the numbers they really call.',
  how: [
    'Matrix: make a table with a row and a column for every node, and fill it with 0.',
    'For each edge from a to b, write 1 in row a, column b. If it goes both ways, also write 1 in row b, column a.',
    'List: make an empty list for each node.',
    'For each edge from a to b, add b to the list of a. If it goes both ways, also add a to the list of b.',
  ],
  cost: [
    { name: 'Matrix, space', value: 'O(V²)', why: 'There is a cell for every pair of nodes, also where there is no edge.' },
    { name: 'Lists, space', value: 'O(V + E)', why: 'One list for each node and one or two entries for each edge.' },
    { name: 'Edge a–b?', value: 'O(1), O(d)', why: 'The matrix needs one look. With lists you search the d neighbours of a.' },
    { name: 'Neighbours', value: 'O(V), O(d)', why: 'The matrix makes you read a whole row. The list holds exactly the neighbours.' },
  ],
  use: [
    'Lists: most real graphs, because each node has only a few neighbours.',
    'Matrix: small graphs, graphs where nearly every pair is joined, or when you often ask about single edges.',
  ],
  avoid: [
    'A matrix for a large graph. With 100,000 nodes it would need 10,000,000,000 cells.',
  ],
  optimized: 'All lists stand in one single array, one after another. That needs less memory, and neighbours lie side by side, which the processor reads fastest.',
}
