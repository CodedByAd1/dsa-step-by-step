import { letter } from './table.ts'

/** Things to pack, and how much the bag can carry. */
export interface Bag { items: [weight: number, value: number][]; size: number }

/** Reads the items and the bag. The two limits depend on how much room the picture has. */
export const bagText = (mostItems: (max: number) => number, largest: (max: number) => number) => ({
  fields: ['Items: weight value / next item', 'Bag size in kg'],
  samples: [['1 1 / 3 4 / 4 5 / 5 7', '7'], ['4 40 / 3 30 / 3 30 / 2 15', '6'], ['1 6 / 2 10 / 3 12', '5'], ['5 50 / 4 40 / 6 60 / 3 20 / 2 11', '10'], ['7 42 / 3 12 / 4 40 / 5 25', '10'], ['2 3 / 3 4 / 4 5 / 5 8 / 9 10 / 1 1', '14']],
  read([text, wanted]: string[], max: number): Bag | string {
    const most = mostItems(max)
    const items = text.split('/').map(p => p.trim().split(/[\s,]+/).filter(Boolean))
    if (items.length > most) return `Enter up to ${most} items, with a / between them. You have ${items.length}.`
    const wrong = items.findIndex(p => p.length !== 2)
    if (wrong >= 0) return `Item ${letter(wrong)} needs two numbers, its weight and its value, such as 3 20.`
    const bad = items.flat().find(v => !/^\d{1,2}$/.test(v) || Number(v) < 1)
    if (bad !== undefined) return `“${bad.slice(0, 12)}” will not work. Use whole numbers from 1 to 99.`
    const size = /^\s*\d{1,2}\s*$/.test(wanted) ? Number(wanted) : 0
    return size >= 1 && size <= largest(max) ? { items: items.map(([a, b]) => [Number(a), Number(b)]), size } : `Choose a bag from 1 to ${largest(max)} kg.`
  },
  show: ({ items, size }: Bag) => [items.map(p => p.join(' ')).join(' / '), String(size)],
})
