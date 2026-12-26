const KEYWORDS = {
  py: 'and|as|break|class|continue|def|elif|else|for|from|if|import|in|is|lambda|not|or|pass|return|while|with|None|True|False',
  cpp: 'auto|bool|break|char|class|const|continue|delete|double|else|false|for|if|int|long|namespace|new|nullptr|return|size_t|string|struct|true|using|vector|void|while|pair|array',
}
const COMMENT = { py: String.raw`"""[\s\S]*?"""|#.*`, cpp: String.raw`\/\/.*` }
const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Colours code while the site is built, so no highlighter is sent to the browser. */
export function highlight(code: string, language: 'py' | 'cpp') {
  const tokens = new RegExp(`(${COMMENT[language]})|("[^"\\n]*"|'[^'\\n]*'|#include *<\\w+>)|\\b(${KEYWORDS[language]})\\b|\\b(\\d+)\\b`, 'g')
  let html = ''
  let from = 0
  for (const m of code.matchAll(tokens)) {
    const kind = m[1] ? 'c' : m[2] ? 's' : m[3] ? 'k' : 'n'
    html += `${escape(code.slice(from, m.index))}<span class="${kind}">${escape(m[0])}</span>`
    from = m.index + m[0].length
  }
  return html + escape(code.slice(from))
}
