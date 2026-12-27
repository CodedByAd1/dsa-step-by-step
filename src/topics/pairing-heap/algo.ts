import { pairingHeap } from '../../engine/forest.ts'
import { inserts } from '../../engine/heaps.ts'

export default pairingHeap({ slug: 'pairing-heap', title: 'Pairing heap', start: { ops: [...inserts(4, 19, 11, 32, 25, 16, 40, 9), ['take']] } })
