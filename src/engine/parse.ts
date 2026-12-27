/** Each parser returns the input, or a sentence saying how to fix it. */
export function parseNumbers(text: string, min: number, max: number): number[] | string {
  const parts = text.split(/[\s,;]+/).filter(Boolean)
  const bad = parts.find(p => !/^\d{1,2}$/.test(p) || Number(p) < 1)
  if (bad) return `“${bad.slice(0, 12)}” will not work. Use whole numbers from 1 to 99.`
  if (parts.length < min || parts.length > max) return `Enter ${min} to ${max} numbers. You have ${parts.length}.`
  return parts.map(Number)
}

const symbols = (text: string) => text.replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').match(/\d+(?:\.\d+)?|\S/g) ?? []
const isNumber = (s: string) => /^\d{1,2}$/.test(s)
export const isOperator = (s: string) => '+-*/^'.includes(s)
const tooMany = (n: number, max: number) => `Use up to ${max} symbols. You have ${n}.`

/** An expression as people write it, such as A + B * (C - D). */
export function parseInfix(text: string, max: number): string[] | string {
  const tokens = symbols(text).map(s => s.toUpperCase())
  if (!tokens.length) return 'Write an expression, such as A + B * (C - D).'
  let open = 0
  /** The symbol before this one, if it still needs something after it. */
  let hungry = true
  let before = ''
  for (const s of tokens) {
    const operand = isNumber(s) || /^[A-Z]$/.test(s)
    if (!operand && !isOperator(s) && s !== '(' && s !== ')') return `“${s.slice(0, 12)}” will not work. Use single letters, numbers up to 99, and + - * / ^ ( ).`
    if (hungry && (isOperator(s) || s === ')')) return `Something is missing ${before ? `between ${before} and ${s}` : `before ${s}`}. Put a letter or a number there.`
    if (!hungry && (operand || s === '(')) return `Put an operator, such as +, between ${before} and ${s}.`
    if (s === '(') open++
    if (s === ')' && --open < 0) return 'There is a ) without a ( before it.'
    hungry = isOperator(s) || s === '('
    before = s
  }
  if (hungry) return `Something is missing after ${before}. Put a letter or a number there.`
  if (open) return `${open === 1 ? 'One ( is' : `${open} ( are`} never closed. Add a ) for each.`
  return tokens.length > max ? tooMany(tokens.length, max) : tokens
}

/** An expression with each operator after its two numbers, such as 5 3 + 2 *. */
export function parsePostfix(text: string, max: number): string[] | string {
  const tokens = symbols(text)
  if (!tokens.length) return 'Write an expression, such as 5 3 + 2 *.'
  let waiting = 0
  for (const s of tokens) {
    if (isNumber(s)) waiting++
    else if (!isOperator(s)) return `“${s.slice(0, 12)}” will not work. Use numbers from 0 to 99 and + - * / ^, with spaces between the numbers.`
    else if (--waiting < 1) return `This ${s} needs two numbers before it.`
  }
  if (waiting > 1) return `${waiting} numbers are left at the end. Add ${waiting === 2 ? 'one more operator' : `${waiting - 1} more operators`}.`
  return tokens.length > max ? tooMany(tokens.length, max) : tokens
}

export function parseBrackets(text: string, max: number): string | string[] {
  const tokens = text.replace(/\s+/g, '').split('')
  if (!tokens.some(s => '()[]{}'.includes(s))) return 'Write something with brackets in it, such as {a[i] + (b)}.'
  return tokens.length > max ? tooMany(tokens.length, max) : tokens
}

/** Puts spaces between the symbols, but not inside brackets. */
export const spaced = (tokens: string[]) => tokens.join(' ').replace(/([([{]) /g, '$1').replace(/ ([)\]}])/g, '$1')

/** At most two decimals, so that it fits on the stage. The calculation itself keeps every digit. */
export const written = (n: number) => (Math.abs(n) >= 1e6 ? n.toExponential(1).replace('e+', 'e') : String(Number(n.toFixed(2)))).replace('-', '−')
export const work: Record<string, (a: number, b: number) => number> = {
  '+': (a, b) => a + b, '-': (a, b) => a - b, '*': (a, b) => a * b, '/': (a, b) => a / b, '^': (a, b) => a ** b,
}
