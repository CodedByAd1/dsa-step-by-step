'use client'
import { useEffect, useState } from 'react'

export interface Program { language: 'Python' | 'C++'; version: 'Readable' | 'Optimized'; html: string }

export function CodeTabs({ programs }: { programs: Program[] }) {
  const [language, setLanguage] = useState<Program['language']>('Python')
  const [version, setVersion] = useState<Program['version']>('Readable')
  const [copied, setCopied] = useState(false)
  // Someone who works in C++ should not have to choose it again on every page.
  useEffect(() => { if (localStorage.getItem('language') === 'C++') setLanguage('C++') }, [])
  useEffect(() => setCopied(false), [language, version])

  const has = (v: Program['version']) => programs.some(p => p.language === language && p.version === v)
  const shown = programs.find(p => p.language === language && p.version === version) ?? programs.find(p => p.language === language)!

  return (
    <div className="code">
      <div className="tabs">
        <div role="group" aria-label="Language">
          {(['Python', 'C++'] as const).map(l => (
            <button type="button" key={l} aria-pressed={l === language} onClick={() => { setLanguage(l); localStorage.setItem('language', l) }}>{l}</button>
          ))}
        </div>
        <div role="group" aria-label="Version">
          {(['Readable', 'Optimized'] as const).map(v => has(v) && <button type="button" key={v} aria-pressed={v === shown.version} onClick={() => setVersion(v)}>{v}</button>)}
        </div>
        <button type="button" className="copy" onClick={async e => {
          const text = e.currentTarget.closest('.code')!.querySelector('code')!.textContent!
          await navigator.clipboard.writeText(text)
          setCopied(true)
        }}>{copied ? 'Copied' : 'Copy code'}</button>
      </div>
      <pre tabIndex={0}><code dangerouslySetInnerHTML={{ __html: shown.html }} /></pre>
    </div>
  )
}
