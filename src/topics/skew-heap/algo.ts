import { twinHeap } from '../../engine/forest.ts'
import { inserts } from '../../engine/heaps.ts'

export default twinHeap({ slug: 'skew-heap', title: 'Skew heap', skew: true, start: { ops: [...inserts(5, 21, 14, 38, 27, 9, 45, 18, 33, 12), ['take']] } })
