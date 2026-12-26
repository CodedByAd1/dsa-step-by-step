'use client'
export function ThemeToggle() {
  return (
    <button type="button" className="theme" onClick={() => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'
      document.documentElement.dataset.theme = next
      localStorage.setItem('theme', next)
    }}>
      <span className="to-dark">Dark</span><span className="to-light">Light</span><span className="visually-hidden"> colours</span>
    </button>
  )
}
