import { useSyncExternalStore } from 'react'

const QUERY = '(max-width: 640px)'
/** True on phones, where inputs start smaller so they stay readable. */
export const useSmall = () =>
  useSyncExternalStore(
    change => {
      const m = matchMedia(QUERY)
      m.addEventListener('change', change)
      return () => m.removeEventListener('change', change)
    },
    () => matchMedia(QUERY).matches,
    () => false,
  )
