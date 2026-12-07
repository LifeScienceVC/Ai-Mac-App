import { type FormEvent, useEffect, useRef, useState } from 'react'

import { type Agent, agents, DEFAULT_HERMES_URL } from './agents'
import { bridge, type ClaudeSession, type Msg, NO_BRIDGE } from './bridge'
import { I } from './icons'
import { pages } from './pages'

interface Session { id: string; title: string; age: string }
type Sel = { kind: 'session'; id: string } | { kind: 'agent'; id: string } | { kind: 'claude'; id: string } | { kind: 'claude-new' } | { kind: 'claudeai' }

const ago = (t: number) => {
  const m = Math.max(1, Math.round((Date.now() - t) / 60000))
  return m < 60 ? `${m}m` : m < 1440 ? `${Math.round(m / 60)}h` : `${Math.round(m / 1440)}d`
}

export default function App() {
  const [folded, setFolded] = useState(false)
  const [sideTab, setSideTab] = useState<'sessions' | 'bots' | 'claude'>('sessions')
  const [pageId, setPageId] = useState('new')
  const [sessions, setSessions] = useState<Session[]>([{ id: 'start', title: 'Getting started', age: '30m' }])
  const [sel, setSel] = useState<Sel>({ kind: 'session', id: 'start' })
  const [threads, setThreads] = useState<Record<string, Msg[]>>({})
  const [draft, setDraft] = useState('')
  const [query, setQuery] = useState('')
  const [busy, setBusy] = useState<string | null>(null)
  const cancel = useRef<(() => void) | null>(null)
  const [claudeList, setClaudeList] = useState<ClaudeSession[]>([])
  const [claudeErr, setClaudeErr] = useState('')
  const [screenOpen, setScreenOpen] = useState(true)
  const [screenUrls, setScreenUrls] = useState<Record<string, string>>(() => JSON.parse(localStorage.getItem('screen-urls') || '{}'))
  const [hermesKey, setHermesKey] = useState(() => localStorage.getItem('hermes-key') || '')
  const [hermesSessions] = useState<Record<string, string>>(() => ({}))

  const agent: Agent | undefined = sel.kind === 'agent' ? agents.find(a => a.id === sel.id) : undefined
  const page = pages.find(p => p.id === pageId)!
  const key = sel.kind === 'claude-new' ? 'claude:new' : sel.kind === 'claudeai' ? 'claudeai' : `${sel.kind}:${sel.id}`
  const msgs = threads[key] ?? []
  const claudeCwd = sel.kind === 'claude' ? claudeList.find(c => c.id === sel.id)?.cwd : undefined

  const refreshClaude = () => bridge?.claudeList().then(setClaudeList).catch(e => setClaudeErr(String(e)))
  useEffect(() => { if (sideTab === 'claude') refreshClaude() }, [sideTab])

  const setScreenUrl = (id: string, url: string) => {
    const next = { ...screenUrls, [id]: url }
    setScreenUrls(next); localStorage.setItem('screen-urls', JSON.stringify(next))
  }
  const push = (k: string, fn: (m: Msg[]) => Msg[]) => setThreads(t => ({ ...t, [k]: fn(t[k] ?? []) }))

  const open = (s: Sel, tab?: typeof sideTab) => {
    setSel(s); setPageId('new'); if (tab) setSideTab(tab)
    if (s.kind === 'claude' && !threads[`claude:${s.id}`]) bridge?.claudeHistory(s.id).then(h => push(`claude:${s.id}`, () => h))
  }
  const newSession = () => {
    const id = String(Date.now())
    setSessions(s => [{ id, title: 'New session', age: 'now' }, ...s])
    open({ kind: 'session', id }, 'sessions')
  }

  const send = (e: FormEvent) => {
    e.preventDefault()
    const text = draft.trim()
    if (!text || busy) return
    setDraft('')
    let k = key
    push(k, m => [...m, { role: 'user', text }, { role: 'assistant', text: '' }])
    const append = (t: string) => push(k, m => m.map((x, i) => (i === m.length - 1 ? { ...x, text: x.text + t } : x)))

    if (sel.kind === 'session') return
    if (!bridge) return append(NO_BRIDGE)
    setBusy(k)
    const on = (ev: { delta?: string; session?: string; done?: boolean; error?: string }) => {
      if (ev.delta) append(ev.delta)
      if (ev.session && (sel.kind === 'claude-new' || sel.kind === 'claude')) {
        // A new Claude chat gets its id from the first event; move the thread under it.
        if (sel.kind === 'claude-new') {
          const id = ev.session
          setThreads(t => { const { 'claude:new': cur, ...rest } = t; return cur ? { ...rest, [`claude:${id}`]: cur } : t })
          k = `claude:${id}`
          setSel({ kind: 'claude', id })
        }
      }
      if (ev.error) append(`\n⚠ ${ev.error}`)
      if (ev.done || ev.error) { setBusy(null); cancel.current = null; if (sideTab === 'claude') refreshClaude() }
    }
    if (agent) {
      const history = [...msgs, { role: 'user' as const, text }].map(m => ({ role: m.role, content: m.text }))
      cancel.current = bridge.run('hermes', { baseUrl: agent.baseUrl ?? DEFAULT_HERMES_URL, key: hermesKey, sessionId: hermesSessions[agent.id] ??= `desk-${agent.id}`, messages: history }, on)
    } else {
      cancel.current = bridge.run('claude', { id: sel.kind === 'claude' ? sel.id : undefined, prompt: text, cwd: claudeCwd }, on)
    }
  }

  const title = agent?.name ?? (sel.kind === 'claude' ? claudeList.find(c => c.id === sel.id)?.title : sel.kind === 'claude-new' ? 'New Claude chat' : sel.kind === 'claudeai' ? 'claude.ai' : undefined)
  const chatView = page.view === undefined
  const shown = sessions.filter(s => s.title.toLowerCase().includes(query.toLowerCase()))
  const filteredClaude = claudeList.filter(c => c.title.toLowerCase().includes(query.toLowerCase()))

  return (
    <div className="window">
      <aside className="sidebar" data-folded={folded}>
        <div className="sb-top drag">
          <button className="icon-btn" aria-label="Hide sidebar" onClick={() => setFolded(true)}>{I.sidebar}</button>
        </div>
        <div className="sb-tabs" role="tablist">
          {(['sessions', 'bots', 'claude'] as const).map(t => (
            <button key={t} role="tab" className="sb-tab" aria-selected={sideTab === t} onClick={() => setSideTab(t)}>{t}</button>
          ))}
        </div>

        {sideTab === 'bots' && (
          <div className="sb-scroll" style={{ paddingTop: 8 }}>
            {agents.map(a => (
              <button key={a.id} className="agent" aria-current={sel.kind === 'agent' && sel.id === a.id ? 'page' : undefined} onClick={() => open({ kind: 'agent', id: a.id })}>
                <span className="avatar" style={{ background: a.color }} />
                <span className="agent-text"><b>{a.name}</b><small>{a.preview}</small></span>
              </button>
            ))}
          </div>
        )}

        {sideTab === 'claude' && (
          <>
            <nav className="nav">
              <button className="nav-row" onClick={() => open({ kind: 'claude-new' })}>{I.plus}<span className="grow">New Claude chat</span></button>
              <button className="nav-row" aria-current={sel.kind === 'claudeai' ? 'page' : undefined} onClick={() => open({ kind: 'claudeai' })}>{I.chat}<span className="grow">claude.ai</span></button>
            </nav>
            <label className="search">{I.search}<input placeholder="Search Claude chats…" value={query} onChange={e => setQuery(e.target.value)} /></label>
            <div className="sb-scroll">
              <div className="caption">{I.grid}<span>Claude Code chats</span></div>
              {!bridge && <div className="hint"><span>{NO_BRIDGE}</span></div>}
              {claudeErr && <div className="hint"><span>{claudeErr}</span></div>}
              {filteredClaude.map(c => (
                <button key={c.id} className="session" aria-current={sel.kind === 'claude' && sel.id === c.id ? 'page' : undefined} onClick={() => open({ kind: 'claude', id: c.id })}>
                  <span className="dot" /><span className="grow">{c.title}</span><span className="age">{ago(c.updated)}</span>
                </button>
              ))}
            </div>
          </>
        )}

        {sideTab === 'sessions' && (
          <>
            <nav className="nav">
              {pages.map(p => (
                <button key={p.id} className="nav-row" aria-current={p.id === pageId && p.id !== 'new' ? 'page' : undefined} onClick={() => { if (p.id === 'new') newSession(); else { setPageId(p.id) } }}>
                  {p.icon}<span className="grow">{p.label}</span>
                  {p.shortcut && <span className="keys">{p.shortcut.map(k => <span key={k} className="key">{k}</span>)}</span>}
                </button>
              ))}
            </nav>
            <label className="search">{I.search}<input placeholder="Search sessions…" value={query} onChange={e => setQuery(e.target.value)} /></label>
            <div className="sb-scroll">
              <div className="caption">{I.grid}<span>Pinned</span></div>
              <div className="hint">{I.pin}<span>Shift-click a chat to pin</span></div>
              <div className="caption" style={{ marginTop: 22 }}>{I.grid}<span className="grow">Sessions</span><span className="no-drag">{I.filter}</span></div>
              {shown.map(s => (
                <button key={s.id} className="session" aria-current={sel.kind === 'session' && sel.id === s.id && pageId === 'new' ? 'page' : undefined} onClick={() => open({ kind: 'session', id: s.id })}>
                  <span className="dot" /><span className="grow">{s.title}</span><span className="age">{s.age}</span>
                </button>
              ))}
            </div>
          </>
        )}

        <div className="sb-foot">
          <button className="icon-btn home" aria-label="Home">{I.home}</button>
          <span className="grow" />
          <button className="icon-btn" aria-label="New" onClick={newSession}>{I.plus}</button>
          <button className="icon-btn" aria-label="Hermes key" title="Set Hermes API key" onClick={() => { const k = window.prompt('Hermes API_SERVER_KEY (leave blank for none)', hermesKey); if (k !== null) { setHermesKey(k); localStorage.setItem('hermes-key', k) } }}>{I.plug}</button>
        </div>
      </aside>

      <section className="main">
        <div className="tabbar drag" style={{ paddingInlineStart: folded ? 82 : 10 }}>
          {folded && <button className="icon-btn" aria-label="Show sidebar" onClick={() => setFolded(false)} style={{ alignSelf: 'center', marginRight: 6 }}>{I.sidebar}</button>}
          <div className="tabs">
            <button className="tab" aria-selected="true"><span className="dot" />{chatView ? title ?? sessions.find(s => sel.kind === 'session' && s.id === sel.id)?.title : page.label}</button>
            <button className="icon-btn" aria-label="New tab" style={{ alignSelf: 'center' }} onClick={newSession}>{I.plus}</button>
          </div>
          <span className="grow" />
          <div className="tools">
            {busy && <button className="icon-btn" aria-label="Stop" onClick={() => cancel.current?.()}>■</button>}
            {[I.settings, I.layout, I.chat, I.swap].map((ic, i) => <button key={i} className="icon-btn" aria-label="Tool">{ic}</button>)}
            <button className="icon-btn" aria-label="Toggle agent screen" aria-pressed={screenOpen} onClick={() => setScreenOpen(o => !o)}>{I.panel}</button>
          </div>
        </div>

        {chatView && sel.kind === 'claudeai' ? (
          <div className="stage" style={{ padding: 0 }}>
            {/* A real claude.ai window on your own login; continue any chat from there. */}
            <webview src="https://claude.ai" partition="persist:claudeai" style={{ width: '100%', height: '100%' }} />
          </div>
        ) : (
          <div className="stage">
            {page.view ?? (
              <div className="col">
                {sel.kind === 'session' && msgs.length === 0 && <>
                  <p className="msg">Hi, I'm Hermes. Let's set things up for you. Then we'll get something cool done.</p>
                  <div className="ask"><span>Name</span><i>No answer</i></div>
                  <div className="stopped"><span className="box" />Response stopped</div>
                </>}
                {agent && msgs.length === 0 && <p className="msg">Hi, I'm {agent.name}. What should I work on?</p>}
                {sel.kind === 'claude-new' && msgs.length === 0 && <p className="msg">New Claude chat, on your subscription. Runs in your home folder.</p>}
                {msgs.map((m, i) => <div key={i} className={m.role === 'user' ? 'user' : 'reply'}>{m.text || '…'}</div>)}
              </div>
            )}
          </div>
        )}

        {chatView && sel.kind !== 'claudeai' && (
          <>
            {sel.kind === 'session' && <button className="skip">Skip setup</button>}
            <form className="composer" onSubmit={send}>
              <button type="button" className="icon-btn" aria-label="Attach">{I.plus}</button>
              <input value={draft} onChange={e => setDraft(e.target.value)} placeholder={sel.kind === 'session' ? 'Send a follow-up' : `Message ${title ?? ''}`} autoFocus />
              <button type="submit" className="send" aria-label="Send">{I.wave}</button>
            </form>
          </>
        )}
        <div className="legal">Use of Hermes Agent is subject to our&nbsp;<a href="#">Terms of Service</a>&nbsp;and&nbsp;<a href="#">Privacy Policy</a>.</div>
        <footer className="status">
          <div><span>{I.command}</span><span>{I.spark}{busy ? 'Working…' : 'Backend ready'}</span><span>{I.folder}tombentley</span></div>
          <div><span>{I.spark}Smart</span><span># v0.23.6</span></div>
        </footer>
      </section>

      {agent && screenOpen && (
        <aside className="screen-panel">
          <div className="screen-frame">
            {(screenUrls[agent.id] ?? agent.screenUrl) ? (
              <iframe title={`${agent.name}'s screen`} src={screenUrls[agent.id] ?? agent.screenUrl} />
            ) : (
              <div className="screen-empty">
                <span>{I.monitor}</span>
                <input placeholder="Paste this agent's VM screen URL" onKeyDown={e => { if (e.key === 'Enter') setScreenUrl(agent.id, e.currentTarget.value.trim()) }} />
              </div>
            )}
          </div>
          <div className="screen-cap">{agent.name}'s screen</div>
          {(screenUrls[agent.id] ?? agent.screenUrl) && <button className="screen-clear" onClick={() => setScreenUrl(agent.id, '')}>Disconnect</button>}
        </aside>
      )}
    </div>
  )
}
