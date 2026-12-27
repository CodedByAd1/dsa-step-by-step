import all from './topics.json' with { type: 'json' }
import type { GraphKind } from '../engine/graphs.ts'
import type { Hunt } from '../engine/hunt.ts'
import type { Two } from '../engine/matrices.ts'
import type { Letters } from '../engine/tape.ts'
import type { Op, OpsInput } from '../engine/types.ts'

export interface TopicInfo { slug: string; name: string; category: string; syllabus: string[] }
export const topics: TopicInfo[] = all

/** Topics that are built. Each has a folder in src/topics and an entry in components/loaders.ts. */
export const ready = [
  'array-operations-traverse-insert-delete', 'multidimensional-arrays-and-address-calculation', 'sparse-matrix-as-triplets', 'sparse-matrix-transpose-simple', 'sparse-matrix-transpose-fast',
  'matrix-multiplication-standard', 'matrix-multiplication-divide-and-conquer', 'strassen-matrix-multiplication',
  'recursion-and-the-call-stack-factorial', 'recursion-fibonacci', 'euclids-gcd', 'fast-exponentiation', 'tower-of-hanoi',
  'maximum-subarray-divide-and-conquer', 'maximum-subarray-kadane', 'sieve-of-eratosthenes',
  'singly-linked-list', 'doubly-linked-list', 'circular-linked-list', 'circular-doubly-linked-list',
  'overflow-underflow-and-the-free-list', 'reversing-a-linked-list', 'merging-two-sorted-lists', 'cycle-detection-tortoise-and-hare', 'polynomial-addition-with-linked-lists',
  'stack-using-an-array', 'stack-using-a-linked-list', 'balanced-brackets', 'infix-to-postfix', 'infix-to-prefix', 'evaluating-a-postfix-expression',
  'queue-using-an-array', 'queue-using-a-linked-list', 'circular-queue', 'deque', 'priority-queue', 'queue-using-two-stacks',
  'bubble-sort', 'cocktail-sort', 'selection-sort', 'insertion-sort', 'shell-sort', 'merge-sort',
  'quick-sort-lomuto-partition', 'quick-sort-hoare-partition', 'randomized-quick-sort', 'three-way-quick-sort', 'heap-sort',
  'counting-sort', 'radix-sort', 'bucket-sort', 'tree-sort', 'timsort', 'introsort', 'external-merge-sort',
  'binary-tree-terms-and-types-full-complete-extended', 'binary-tree-array-and-linked-representation', 'traversals-preorder-inorder-postorder-level-order',
  'building-a-tree-from-its-traversals', 'expression-tree', 'threaded-binary-tree', 'binary-search-tree', 'avl-tree', 'red-black-tree', 'splay-tree', 'treap', 'scapegoat-tree',
  'multi-way-search-tree', '2-3-4-tree', 'b-tree', 'b-plus-tree', 'trie', 'compressed-trie-radix-tree', 'ternary-search-tree', 'skip-list', 'disjoint-sets-union-find', 'lowest-common-ancestor',
  'graph-terms-directed-multigraph-weighted', 'graph-representations-adjacency-matrix-and-list', 'path-matrix-warshalls-algorithm', 'breadth-first-search', 'depth-first-search',
  'connected-components', 'cycle-detection', 'bipartite-check', 'topological-sort-dfs', 'topological-sort-kahn',
  'strongly-connected-components-kosaraju', 'strongly-connected-components-tarjan', 'articulation-points-and-bridges', 'biconnected-components', 'euler-path-and-circuit-hierholzer',
  'shortest-paths-in-a-dag', 'dijkstra-array-version', 'dijkstra-heap-version', 'bellman-ford', 'floyd-warshall',
  'johnsons-algorithm', 'a-star-search', 'prims-algorithm', 'kruskals-algorithm', 'boruvkas-algorithm',
  'maximum-flow-ford-fulkerson', 'maximum-flow-edmonds-karp', 'maximum-flow-dinic', 'bipartite-matching-augmenting-paths', 'bipartite-matching-hopcroft-karp',
  'assignment-problem-hungarian-method',
  'sequential-search', 'binary-search', 'jump-search', 'interpolation-search', 'exponential-search',
  'finding-minimum-and-maximum-divide-and-conquer', 'kth-smallest-quickselect', 'kth-smallest-randomized-select', 'kth-smallest-median-of-medians', 'kth-smallest-using-a-heap', 'approximate-selection-by-sampling',
  'dictionary-and-hash-functions-division-multiplication-mid-square-folding', 'separate-chaining', 'linear-probing', 'quadratic-probing', 'double-hashing', 'rehashing',
  'universal-hashing', 'perfect-hashing', 'cuckoo-hashing', 'extendible-hashing', 'bloom-filter',
  'min-heap', 'max-heap', 'building-a-heap-in-linear-time', 'min-max-heap', 'deap', 'leftist-heap', 'skew-heap',
  'binomial-heap', 'lazy-binomial-heap', 'fibonacci-heap', 'pairing-heap', 'd-ary-heap', 'heap-and-search-tree-compared',
  'fibonacci-recursion-memoization-and-table', '0-1-knapsack', 'longest-common-subsequence', 'matrix-chain-multiplication', 'optimal-binary-search-tree', 'travelling-salesman-held-karp',
  'multistage-graph', 'coin-change', 'edit-distance', 'longest-increasing-subsequence', 'rod-cutting',
  'fractional-knapsack', 'activity-selection', 'job-sequencing-with-deadlines-greedy', 'optimal-merge-pattern', 'huffman-coding', 'run-length-encoding', 'lz77', 'lzw', 'burrows-wheeler-transform', 'arithmetic-coding',
  'naive-string-matching', 'finite-automaton-matching', 'knuth-morris-pratt', 'boyer-moore', 'rabin-karp', 'z-algorithm', 'aho-corasick', 'suffix-array', 'suffix-tree', 'manachers-algorithm',
  'n-queens', 'sum-of-subsets', 'hamiltonian-cycle', 'graph-colouring', 'permutations', 'rat-in-a-maze', 'knights-tour', 'sudoku', '0-1-knapsack-branch-and-bound', 'job-sequencing-with-deadlines-branch-and-bound', 'travelling-salesman-branch-and-bound', '15-puzzle',
  'prefix-sums-static-range-sum', 'segment-tree-range-sum', 'segment-tree-range-minimum', 'segment-tree-range-update-with-lazy-propagation', 'dynamic-segment-tree', 'segment-tree-for-intervals-stabbing-queries', 'interval-tree', 'fenwick-tree', 'sparse-table', 'square-root-decomposition', 'point-quadtree', 'region-quadtree', 'range-tree', 'r-tree', 'tv-tree',
  'orientation-and-turning-direction', 'do-two-segments-intersect', 'any-intersection-shamos-hoey-sweep', 'all-intersections-bentley-ottmann-sweep', 'map-overlay', 'voronoi-diagram', 'delaunay-triangulation', 'orthogonal-range-searching', 'point-location', 'point-in-polygon', 'convex-hull-graham-scan', 'convex-hull-jarvis-march', 'convex-hull-quickhull', 'closest-pair-of-points',
  'las-vegas-and-monte-carlo-compared', 'estimating-pi', 'miller-rabin-primality-test', 'kargers-minimum-cut', 'freivalds-matrix-check', 'fisher-yates-shuffle', 'reservoir-sampling', 'p-np-np-hard-and-np-complete', 'satisfiability-sat-and-3-sat', 'reduction-3-sat-to-clique', 'reduction-clique-to-vertex-cover', 'reduction-hamiltonian-cycle-to-travelling-salesman', 'vertex-cover-2-approximation', 'travelling-salesman-mst-2-approximation', 'travelling-salesman-christofides', 'set-cover-greedy-approximation', 'growth-of-functions-o-omega-and-theta', 'best-average-and-worst-case', 'recurrences-substitution-and-iteration', 'recursion-tree-method', 'master-theorem', 'probability-distributions-and-expected-cost', 'design-strategies-compared-divide-and-conquer-greedy-dynamic-programming-backtracking', 'sorting-time-laboratory-measure-and-plot-running-time', 'amortized-analysis-stack-with-multipop', 'amortized-analysis-binary-counter', 'amortized-analysis-dynamic-array', 'bin-packing-first-fit',
  'k-d-tree',
]

/** Shown with a picture on the home page. */
export const featured = ['quick-sort-lomuto-partition', 'doubly-linked-list', 'avl-tree', 'circular-queue', 'dijkstra-heap-version', 'radix-sort', 'longest-common-subsequence', 'k-d-tree', 'b-tree']

/** Only topics that solve the same problem can be compared. `first` is the pair shown at the start, and `start` its input, if not that of the first one. `graph` says which graphs suit all of them. */
export const groups: { name: string; slugs: string[]; first: [string, string]; start?: OpsInput | Hunt | Two | Letters; graph?: GraphKind }[] = [
  {
    name: 'Sorting',
    // External merge sort is left out: it sorts a file that does not fit in memory, which is a different problem.
    slugs: topics.filter(t => t.category === 'Sorting' && ready.includes(t.slug) && t.slug !== 'external-merge-sort').map(t => t.slug),
    first: ['quick-sort-lomuto-partition', 'merge-sort'],
  },
  {
    name: 'Searching a sorted list',
    slugs: ['sequential-search', 'binary-search', 'jump-search', 'interpolation-search', 'exponential-search'],
    first: ['sequential-search', 'binary-search'],
    start: { list: [4, 9, 13, 18, 22, 27, 31, 36, 42, 49, 53, 58, 64, 71, 77, 85], goal: 64 },
  },
  {
    name: 'Kth smallest number',
    // Sampling is left out, because its answer is only close.
    slugs: ['kth-smallest-quickselect', 'kth-smallest-randomized-select', 'kth-smallest-median-of-medians', 'kth-smallest-using-a-heap'],
    first: ['kth-smallest-quickselect', 'kth-smallest-using-a-heap'],
  },
  {
    name: 'Matrix multiplication',
    slugs: ['matrix-multiplication-standard', 'matrix-multiplication-divide-and-conquer', 'strassen-matrix-multiplication'],
    first: ['matrix-multiplication-standard', 'strassen-matrix-multiplication'],
    start: { a: [[1, 2], [3, 4]], b: [[5, 6], [7, 8]] },
  },
  { name: 'Turning a sparse matrix over', slugs: ['sparse-matrix-transpose-simple', 'sparse-matrix-transpose-fast'], first: ['sparse-matrix-transpose-simple', 'sparse-matrix-transpose-fast'] },
  { name: 'Maximum subarray', slugs: ['maximum-subarray-divide-and-conquer', 'maximum-subarray-kadane'], first: ['maximum-subarray-divide-and-conquer', 'maximum-subarray-kadane'] },
  {
    name: 'Heaps',
    // A max heap gives out the largest key, so it does not solve the same problem.
    slugs: ['min-heap', 'd-ary-heap', 'leftist-heap', 'skew-heap', 'binomial-heap', 'lazy-binomial-heap', 'fibonacci-heap', 'pairing-heap'],
    first: ['min-heap', 'fibonacci-heap'],
    start: { ops: [...[12, 25, 18, 40, 33, 51, 22, 64, 47, 8].map((k): Op => ['insert', k]), ['take']] },
  },
  { name: 'Heaps with two ends', slugs: ['min-max-heap', 'deap'], first: ['min-max-heap', 'deap'] },
  {
    name: 'Linked lists',
    slugs: ['singly-linked-list', 'doubly-linked-list', 'circular-linked-list', 'circular-doubly-linked-list'],
    first: ['singly-linked-list', 'doubly-linked-list'],
  },
  { name: 'Stacks', slugs: ['stack-using-an-array', 'stack-using-a-linked-list'], first: ['stack-using-an-array', 'stack-using-a-linked-list'] },
  {
    name: 'Queues',
    slugs: ['queue-using-an-array', 'queue-using-a-linked-list', 'circular-queue', 'queue-using-two-stacks'],
    first: ['queue-using-an-array', 'circular-queue'],
  },
  {
    name: 'Search trees and skip list',
    slugs: ['binary-search-tree', 'avl-tree', 'red-black-tree', 'splay-tree', 'treap', 'scapegoat-tree', 'multi-way-search-tree', '2-3-4-tree', 'b-tree', 'b-plus-tree', 'skip-list'],
    first: ['binary-search-tree', 'avl-tree'],
    // Sorted keys show at once why a tree should keep itself low.
    start: { ops: [...[10, 20, 30, 40, 50, 60, 70].map((k): Op => ['insert', k]), ['search', 70]] },
  },
  { name: 'Tries', slugs: ['trie', 'compressed-trie-radix-tree', 'ternary-search-tree'], first: ['trie', 'compressed-trie-radix-tree'] },
  {
    name: 'Hash tables',
    slugs: ['separate-chaining', 'linear-probing', 'quadratic-probing', 'double-hashing', 'cuckoo-hashing'],
    first: ['linear-probing', 'double-hashing'],
  },
  { name: 'Hash tables that grow', slugs: ['rehashing', 'extendible-hashing'], first: ['rehashing', 'extendible-hashing'] },
  { name: 'Graph searches', slugs: ['breadth-first-search', 'depth-first-search'], first: ['breadth-first-search', 'depth-first-search'] },
  { name: 'Topological sort', slugs: ['topological-sort-dfs', 'topological-sort-kahn'], first: ['topological-sort-kahn', 'topological-sort-dfs'] },
  {
    name: 'Strongly connected components',
    slugs: ['strongly-connected-components-kosaraju', 'strongly-connected-components-tarjan'],
    first: ['strongly-connected-components-kosaraju', 'strongly-connected-components-tarjan'],
  },
  {
    name: 'Shortest paths from one node',
    slugs: ['dijkstra-array-version', 'dijkstra-heap-version', 'bellman-ford'],
    first: ['dijkstra-heap-version', 'bellman-ford'],
    // Dijkstra cannot handle negative lengths.
    graph: { number: 'length', ends: ['Start from'] },
  },
  { name: 'Shortest paths between all nodes', slugs: ['floyd-warshall', 'johnsons-algorithm'], first: ['floyd-warshall', 'johnsons-algorithm'] },
  { name: 'Minimum spanning trees', slugs: ['prims-algorithm', 'kruskals-algorithm', 'boruvkas-algorithm'], first: ['prims-algorithm', 'kruskals-algorithm'], graph: { number: 'length' } },
  {
    name: 'Maximum flow',
    slugs: ['maximum-flow-ford-fulkerson', 'maximum-flow-edmonds-karp', 'maximum-flow-dinic'],
    first: ['maximum-flow-ford-fulkerson', 'maximum-flow-edmonds-karp'],
  },
  {
    name: 'Bipartite matching',
    slugs: ['bipartite-matching-augmenting-paths', 'bipartite-matching-hopcroft-karp'],
    first: ['bipartite-matching-augmenting-paths', 'bipartite-matching-hopcroft-karp'],
  },
  {
    name: 'Range sum',
    slugs: ['prefix-sums-static-range-sum', 'segment-tree-range-sum', 'fenwick-tree', 'square-root-decomposition'],
    first: ['segment-tree-range-sum', 'fenwick-tree'],
  },
  { name: 'Range minimum', slugs: ['segment-tree-range-minimum', 'sparse-table'], first: ['segment-tree-range-minimum', 'sparse-table'] },
  {
    name: 'Intervals that contain a place',
    slugs: ['interval-tree', 'segment-tree-for-intervals-stabbing-queries'],
    first: ['interval-tree', 'segment-tree-for-intervals-stabbing-queries'],
  },
  {
    name: 'Points in a window',
    slugs: ['orthogonal-range-searching', 'point-quadtree', 'range-tree', 'r-tree'],
    first: ['orthogonal-range-searching', 'range-tree'],
  },
  {
    name: 'Convex hull',
    slugs: ['convex-hull-graham-scan', 'convex-hull-jarvis-march', 'convex-hull-quickhull'],
    first: ['convex-hull-graham-scan', 'convex-hull-jarvis-march'],
  },
  { name: '0/1 knapsack', slugs: ['0-1-knapsack', '0-1-knapsack-branch-and-bound'], first: ['0-1-knapsack', '0-1-knapsack-branch-and-bound'] },
  {
    name: 'Travelling salesman',
    slugs: ['travelling-salesman-held-karp', 'travelling-salesman-branch-and-bound'],
    first: ['travelling-salesman-held-karp', 'travelling-salesman-branch-and-bound'],
  },
  {
    name: 'Travelling salesman, almost shortest',
    slugs: ['travelling-salesman-mst-2-approximation', 'travelling-salesman-christofides'],
    first: ['travelling-salesman-mst-2-approximation', 'travelling-salesman-christofides'],
  },
  {
    name: 'Job sequencing with deadlines',
    slugs: ['job-sequencing-with-deadlines-greedy', 'job-sequencing-with-deadlines-branch-and-bound'],
    first: ['job-sequencing-with-deadlines-greedy', 'job-sequencing-with-deadlines-branch-and-bound'],
  },
  {
    name: 'Finding a word in a text',
    slugs: ['naive-string-matching', 'finite-automaton-matching', 'knuth-morris-pratt', 'boyer-moore', 'rabin-karp', 'z-algorithm'],
    first: ['naive-string-matching', 'knuth-morris-pratt'],
  },
  {
    name: 'Making a text shorter',
    slugs: ['run-length-encoding', 'huffman-coding', 'lz77', 'lzw'],
    first: ['lz77', 'lzw'],
    start: { text: 'BANANABANANA' },
  },
]

export const courses = [
  { code: 'DS', name: 'Data Structures', units: ['Introduction', 'Linked list', 'Stacks and queues', 'Trees and graphs'] },
  { code: 'ADA', name: 'Analysis & Design of Algorithms', units: ['Algorithm analysis, divide and conquer', 'Greedy and dynamic programming', 'Graphs', 'String matching, backtracking and NP problems'] },
  { code: 'ADS', name: 'Advanced Data Structure', units: ['Analysis of algorithms', 'Heaps', 'Trees', 'Advanced trees and geometric algorithms'] },
  { code: 'AA', name: 'Advanced Algorithms', units: ['Amortized analysis and dynamic programming', 'Graphs and computational geometry', 'Backtracking and branch and bound', 'Approximation and randomized algorithms'] },
  { code: 'ADA Lab', name: 'Algorithms Lab', units: [] },
]
