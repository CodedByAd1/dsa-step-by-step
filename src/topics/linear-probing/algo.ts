import type { OpsInput, Topic } from '../../engine/types.ts'
import { M, probe, probeCode, probing, type Table } from '../../engine/hashing.ts'

const topic: Topic<OpsInput, Table> = {
  slug: 'linear-probing',
  title: 'Linear probing',
  ...probing,
  pseudo: probeCode('  for i = 0 to m - 1', '(key mod m + i) mod m'),
  run: input => probe(input, {
    place: (key, i) => (key + i) % M,
    sum: (key, i) => (i ? `(${key} mod ${M} + ${i}) mod ${M} = (${key % M} + ${i}) mod ${M} = ${(key + i) % M}` : `${key} mod ${M} = ${key % M}`),
    tries: M,
    stuck: 'Every place has been tried.',
  }),
}
export default topic
