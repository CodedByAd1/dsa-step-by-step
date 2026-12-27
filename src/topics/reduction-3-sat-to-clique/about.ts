import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Turn a formula into a graph. The formula can become true if the graph has a clique of size k.',
  picture: 'Three clubs each send one speaker to a panel, but some people do not talk to each other. A panel works if one person from each club can sit together. So a question about logic becomes a question about friends.',
  how: [
    'Draw one node for each literal of each clause.',
    'Join two nodes if they are in different clauses and are not opposites. So two joined literals can be true at the same time.',
    'Look for k nodes that are all joined, where k is the number of clauses. This is a clique of size k.',
    'Nodes of the same clause are never joined. So such a clique has exactly one node in each clause.',
    'Make its literals true. Then each clause has a true literal, and the formula is true.',
    'The other way works, too: if the formula can become true, choose one true literal of each clause. These nodes form a clique.',
  ],
  cost: [
    { name: 'Drawing the graph', value: 'O(m²)', why: 'm clauses with 3 literals give 3m nodes, and we look at every two of them. That is quick.' },
    { name: 'Finding the clique by trying', value: 'O(3^m · m²)', why: 'Take one of 3 nodes in each of m clauses. No quick method is known.' },
  ],
  use: ['It shows that Clique is NP-hard: a quick method for Clique would solve 3-SAT quickly.', 'It is a model for other reductions: small parts for the clauses, and connections for the rules.'],
  avoid: ['Solving real formulas. A SAT solver is far better at that.', 'Mixing up the direction. To show that Clique is hard, 3-SAT must be turned into Clique, and not the other way round.'],
  optimized: 'There is no optimized version. The reduction is quick already, and the search for the clique stays hard.',
}
