import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Swap joined and not joined. Then the nodes outside a small cover form a large clique.',
  picture: 'You want to invite friends who all like each other. So list all pairs that do not like each other. Then send as few people home as possible, so that no such pair is left. Everybody who stays gets on well.',
  how: [
    'Make a new graph with the same nodes. Join two nodes exactly if they are not joined in the old graph.',
    'A vertex cover is a group of nodes that touches every edge. Find a smallest one in the new graph.',
    'Look at the nodes that are not in the cover. No new edge joins two of them, because the cover would not touch it.',
    'So every two of them are joined in the old graph. They are a clique.',
    'A smaller cover leaves a larger clique. So with n nodes, the largest clique has n minus the size of the smallest cover.',
  ],
  cost: [
    { name: 'Making the new graph', value: 'O(n²)', why: 'Look at every two nodes once.' },
    { name: 'Finding the smallest cover by trying', value: 'O(2ⁿ · m)', why: 'Any of the 2ⁿ groups of nodes could be the smallest cover, and each is compared with the m new edges.' },
  ],
  use: ['It shows that Vertex cover is NP-hard, because Clique is.', 'With a good program for one of the two problems, you can solve the other one, too.'],
  avoid: ['A good approximation does not carry over. A cover of twice the best size may leave no clique at all.', 'Large graphs with few edges: the new graph has a huge number of edges.'],
  optimized: 'There is no optimized version. The step from one graph to the other is quick already, and finding the smallest cover stays hard.',
}
