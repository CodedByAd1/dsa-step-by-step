import { lazyHeap } from '../../engine/forest.ts'
import { inserts } from '../../engine/heaps.ts'

export default lazyHeap({ slug: 'lazy-binomial-heap', title: 'Lazy binomial heap', start: { ops: [...inserts(24, 10, 37, 19, 6, 42, 15, 28), ['take']] } })
