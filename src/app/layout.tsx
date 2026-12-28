import type { Metadata, Viewport } from 'next'
import Link from 'next/link'
import { ThemeToggle } from '../components/ThemeToggle.tsx'
import { topics } from '../data/registry.ts'
import './globals.css'

const repo = 'https://github.com/CodedByAd1/dsa-step-by-step'
const email = 'sahuadi02042005@gmail.com'

export const metadata: Metadata = {
  title: { default: 'DSA Visualizer', template: '%s | DSA Visualizer' },
  description: 'Step-by-step pictures of data structures and algorithms for students of computer science.',
}
export const viewport: Viewport = { themeColor: '#053c5e' }

// Runs before anything is drawn, so a dark page never flashes white.
const theme = `document.documentElement.dataset.theme=localStorage.theme||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')`

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: theme }} /></head>
      <body>
        <a className="skip" href="#content">Skip to content</a>
        <header className="top">
          <div className="wrap">
            <Link prefetch={false} href="/" className="brand">
              <span><strong>DSA Visualizer</strong><span>Data structures and algorithms</span></span>
            </Link>
            <nav aria-label="Main">
              <Link prefetch={false} href="/#topics">Topics</Link>
              <Link prefetch={false} href="/compare">Compare</Link>
              <ThemeToggle />
            </nav>
          </div>
        </header>
        <main id="content">{children}</main>
        <footer className="bottom">
          <div className="wrap">
            <section>
              <h2>DSA Visualizer</h2>
              <p>A student project for learning data structures and algorithms one step at a time. It has {topics.length} topics, with moving pictures, pseudocode, and programs in Python and C++. It is free and needs no account.</p>
            </section>
            <section>
              <h2>The project</h2>
              <ul>
                <li><Link prefetch={false} href="/#topics">All topics</Link></li>
                <li><Link prefetch={false} href="/compare">Compare two algorithms</Link></li>
                <li><a href={repo}>Source code on GitHub</a></li>
                <li><a href={`${repo}/issues/new`}>Report a mistake</a></li>
              </ul>
            </section>
            <section>
              <h2>Made by Aditya Kumar Sahu</h2>
              <ul>
                <li><a href="https://www.linkedin.com/in/aditya-kumar-sahu-329084330/">LinkedIn</a></li>
                <li><a href="https://github.com/CodedByAd1">GitHub profile</a></li>
              </ul>
              <p className="contact"><a href={`mailto:${email}`}>Contact me</a><span>{email}</span></p>
            </section>
          </div>
        </footer>
      </body>
    </html>
  )
}
