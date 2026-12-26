import all from './topics.json' with { type: 'json' }

export interface TopicInfo { slug: string; name: string; category: string; syllabus: string[] }
export const topics: TopicInfo[] = all

/** Topics that are built. Each has a folder in src/topics and an entry in components/loaders.ts. */
export const ready = ['quick-sort-lomuto-partition', 'merge-sort', 'avl-tree', 'dijkstra-heap-version', 'longest-common-subsequence', 'k-d-tree']

/** Only algorithms that solve the same problem can be compared. */
export const groups: { name: string; slugs: string[] }[] = [{ name: 'Sorting', slugs: ['quick-sort-lomuto-partition', 'merge-sort'] }]

export const courses = [
  { code: 'DS', name: 'Data Structures', units: ['Introduction', 'Linked list', 'Stacks and queues', 'Trees and graphs'] },
  { code: 'ADA', name: 'Analysis & Design of Algorithms', units: ['Algorithm analysis, divide and conquer', 'Greedy and dynamic programming', 'Graphs', 'String matching, backtracking and NP problems'] },
  { code: 'ADS', name: 'Advanced Data Structure', units: ['Analysis of algorithms', 'Heaps', 'Trees', 'Advanced trees and geometric algorithms'] },
  { code: 'AA', name: 'Advanced Algorithms', units: ['Amortized analysis and dynamic programming', 'Graphs and computational geometry', 'Backtracking and branch and bound', 'Approximation and randomized algorithms'] },
  { code: 'ADA Lab', name: 'Algorithms Lab', units: [] },
]
