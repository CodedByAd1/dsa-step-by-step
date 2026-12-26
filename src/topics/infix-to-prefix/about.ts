import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Rewrite A + B as + A B, with each operator in front of its two values.',
  picture: 'Read a sentence in a mirror, do the job you already know, and look in the mirror again. The two mirrors cancel out, and the operators end up in front.',
  how: [
    'Turn the whole expression round, and swap each ( with ), so the brackets still open before they close.',
    'Run the postfix method on it. Values go to the output, and operators wait on the stack.',
    'One rule changes. Because everything is reversed, an equally strong operator now stays on the stack, and only an equal ^ leaves.',
    'Turn the output round again. That is the prefix form.',
  ],
  cost: [
    { name: 'Time', value: 'O(n)', why: 'Two reversals and one walk, and each of them reads every symbol once.' },
    { name: 'Space', value: 'O(n)', why: 'The stack and the reversed copy.' },
  ],
  use: ['Some languages, such as Lisp, write their expressions this way.', 'You want each operator to say what is coming before its values arrive.'],
  avoid: ['You only want the result. Postfix is simpler to work out from left to right.', 'You could build a tree of the expression instead. Reading that tree gives prefix, infix and postfix.'],
  optimized: 'There is no separate version. Each symbol is handled in a fixed number of steps.',
}
