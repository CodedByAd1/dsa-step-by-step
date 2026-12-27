/** Every generator takes its source of randomness, so tests can repeat a run exactly. */
export type Rnd = () => number

export const pickInt = (low: number, high: number, rnd: Rnd = Math.random) => low + Math.floor(rnd() * (high - low + 1))

export function shuffle<T>(items: T[], rnd: Rnd = Math.random) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = pickInt(0, i, rnd)
    ;[items[i], items[j]] = [items[j], items[i]]
  }
  return items
}

/** The pages are built before anyone opens them, so a random first run has to make the same choices every time. */
export function fixed(seed = 11): Rnd {
  return () => (seed = (seed * 48271) % 2147483647) / 2147483647
}

/** The same seed always gives the same random numbers. The first ones are thrown away, because small seeds begin alike. */
export function fromSeed(seed: number): Rnd {
  const rnd = fixed(seed * 7919 + 13)
  rnd()
  rnd()
  return rnd
}
/** A seed from 1 to 999, or 0 if the text is no such number. */
export const readSeed = (text: string) => (/^\s*\d{1,3}\s*$/.test(text) ? Number(text) : 0)
export const SEED = 'Choose a seed from 1 to 999. The same seed gives the same random numbers.'

export type Order = 'random' | 'nearly' | 'reversed' | 'repeats'

export function numbers(n: number, order: Order, rnd: Rnd = Math.random) {
  if (order === 'repeats') {
    const few = [15, 35, 60, 90]
    return Array.from({ length: n }, () => few[pickInt(0, 3, rnd)])
  }
  const a = Array.from({ length: n }, () => pickInt(5, 99, rnd))
  if (order === 'reversed') a.sort((x, y) => y - x)
  if (order === 'nearly') {
    a.sort((x, y) => x - y)
    for (let k = 0; k < Math.max(1, n / 8); k++) {
      const i = pickInt(0, n - 2, rnd)
      ;[a[i], a[i + 1]] = [a[i + 1], a[i]]
    }
  }
  return a
}

/** Points with no repeated coordinate on any axis, spread over 5 to 95. */
export function points(n: number, dims: number, rnd: Rnd = Math.random) {
  const axes = Array.from({ length: dims }, () =>
    shuffle(Array.from({ length: n }, (_, i) => Math.round(5 + ((i + 0.5) * 90) / n)), rnd))
  return Array.from({ length: n }, (_, i) => axes.map(a => a[i]))
}

/** A number from 0 to 1 that looks random, but is always the same for the same key. */
export function chance(key: number) {
  let t = Math.imul(key + 41, 0x9e3779b1)
  t = Math.imul(t ^ (t >>> 15), 0x85ebca6b)
  t = Math.imul(t ^ (t >>> 13), 0xc2b2ae35)
  return ((t ^ (t >>> 16)) >>> 0) / 2 ** 32
}
