import { binomialHeap } from '../../engine/forest.ts'
import { inserts } from '../../engine/heaps.ts'

export default binomialHeap({ slug: 'binomial-heap', title: 'Binomial heap', start: { ops: inserts(24, 10, 37, 19, 6, 42, 15, 28, 51, 33, 12, 8) } })
