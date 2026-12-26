import all from './topics.json' with { type: 'json' }

export interface TopicInfo { slug: string; name: string; category: string; syllabus: string[] }
export const topics: TopicInfo[] = all

/** Topics that are built. Each has a folder in src/topics and an entry in components/loaders.ts. */
export const ready = [
  'singly-linked-list', 'doubly-linked-list', 'circular-linked-list', 'circular-doubly-linked-list',
  'overflow-underflow-and-the-free-list', 'reversing-a-linked-list', 'merging-two-sorted-lists', 'cycle-detection-tortoise-and-hare', 'polynomial-addition-with-linked-lists',
  'stack-using-an-array', 'stack-using-a-linked-list', 'balanced-brackets', 'infix-to-postfix', 'infix-to-prefix', 'evaluating-a-postfix-expression',
  'queue-using-an-array', 'queue-using-a-linked-list', 'circular-queue', 'deque', 'priority-queue', 'queue-using-two-stacks',
  'bubble-sort', 'cocktail-sort', 'selection-sort', 'insertion-sort', 'shell-sort', 'merge-sort',
  'quick-sort-lomuto-partition', 'quick-sort-hoare-partition', 'randomized-quick-sort', 'three-way-quick-sort', 'heap-sort',
  'counting-sort', 'radix-sort', 'bucket-sort', 'tree-sort', 'timsort', 'introsort', 'external-merge-sort',
  'avl-tree', 'dijkstra-heap-version', 'longest-common-subsequence', 'k-d-tree',
]

/** Shown with a picture on the home page. */
export const featured = ['quick-sort-lomuto-partition', 'doubly-linked-list', 'avl-tree', 'circular-queue', 'dijkstra-heap-version', 'radix-sort', 'longest-common-subsequence', 'k-d-tree', 'tree-sort']

/** Only topics that solve the same problem can be compared. `first` is the pair shown at the start. */
export const groups: { name: string; slugs: string[]; first: [string, string] }[] = [
  {
    name: 'Sorting',
    // External merge sort is left out: it sorts a file that does not fit in memory, which is a different problem.
    slugs: topics.filter(t => t.category === 'Sorting' && ready.includes(t.slug) && t.slug !== 'external-merge-sort').map(t => t.slug),
    first: ['quick-sort-lomuto-partition', 'merge-sort'],
  },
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
]

export const courses = [
  { code: 'DS', name: 'Data Structures', units: ['Introduction', 'Linked list', 'Stacks and queues', 'Trees and graphs'] },
  { code: 'ADA', name: 'Analysis & Design of Algorithms', units: ['Algorithm analysis, divide and conquer', 'Greedy and dynamic programming', 'Graphs', 'String matching, backtracking and NP problems'] },
  { code: 'ADS', name: 'Advanced Data Structure', units: ['Analysis of algorithms', 'Heaps', 'Trees', 'Advanced trees and geometric algorithms'] },
  { code: 'AA', name: 'Advanced Algorithms', units: ['Amortized analysis and dynamic programming', 'Graphs and computational geometry', 'Backtracking and branch and bound', 'Approximation and randomized algorithms'] },
  { code: 'ADA Lab', name: 'Algorithms Lab', units: [] },
]
