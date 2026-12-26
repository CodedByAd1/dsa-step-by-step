# Topic list for the NIT Raipur CSE visualizer

**244 pages:** 163 from your syllabi and 81 extras. Each line is one page on the website. Delete, add or rename anything.

**How to read the tags**

- `DS 2` means Data Structures, Unit 2.
- `ADS` is Advanced Data Structure (both versions you sent), `ADA` is Analysis & Design of Algorithms, `ADA Lab` is its lab, and `AA` is Advanced Algorithms.
- `extra` means it is not named in any syllabus. I added it because it belongs to the same topic.
- `(explainer)` marks theory pages. They get an interactive diagram, and code only where there is something to run.
- `(3D)` marks pages where a 3D view helps. They also get a 2D view.

## 1. Analysis of algorithms

- Growth of functions: O, Ω and Θ (explainer) `ADA 1, ADS 1`
- Best, average and worst case (explainer) `ADA 1, ADS 1`
- Recurrences: substitution and iteration (explainer) `ADA 1, ADS 1`
- Recursion tree method (explainer) `ADA 1, ADS 1`
- Master theorem (explainer) `ADA 1`
- Probability distributions and expected cost (explainer) `ADS 1`
- Design strategies compared: divide and conquer, greedy, dynamic programming, backtracking (explainer) `ADA 1, ADA 2`
- Sorting time laboratory: measure and plot running time (explainer) `ADA Lab`
- Amortized analysis: stack with multipop `AA 1, ADS 1`
- Amortized analysis: binary counter `AA 1, ADS 1`
- Amortized analysis: dynamic array `AA 1, ADS 1`

## 2. Arrays, matrices and recursion

- Array operations: traverse, insert, delete `DS 1`
- Multidimensional arrays and address calculation (3D) `DS 1`
- Sparse matrix as triplets `DS 1`
- Sparse matrix transpose: simple `DS 1`
- Sparse matrix transpose: fast `DS 1`
- Matrix multiplication: standard `ADA 1`
- Matrix multiplication: divide and conquer `ADA 1`
- Strassen matrix multiplication `ADA 1`
- Recursion and the call stack: factorial `DS 1`
- Recursion: Fibonacci `DS 1`
- Euclid's GCD `extra`
- Fast exponentiation `extra`
- Tower of Hanoi (3D) `DS 3`
- Maximum subarray: divide and conquer `extra`
- Maximum subarray: Kadane `extra`
- Sieve of Eratosthenes `extra`

## 3. Searching and selection

- Sequential search `DS 1`
- Binary search `DS 1`
- Jump search `extra`
- Interpolation search `extra`
- Exponential search `extra`
- Finding minimum and maximum: divide and conquer `extra`
- Kth smallest: quickselect `ADS 1`
- Kth smallest: randomized select `ADS 1`
- Kth smallest: median of medians `ADS 1`
- Kth smallest: using a heap `ADS 1`
- Approximate selection by sampling `ADS 1`

## 4. Sorting

- Bubble sort `DS 1, ADA Lab`
- Cocktail sort `extra`
- Selection sort `DS 1, ADA Lab`
- Insertion sort `DS 1, ADA Lab`
- Shell sort `DS 1`
- Merge sort `ADA 1, DS 1`
- Quick sort: Lomuto partition `ADA 1, DS 1`
- Quick sort: Hoare partition `ADA 1`
- Randomized quick sort `AA 4, ADS 1`
- Three-way quick sort `extra`
- Heap sort `ADA 1`
- Counting sort `ADA 1, ADA Lab`
- Radix sort `ADA 1, ADA Lab`
- Bucket sort `ADA 1, ADA Lab`
- Tree sort `extra`
- Timsort `extra`
- Introsort `extra`
- External merge sort `extra`

## 5. Linked lists

- Singly linked list `DS 2`
- Doubly linked list `DS 2`
- Circular linked list `DS 2`
- Circular doubly linked list `DS 2`
- Overflow, underflow and the free list `DS 2`
- Reversing a linked list `extra`
- Merging two sorted lists `extra`
- Cycle detection: tortoise and hare `extra`
- Polynomial addition with linked lists `extra`

## 6. Stacks and queues

- Stack using an array `DS 3`
- Stack using a linked list `DS 3`
- Balanced brackets `extra`
- Infix to postfix `DS 3`
- Infix to prefix `DS 3`
- Evaluating a postfix expression `DS 3`
- Queue using an array `DS 3`
- Queue using a linked list `DS 3`
- Circular queue `DS 3`
- Deque `DS 3`
- Priority queue `DS 3`
- Queue using two stacks `extra`

## 7. Trees

- Binary tree terms and types: full, complete, extended (explainer) `DS 4`
- Binary tree: array and linked representation `DS 4`
- Traversals: preorder, inorder, postorder, level order `DS 4`
- Building a tree from its traversals `extra`
- Expression tree `DS 4`
- Threaded binary tree `extra`
- Binary search tree `ADA 1`
- AVL tree `ADS 3`
- Red-black tree `ADA 1, ADS 3`
- Splay tree `ADS 3`
- Treap `extra`
- Scapegoat tree `extra`
- Multi-way search tree `ADS 3`
- 2-3-4 tree `ADS 3`
- B-tree `ADS 3, AA 3`
- B+ tree `ADS 3, AA 3`
- Trie `ADS 3`
- Compressed trie (radix tree) `ADS 3`
- Ternary search tree `extra`
- Skip list `extra`
- Disjoint sets (union-find) `extra`
- Lowest common ancestor `extra`

## 8. Heaps

- Min heap `ADS 2`
- Max heap `ADS 2`
- Building a heap in linear time `ADS 2`
- Min-max heap `ADS 2`
- Deap `ADS 2`
- Leftist heap `ADS 2`
- Skew heap `ADS 2`
- Binomial heap `ADS 2`
- Lazy binomial heap `ADS 2`
- Fibonacci heap `ADS 2`
- Pairing heap `extra`
- D-ary heap `extra`
- Heap and search tree compared (explainer) `ADS 1`

## 9. Hashing

- Dictionary and hash functions: division, multiplication, mid-square, folding `ADS 1, DS 4`
- Separate chaining `ADS 1, DS 4`
- Linear probing `ADS 1, DS 4`
- Quadratic probing `ADS 1, DS 4`
- Double hashing `ADS 1, DS 4`
- Rehashing `ADS 1`
- Universal hashing `ADS 1`
- Perfect hashing `ADS 1`
- Cuckoo hashing `extra`
- Extendible hashing `extra`
- Bloom filter `extra`

## 10. Range queries and spatial trees

- Prefix sums (static range sum) `ADS 4`
- Segment tree: range sum `ADS 4`
- Segment tree: range minimum `ADS 4`
- Segment tree: range update with lazy propagation `ADS 4`
- Dynamic segment tree `ADS 4`
- Segment tree for intervals (stabbing queries) `ADS 4`
- Interval tree `extra`
- Fenwick tree `extra`
- Sparse table `extra`
- Square root decomposition `extra`
- Point quadtree `ADS 4`
- Region quadtree `ADS 4`
- K-D tree (3D) `ADS 4`
- TV-tree `ADS 4`
- Range tree `AA 2`
- R-tree `extra`

## 11. Geometric algorithms

- Orientation and turning direction `ADS 4, AA 2`
- Do two segments intersect? `ADS 4, AA 2`
- Any intersection: Shamos-Hoey sweep `AA 2`
- All intersections: Bentley-Ottmann sweep `ADS 4, AA 2`
- Map overlay `ADS 4`
- Voronoi diagram `ADS 4`
- Delaunay triangulation `extra`
- Orthogonal range searching `AA 2`
- Point location `AA 2`
- Point in polygon `AA 2`
- Convex hull: Graham scan `extra`
- Convex hull: Jarvis march `extra`
- Convex hull: Quickhull `extra`
- Closest pair of points `extra`

## 12. Graphs

- Graph terms: directed, multigraph, weighted (explainer) `DS 4`
- Graph representations: adjacency matrix and list `DS 4, ADA 3`
- Path matrix: Warshall's algorithm `DS 4`
- Breadth-first search `ADA 3, ADA Lab`
- Depth-first search `ADA 3, ADA Lab`
- Connected components `ADA 3`
- Cycle detection `extra`
- Bipartite check `extra`
- Topological sort: DFS `ADA 3, AA 2`
- Topological sort: Kahn `ADA 3, AA 2`
- Strongly connected components: Kosaraju `ADA 3, AA 2`
- Strongly connected components: Tarjan `ADA 3, AA 2`
- Articulation points and bridges `ADA 3`
- Biconnected components `ADA 3`
- Euler path and circuit: Hierholzer `extra`
- Shortest paths in a DAG `AA 2`
- Dijkstra: array version `ADA 2, ADA 3`
- Dijkstra: heap version `ADA 3`
- Bellman-Ford `ADA 3`
- Floyd-Warshall `ADA 3`
- Johnson's algorithm `AA 2`
- A* search `extra`
- Prim's algorithm `ADA 2, ADA Lab`
- Kruskal's algorithm `ADA 2, ADA Lab`
- Borůvka's algorithm `extra`
- Maximum flow: Ford-Fulkerson `extra`
- Maximum flow: Edmonds-Karp `extra`
- Maximum flow: Dinic `extra`
- Bipartite matching: augmenting paths `extra`
- Bipartite matching: Hopcroft-Karp `extra`
- Assignment problem: Hungarian method `extra`

## 13. Greedy algorithms

- Fractional knapsack `ADA 2, ADA Lab`
- Activity selection `extra`
- Job sequencing with deadlines: greedy `ADA 2`
- Optimal merge pattern `extra`
- Huffman coding `ADS 1`

## 14. Dynamic programming

- Fibonacci: recursion, memoization and table `ADA 2`
- 0/1 knapsack `ADA 2, ADA Lab`
- Longest common subsequence `ADA 2`
- Matrix chain multiplication `ADA 2, AA 1`
- Optimal binary search tree `AA 1`
- Travelling salesman: Held-Karp `ADA 2, AA 1`
- Multistage graph `AA 1`
- Coin change `extra`
- Edit distance `extra`
- Longest increasing subsequence `extra`
- Rod cutting `extra`

## 15. Backtracking and branch and bound

- N-Queens `AA 3, ADA 4`
- Sum of subsets `AA 3, ADA 4`
- Hamiltonian cycle `AA 3, ADA 4`
- Graph colouring `ADA 4`
- Permutations `extra`
- Rat in a maze `extra`
- Knight's tour `extra`
- Sudoku `extra`
- Job sequencing with deadlines: branch and bound `AA 3`
- Travelling salesman: branch and bound `AA 3`
- 0/1 knapsack: branch and bound `extra`
- 15-puzzle `extra`

## 16. String matching

- Naive string matching `ADA 4`
- Finite automaton matching `ADA 4`
- Knuth-Morris-Pratt `ADA 4`
- Boyer-Moore `ADA 4`
- Rabin-Karp `extra`
- Z-algorithm `extra`
- Aho-Corasick `extra`
- Suffix array `extra`
- Suffix tree `extra`
- Manacher's algorithm `extra`

## 17. File compression

- Run-length encoding `ADS 1`
- LZ77 `ADS 1`
- LZW `ADS 1`
- Burrows-Wheeler transform `extra`
- Arithmetic coding `extra`

## 18. NP problems and approximation

- P, NP, NP-hard and NP-complete (explainer) `ADA 4, ADS 1`
- Satisfiability (SAT and 3-SAT) `ADA 4, ADS 1`
- Reduction: 3-SAT to clique `ADA 4, ADS 1`
- Reduction: clique to vertex cover `ADA 4, ADS 1`
- Reduction: Hamiltonian cycle to travelling salesman `ADA 4, ADS 1`
- Vertex cover: 2-approximation `AA 4`
- Travelling salesman: MST 2-approximation `AA 4`
- Travelling salesman: Christofides `extra`
- Set cover: greedy approximation `extra`
- Bin packing: first fit `extra`

## 19. Randomized algorithms

- Las Vegas and Monte Carlo compared (explainer) `AA 4, ADS 1`
- Estimating pi `AA 4`
- Miller-Rabin primality test `AA 4`
- Karger's minimum cut `AA 4`
- Freivalds' matrix check `extra`
- Fisher-Yates shuffle `extra`
- Reservoir sampling `extra`

## Please check with your professor

These syllabus phrases can mean more than one thing. This is how I read them.

| Syllabus phrase | How I read it |
|---|---|
| "Approximate selection algorithm" (ADS 1) | Finding a value near the wanted rank by sampling. Exact methods are listed separately. |
| "Deeps" (ADS 2) | Deaps, the double-ended heaps named in the other ADS version |
| "Point trees" (ADS 4) | Point quadtrees |
| "Segment trees, static and dynamic" (ADS 4) | Both the range-query kind and the interval kind |
| "Map overlay detection" (ADS 4) | Overlaying two maps, as in the de Berg geometry textbook |
| "Geometric searching algorithms" (AA 2) | Range searching and point location |
| "TV-trees" (ADS 4) | Telescopic-vector trees. They are rarely taught, so your professor's notes would help. |
