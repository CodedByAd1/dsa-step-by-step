/** k: control word, f: function, v: variable, n: number, c: comment, '': plain words. */
export type Token = [text: string, kind: '' | 'k' | 'f' | 'v' | 'n' | 'c']

const CONTROL = new Set(['if', 'else', 'while', 'repeat', 'return', 'swap', 'skip'])

/** Splits pseudocode into coloured parts. A name is a variable if a function receives it, a line sets it, it is alone in brackets, or it is one letter other than the “a” in “a value”. */
export function colour(lines: string[]): Token[][] {
  const names = new Set<string>()
  for (const line of lines) {
    const head = /^\w+\((.*)\)$/.exec(line)
    for (const name of head ? head[1].split(', ') : []) names.add(name)
    const set = /^\s*(?:for )?(\w+) = /.exec(line)
    if (set) names.add(set[1])
  }
  return lines.map(line => {
    if (line.trim().startsWith('//')) return [[line, 'c']]
    // “for each” is a loop only at the start of a line. In “search for key” it is plain English.
    const loop = /^\s*for /.test(line)
    return [...line.matchAll(/(\w+)(\()?|\W+/g)].flatMap((m): Token[] => {
      const [all, word, call] = m
      if (!word) return [[all, '']]
      const article = word === 'a' && /^ \w{2}/.test(line.slice(m.index + 1))
      const alone = line[m.index - 1] === '(' && line[m.index + all.length] === ')' // height(left)
      const kind = call ? 'f' : CONTROL.has(word) || (loop && /^(for|each)$/.test(word)) ? 'k' : /^\d+$|^infinity$/.test(word) ? 'n' : names.has(word) || (word.length === 1 && !article) || alone ? 'v' : ''
      return call ? [[word, kind], ['(', '']] : [[word, kind]]
    })
  })
}
