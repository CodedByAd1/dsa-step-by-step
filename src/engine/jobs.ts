import { letter } from './table.ts'

/** Jobs of one hour each. A job only pays if it is done by its deadline. */
export type Jobs = [deadline: number, profit: number][]

export const jobsText = {
  fields: ['Jobs: deadline profit / next job'],
  samples: [['2 60 / 1 100 / 3 20 / 2 40 / 1 20'], ['4 20 / 1 10 / 1 40 / 1 30'], ['2 100 / 1 19 / 2 27 / 1 25 / 3 15'], ['3 35 / 4 30 / 4 25 / 2 20 / 3 15 / 1 12'], ['1 50 / 1 40 / 1 30']],
  read([text]: string[], max: number): Jobs | string {
    const parts = text.split('/').map(p => p.trim().split(/[\s,]+/).filter(Boolean))
    if (parts.length > max) return `Enter up to ${max} jobs, with a / between them. You have ${parts.length}.`
    const odd = parts.findIndex(p => p.length !== 2 || !/^[1-8]$/.test(p[0]) || !/^\d{1,3}$/.test(p[1]) || Number(p[1]) < 1)
    return odd >= 0 ? `Job ${letter(odd)} needs a deadline from 1 to 8 and a profit from 1 to 999, such as 2 60.` : parts.map(([d, p]) => [Number(d), Number(p)])
  },
  show: (jobs: Jobs) => [jobs.map(j => j.join(' ')).join(' / ')],
}
