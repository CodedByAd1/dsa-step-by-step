import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Fill the places from the back. Each time, draw one of the cards that are left at random.',
  picture: 'Put all cards into a hat. Draw one without looking, and lay it down. Draw the next one, and so on. When the hat is empty, the cards lie in a fair random order.',
  how: [
    'Begin with the last place, i = n - 1.',
    'Draw a random place j from 0 to i. The place i itself may be drawn, too.',
    'Swap the cards in places i and j. Now place i is finished.',
    'Go on with the place before it, until only one card is left.',
    'Every order is equally likely: n choices for the last place, n - 1 for the next one, and so on. That is n! different ways, one for each order.',
  ],
  cost: [
    { name: 'Time', value: 'O(n)', why: 'One random number and one swap for each place.' },
    { name: 'Extra space', value: 'O(1)', why: 'The cards are swapped inside the list.' },
  ],
  use: ['Card games, playlists and quiz questions.', 'Dividing people into groups fairly.', 'Mixing the input before an algorithm that is slow for sorted lists.'],
  avoid: ['Drawing j from all n places each time. It looks similar, but some orders become more likely than others.', 'Sorting by a random number for each card. It works, but it takes O(n log n).', 'Real money. There, the random numbers must be impossible to guess.'],
  optimized: 'There is no separate version. Every card has to be moved, so O(n) cannot be beaten. In real programs, use random.shuffle in Python or std::shuffle in C++. Both work this way.',
}
