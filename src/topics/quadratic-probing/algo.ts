import type { OpsInput, Topic } from '../../engine/types.ts'
import { M, probe, probeCode, probing, type Table } from '../../engine/hashing.ts'

const place = (key: number, i: number) => (key + i * i) % M
const topic: Topic<OpsInput, Table> = {
  slug: 'quadratic-probing',
  title: 'Quadratic probing',
  ...probing,
  pseudo: probeCode('  for i = 0 to m / 2, rounded down', '(key mod m + i * i) mod m'),
  run: input => probe(input, {
    place,
    sum: (key, i) => (i ? `(${key} mod ${M} + ${i} × ${i}) mod ${M} = (${key % M} + ${i * i}) mod ${M} = ${place(key, i)}` : `${key} mod ${M} = ${place(key, 0)}`),
    // With a prime m, later squares only lead back to the same places.
    tries: Math.floor(M / 2) + 1,
    stuck: `All ${Math.floor(M / 2) + 1} places that this key can reach are taken. That can only happen when the table is more than half full.`,
  }),
}
export default topic
