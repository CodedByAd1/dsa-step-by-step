# University DSA visualizer comparison

Checked on 25 December 2026. Topic lists come from each site's own menu, page or public code, not from reviews.

## Main findings

1. **No single site covers a full course.** VisuAlgo is strongest on graphs and advanced algorithms but has no red-black tree, B-tree, trie, Huffman coding or KMP. USF has those trees but no Bellman-Ford, network flow or string matching.
2. **Basics are covered many times over, advanced topics hardly at all.** Sorting, BST, BFS/DFS, Dijkstra and minimum spanning trees are nearly everywhere. Segment trees, strongly connected components, treaps and Bellman-Ford are on one or two sites.
3. **Some common topics are on none of the eight.** These include Bloom filters, cuckoo hashing, Aho-Corasick, the Z-algorithm and lowest common ancestor.
4. **Most sites show, few test.** VisuAlgo, OpenDSA, TUM and Virtual Labs include quizzes or exercises. USF, Georgia Tech, Melbourne and Gnarley Trees mainly animate.

## The eight sites

| Site | University | What it does well | Main weakness |
|---|---|---|---|
| [VisuAlgo](https://visualgo.net/en) | National University of Singapore | 26 modules, your own input, pseudocode that follows the animation, lecture slides, auto-graded quiz | Missing several standard trees and string algorithms; poor on phones |
| [Data Structure Visualizations](https://www.cs.usfca.edu/~galles/visualization/Algorithms.html) | University of San Francisco (David Galles) | Broad list, simple, step back and forward, free to reuse | Little explanation, code shown on only a few pages, no quiz, dated look |
| [OpenDSA](https://opendsa-server.cs.vt.edu/) | Virginia Tech | Full textbook with slideshows and graded "do the steps yourself" exercises | AVL and splay trees are still pictures only; the "everything" book link is dead |
| [CS 1332 Visualization Tool](https://csvistool.com/) | Georgia Tech | Clean modern version of the USF tool, Big-O notes, dark mode, search | Follows one course only; no quiz |
| [Algorithms in Action](https://dev-aia.vercel.app/) | University of Melbourne | Pseudocode you can expand from summary to detail, in step with the animation | No lists, stacks, queues or dynamic programming; temporary hosting |
| [Graph Algorithms](https://algorithms.discrete.ma.tum.de/) | Technical University of Munich | Draw or upload a graph; pseudocode, log and exercises; English and German | Graph algorithms only, and no BFS or DFS |
| Virtual Labs [part 1](https://ds1-iiith.vlabs.ac.in/List%20of%20experiments.html), [part 2](https://ds2-iiith.vlabs.ac.in/List%20of%20experiments.html) | IIIT Hyderabad | Guided lab: pretest, demo, practice, exercise, quiz, posttest | About 20 beginner topics |
| [Gnarley Trees](https://kubokovac.eu/gnarley-trees/) | Student project, Comenius University, Bratislava (link seen in a related paper, not on the site) | The widest set of trees and heaps, including persistent ones | No sorting, graphs or hashing |

## Coverage table

**Yes** = animated or interactive. **Part** = limited, see notes. **–** = not found on the site's list.

| Topic | VisuAlgo | USF | OpenDSA | Georgia Tech | Melbourne | TUM | Virtual Labs | Gnarley |
|---|---|---|---|---|---|---|---|---|
| Linked list | Yes | Part (1) | Yes | Yes | – | – | Yes | – |
| Stack, queue | Yes | Yes | Yes | Yes | – | – | Yes | Part (2) |
| Hash table | Yes | Yes | Yes | Yes | Yes | – | Yes | – |
| Binary heap | Yes | Yes | Yes | Yes | Part (3) | – | Part (3) | Yes |
| Fibonacci, binomial, leftist, skew heaps | – | Yes | – | – | – | – | – | Yes |
| Binary search tree | Yes | Yes | Yes | Yes | Yes | – | Yes | Yes |
| AVL tree | Yes | Yes | Part (4) | Yes | Yes | – | – | Yes |
| Red-black tree | – | Yes | Yes | – | – | – | Yes | Yes |
| Splay tree | – | Yes | Part (4) | Yes | Yes | – | – | Yes |
| 2-3, 2-3-4 or B-tree | – | Yes | Yes | Yes | Yes | – | Yes | Yes |
| Skip list | – | – | Yes | Yes | – | – | – | Yes |
| Treap, scapegoat tree | – | – | – | – | – | – | – | Yes |
| Trie | – | Yes | Part (5) | – | Part (5) | – | Yes | Yes |
| Suffix tree or array | Yes | – | – | – | – | – | Yes | Yes |
| Segment tree | Yes | – | – | – | – | – | – | Yes (6) |
| Fenwick tree | Yes | – | – | – | – | – | – | Yes |
| Union-find | Yes | Yes | Yes | Yes | Yes | – | – | Yes |
| KD-tree, quadtree | – | – | Yes | – | – | – | – | Part (7) |
| Basic sorts | Yes | Yes | Yes | Yes | Yes | – | Yes | – |
| Shell sort | – | Yes | Yes | – | – | – | – | – |
| KMP, Boyer-Moore, Rabin-Karp | – | – | Yes | Yes | Part (8) | – | Part (8) | – |
| BFS, DFS | Yes | Yes | Yes | Yes | Yes | – | Yes | – |
| Topological sort | Yes | Yes | Yes | – | – | – | Yes | – |
| Strongly connected components | Yes | Yes | – | – | – | – | – | – |
| Bridges, articulation points | Yes | – | – | – | – | – | – | – |
| Dijkstra | Yes | Yes | Yes | Yes | Yes | Yes | Yes | – |
| Bellman-Ford | Yes | – | – | – | – | Yes | – | – |
| Floyd-Warshall | – | Yes | Part (4) | Yes | Part (9) | Yes | – | – |
| A* | – | – | – | – | Yes | Yes | – | – |
| Prim, Kruskal | Yes | Yes | Yes | Yes | Yes | Yes | Yes | – |
| Maximum flow | Yes | – | – | – | – | Yes | – | – |
| Graph matching | Yes | – | – | – | – | Yes | – | – |
| Dynamic programming | Yes | Yes | Yes | Part (10) | – | – | – | – |
| Huffman coding | – | Part (1) | Yes | – | – | – | – | – |
| Convex hull | Yes | – | – | – | Yes | – | – | – |
| NP-complete reductions | Yes | – | Yes | – | – | – | – | – |

Notes

1. Only in the old Java download, which USF says it no longer maintains.
2. Persistent stack only.
3. Shown through heapsort, not as its own structure.
4. Explained with still diagrams, not an animation.
5. OpenDSA has one short trie slideshow. Melbourne's radix trie is labelled a prototype.
6. Listed as "interval tree"; its description matches a segment tree.
7. KD-tree and range tree, no quadtree.
8. Melbourne has brute force and Horspool. Virtual Labs has KMP only.
9. In the code but switched off in the menu. The menu does have Warshall's transitive closure.
10. Longest common subsequence only, apart from Floyd-Warshall.

## Missing from all eight

A keyword search of every list found no visualization for:

- **Hashing and probabilistic:** Bloom filter, cuckoo hashing, count-min sketch, HyperLogLog
- **Strings:** Aho-Corasick, Z-algorithm, Manacher
- **Trees:** lowest common ancestor, link-cut tree, van Emde Boas tree, R-tree, LSM tree
- **Graphs:** Johnson's algorithm. Borůvka is mentioned by VisuAlgo but not animated.
- **Geometry:** Voronoi diagram, Delaunay triangulation, sweep line, Quickhull
- **Real library sorts:** Timsort, introsort

## Site details

### VisuAlgo (Singapore)

- **Covers:** array, sorting, bitmask, linked list, stack, queue, deque, heap, hash table, BST/AVL, graph structures, union-find, Fenwick tree, segment tree, recursion tree, graph traversal, MST, shortest paths, cycle finding, suffix tree, suffix array, polygon, convex hull, network flow, matching, vertex cover, Steiner tree, travelling salesperson, NP reductions.
- **Special strength:** draws the recursion tree of a recursive function you write in JavaScript.
- **Limits it states itself:** rank and select on a BST are [not visualized](https://visualgo.net/en/bst); the [suffix tree](https://visualgo.net/en/suffixtree) is built instantly with the details left out; weighted matching works [only for bipartite graphs](https://visualgo.net/en/matching); Borůvka is [not discussed](https://visualgo.net/en/mst).
- **Access:** some slide answers are hidden from everyone but lecturers. Copying or forking the site is not allowed.
- **Phones:** it recommends at least 1366x768. In a phone-sized portrait window the BST page only asked me to rotate the device.
- **User test:** a [2023 study](https://ceur-ws.org/Vol-3484/AIED-GEL23_paper_1_CEUR.pdf) reported confusion about what to do, wordy text and too little feedback. It had only five students and tested only bubble sort.

### USF Data Structure Visualizations (San Francisco)

- **Covers:** the widest classic list, plus N-Queens, 2D and 3D matrix transformations, ternary search tree and radix tree.
- **Lacks:** segment and Fenwick trees, skip list, Bellman-Ford, A*, flow, matching, convex hull, string matching.
- **Known quirk:** it compares values as text, so its [FAQ](https://www.cs.usfca.edu/~galles/visualization/faq.html) says negative numbers sort wrongly.
- **Phones:** the FAQ says graph algorithms need a canvas 1000 pixels wide.
- **Better-kept copies:** [Chalmers and Gothenburg](https://chalmersgu-data-structure-courses.github.io/visualization/) add a 2-3 tree. [UBC Okanagan](https://cmps-people.ok.ubc.ca/ylucet/DS/Algorithms.html) adds skip lists, KMP, Boyer-Moore and Huffman coding.

### OpenDSA (Virginia Tech)

- **Covers beyond the usual:** buffer pools, external sorting, memory allocation, self-organizing lists, B+ trees, PR quadtree, KD-tree, perfect hashing, FFT, automata and formal languages.
- **Lacks:** Bellman-Ford, network flow, segment and Fenwick trees, suffix structures, convex hull.
- **Practical problem:** visuals are spread across textbook chapters and an [exercise list](https://opendsa-server.cs.vt.edu/embed/), so finding one animation is slow. The link to the book holding every module returned "404 not found". The [main data structures book](https://opendsa-server.cs.vt.edu/ODSA/Books/CS3/html/index.html) works.

### CS 1332 Visualization Tool (Georgia Tech)

- **Covers beyond the usual:** deques, circular lists, cocktail sort, quickselect, LRU cache, Boyer-Moore with the Galil rule.
- **Lacks:** red-black tree, trie, topological sort, Bellman-Ford, flow, Huffman coding, segment tree, most dynamic programming.
- **Uneven help:** pseudocode exists for lists, sorts, strings and most graph algorithms, but not for AVL, heap, B-tree, skip list or hash maps. The AVL page showed only hints and Big-O.

### Algorithms in Action (Melbourne)

- **Covers:** 36 menu entries, including five kinds of merge sort and three convex hull methods.
- **Lacks:** lists, stacks, queues, red-black tree, topological sort, Bellman-Ford, flow, dynamic programming, KMP.
- **Hosting:** its [project page](https://algorithms-in-action.github.io/) says the main hosting is broken and advises installing it elsewhere for serious use.

### Graph Algorithms (Munich)

- **Covers:** Prim, Kruskal, Dijkstra, Bellman-Ford, Floyd-Warshall, A*, Ford-Fulkerson, cycle cancelling, Hopcroft-Karp, Hungarian method, Blossom algorithm, Hierholzer, Chinese postman, travelling salesperson game.
- **Lacks:** BFS, DFS, topological sort, strongly connected components, and everything that is not a graph.

### Virtual Labs (IIIT Hyderabad)

- **Covers:** bubble, merge, heap, quick, selection and radix sort; BFS, DFS; tree traversal, BST; stacks, queues, infix to postfix; unsorted array search, hash tables; linked lists, polynomial arithmetic; topological sort, MST, Dijkstra; 2-3 tree, red-black tree; tries, suffix trees; KMP.
- **Lacks:** AVL, union-find, dynamic programming, Bellman-Ford, flow, segment tree.

### Gnarley Trees (Bratislava)

- **Covers beyond the usual:** AA tree, scapegoat tree, treap, pairing heap, d-ary heap, wavelet tree, FM-index, range tree, persistent trees.
- **Lacks:** sorting, graphs, hash tables, string matching such as KMP, dynamic programming.

## Related university tools

- [Python Tutor](https://pythontutor.com/) steps through your own code. It is not an algorithm library, and its [limits page](https://github.com/pythontutor-dev/pythontutor/blob/master/unsupported-features.md) rules out runs over about 1,000 steps.
- [METAL](https://courses.teresco.org/metal/) runs graph algorithms on real highway maps.
- [BRIDGES](https://bridgesuncc.github.io/) draws the data structures in a student's own assignment.
- [Y. Daniel Liang's animations](https://liveexample.pearsoncmg.com/liang/animation/animation.html) accompany his textbooks.

One search found no official visualizer from MIT, Stanford, Harvard, Princeton or Berkeley. That is weak evidence, not proof.

## What the research says

- A Virginia Tech [survey of over 500 visualizations](https://people.cs.vt.edu/~shaffer/Papers/ShafferTOCE11) (2010) found many were low quality and coverage leaned towards easy topics. Sorting alone had 130 entries, against 4 for network flow and 6 for string matching. The table above shows a similar pattern today.
- A [2002 review of 24 studies](https://www.academia.edu/15636659/A_Meta_Study_of_Algorithm_Visualization_Effectiveness) concluded that how students use a visualization matters more than what it shows. I read only summaries of this paper.

## Openings for a new site

These are my conclusions from the gaps above.

1. **One consistent site for a whole course.** Today a student needs at least two.
2. **Red-black tree, B-tree, trie, Huffman and KMP with VisuAlgo-level explanation.** Demand is standard; VisuAlgo has none of them.
3. **A quiz or "predict the next step" on every topic.** Only some sites test the learner.
4. **A real phone layout.** VisuAlgo, USF and Georgia Tech all fit badly in the phone-sized window I tried.
5. **Side-by-side comparison on one page.** VisuAlgo's own tip is to open two browser windows.
6. **The missing topics**, starting with lowest common ancestor, Bloom filter and Aho-Corasick.

## How this was checked, and limits

- I read topic lists for all eight sites. I opened six in a browser: VisuAlgo, USF, Georgia Tech, Melbourne, Munich and Gnarley Trees. I did not run every animation.
- Sites were chosen for being well known and university-made. I found no reliable traffic figures, so the order is not a popularity ranking.
- "–" means not on the site's list. A topic could still be mentioned in text.
- Phone checks used an emulated window, not a real phone.
