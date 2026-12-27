import { lazyHeap } from '../../engine/forest.ts'
import { inserts } from '../../engine/heaps.ts'

// The last operation cuts off two nodes, because the parent has lost a child before.
export default lazyHeap({ slug: 'fibonacci-heap', title: 'Fibonacci heap', cuts: true, start: { ops: [...inserts(3, 10, 24, 17, 30, 26, 46, 35, 41), ['take'], ['lower', 46, 15], ['lower', 35, 5]] } })
