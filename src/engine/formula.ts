import { pickInt, type Rnd, shuffle } from './random.ts'

/** A variable, such as A, or its opposite, written -A. */
export type Literal = string
/** At least one of its literals has to be true. */
export type Clause = Literal[]
export const not = (l: Literal): Literal => (l[0] === '-' ? l.slice(1) : `-${l}`)
export const shown = (l: Literal) => l.replace('-', '¬')
export const variables = (clauses: Clause[]) => [...new Set(clauses.flat().map(l => l.replace('-', '')))].sort()
/** (A or ¬B) */
export const spoken = (c: Clause) => c.map(shown).join(' or ')

/** Reads clauses such as A B -C / -A C. */
export function readClauses(text: string, min: number, max: number, letters: number): Clause[] | string {
  const parts = text.toUpperCase().replace(/[−–!~¬]\s*/g, '-').split('/').map(c => c.trim().split(/[\s,]+/).filter(Boolean))
  if (parts.length < min || parts.length > max) return `Enter ${min} to ${max} clauses, with a / between them. You have ${text.trim() ? parts.length : 0}.`
  const bad = parts.flat().find(l => !/^-?[A-Z]$/.test(l))
  if (bad !== undefined) return `“${bad.slice(0, 12).toLowerCase()}” will not work. Write letters, with a minus for “not”, such as A -B C.`
  const wrong = parts.findIndex(c => c.length < 1 || c.length > 3)
  if (wrong >= 0) return `Clause ${wrong + 1} needs 1 to 3 letters, such as A -B C. It has ${parts[wrong].length}.`
  const twice = parts.findIndex(c => new Set(c.map(l => l.replace('-', ''))).size < c.length)
  if (twice >= 0) return `Clause ${twice + 1} uses a letter twice. Use each letter only once in a clause.`
  const used = variables(parts)
  return used.length > letters ? `Use up to ${letters} different letters. You have ${used.length}: ${used.join(', ')}.` : parts
}
export const writeClauses = (clauses: Clause[]) => clauses.map(c => c.join(' ')).join(' / ')
export const randomClauses = (n: number, letters: number, low = 2, rnd: Rnd = Math.random): Clause[] =>
  Array.from({ length: n }, () => shuffle([...'ABCDEFG'].slice(0, letters), rnd).slice(0, pickInt(low, 3, rnd)).sort().map(l => (rnd() < 0.5 ? l : `-${l}`)))
