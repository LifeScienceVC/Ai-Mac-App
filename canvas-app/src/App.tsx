import { useEffect, useState } from 'react'

import { Icons } from './icons'
import { pages } from './pages'

const useStored = <T extends string>(key: string, initial: T) => {
  const [value, set] = useState<T>(() => (localStorage.getItem(key) as T | null) ?? initial)
  useEffect(() => localStorage.setItem(key, value), [key, value])
  return [value, set] as const
}

export default function App() {
  const [pageId, setPageId] = useStored('canvas-page', pages[0]!.id)
  const [theme, setTheme] = useStored<'dark' | 'light'>('canvas-theme', 'dark')
  const [folded, setFolded] = useState(false)
  const page = pages.find(p => p.id === pageId) ?? pages[0]!

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  return (
    <div className="shell">
      <nav className="rail" aria-label="Destinations">
        <div className="rail-group">
          {pages.map(p => (
            <button
              key={p.id}
              className="rail-btn"
              aria-label={p.label}
              title={p.label}
              aria-current={p.id === page.id ? 'page' : undefined}
              onClick={() => setPageId(p.id)}
            >
              {p.icon}
            </button>
          ))}
        </div>
        <div className="rail-group rail-foot" style={{ marginTop: 0 }}>
          <button className="rail-btn" aria-label="Settings" title="Settings">
            {Icons.settings}
          </button>
        </div>
      </nav>

      <header className="band">
        <button className="chrome-btn" aria-label="Toggle sidebar" aria-pressed={!folded} onClick={() => setFolded(f => !f)}>
          {Icons.sidebar}
        </button>
        <span className="pill">{page.label}</span>
        <span className="band-spacer" />
        <button className="chrome-btn" aria-label="Toggle theme" onClick={() => setTheme(t => (t === 'dark' ? 'light' : 'dark'))}>
          {theme === 'dark' ? Icons.sun : Icons.moon}
        </button>
      </header>

      <main className="frame">
        <aside className="panel" data-folded={folded}>
          <h2 className="panel-title">Canvas</h2>
          <button className="panel-new">
            <span>New</span>
            <kbd>⌘N</kbd>
          </button>
          <div className="panel-scroll">
            <div className="caption">Pages</div>
            {pages.map(p => (
              <button key={p.id} className="row" aria-current={p.id === page.id ? 'page' : undefined} onClick={() => setPageId(p.id)}>
                {p.label}
              </button>
            ))}
          </div>
        </aside>
        <section className="stage">
          <div className="stage-inner">{page.view}</div>
        </section>
      </main>
    </div>
  )
}
