import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Each job takes one hour and has a deadline. Do the best paid jobs, each as late as possible.',
  picture: 'You repair phones, one each hour. Every customer names a price and a latest time. You begin with the customer who pays most and write the name into the last free hour before that time. The early hours stay open for people in a hurry.',
  how: [
    'Sort the jobs by profit, the highest first.',
    'For each job, look at the hour of its deadline.',
    'If that hour is taken, try the hour before, and so on.',
    'Do the job in the first free hour you find. If there is none, leave it out.',
  ],
  cost: [
    { name: 'Time', value: 'O(n²)', why: 'In the worst case, each job has to look at all hours that are already taken.' },
    { name: 'Time, optimized', value: 'O(n log n)', why: 'A disjoint set finds the free hour almost at once, so only the sorting counts.' },
    { name: 'Space', value: 'O(n)', why: 'One place for each hour.' },
  ],
  use: ['Work on one machine, where each order takes the same time.', 'Choosing which adverts to show before they run out.'],
  avoid: ['The jobs take different times. Then this order can be wrong, and the problem is much harder.', 'Late jobs still have to be done, but cost a fine. That needs a different plan.'],
  optimized: 'Keeps the hours in a disjoint set, as in union-find. Each taken hour points to the one before it, so the latest free hour is found without trying them one by one.',
}
