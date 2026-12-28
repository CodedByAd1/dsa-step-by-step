'use client'
import { type ReactNode, useSyncExternalStore } from 'react'

const listeners = new Set<() => void>()
const listen = (tell: () => void) => {
  listeners.add(tell)
  return () => { listeners.delete(tell) }
}
/** Whether this device chose Hinglish. */
export const useHinglish = () => useSyncExternalStore(listen, () => localStorage.getItem('language') === 'hinglish', () => false)

export function LanguageSwitch() {
  const hinglish = useHinglish()
  const choose = (language: string) => {
    localStorage.setItem('language', language)
    listeners.forEach(tell => tell())
  }
  return (
    <div className="language" role="group" aria-label="Language of the explanations">
      <button type="button" aria-pressed={!hinglish} onClick={() => choose('english')}>English</button>
      <button type="button" aria-pressed={hinglish} onClick={() => choose('hinglish')}>Hinglish</button>
    </div>
  )
}

/** Shows one of two versions of the same text. */
export function InLanguage({ english, hinglish }: { english: ReactNode; hinglish?: ReactNode }) {
  return useHinglish() && hinglish ? hinglish : english
}
