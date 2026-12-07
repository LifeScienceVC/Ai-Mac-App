import { type FormEvent, useState } from 'react'

import { I } from './icons'
import { type Agent, agents } from './agents'
import { pages } from './pages'

interface Session { id: string; title: string; age: string; messages: string[] }

export default function App() {
  const [folded, setFolded] = useState(false)
  const [sideTab, setSideTab] = useState<'sessions' | 'bots'>('sessions')
  const [pageId, setPageId] = useState('new')
  const [sessions, setSessions] = useState<Session[]>([{ id: 'start', title: 'Getting started', age: '30m', messages: [] }])
  const [sessionId, setSessionId] = useState('start')
  const [draft, setDraft] = useState('')
  const [query, setQuery] = useState('')
  const [agentId, setAgentId] = useState<string | null>(null)
  const [agentMsgs, setAgentMsgs] = useState<Record<string, string[]>>({})
  const [screenOpen, setScreenOpen] = useState(true)
  const [screenUrls, setScreenUrls] = useState<Record<string, string>>(() => JSON.parse(localStorage.getItem('screen-urls') || '{}'))
  const agent: Agent | undefined = agents.find(a => a.id === agentId)
  const setScreenUrl = (id: string, url: string) => {
    const next = { ...screenUrls, [id]: url }
    setScreenUrls(next)
    localStorage.setItem('screen-urls', JSON.stringify(next))
  }

  const page = pages.find(p => p.id === pageId)!
  const session = sessions.find(s => s.id === sessionId)!
  const shown = sessions.filter(s => s.title.toLowerCase().includes(query.toLowerCase()))

  const newSession = () => {
    const id = String(Date.now())
    setSessions(s => [{ id, title: 'New session', age: 'now', messages: [] }, ...s])
    setSessionId(id)
    setPageId('new')
  }
  const send = (e: FormEvent) => {
    e.preventDefault()
    if (!draft.trim()) return
    if (agent) setAgentMsgs(m => ({ ...m, [agent.id]: [...(m[agent.id] ?? []), draft] }))
    else setSessions(s => s.map(x => (x.id === sessionId ? { ...x, messages: [...x.messages, draft] } : x)))
    setDraft('')
  }

  return (
    <div className="window">
      <aside className="sidebar" data-folded={folded}>
        <div className="sb-top drag">
          <button className="icon-btn" aria-label="Hide sidebar" onClick={() => setFolded(true)}>{I.sidebar}</button>
        </div>
        <div className="sb-tabs" role="tablist">
          {(['sessions', 'bots'] as const).map(t => (
            <button key={t} role="tab" className="sb-tab" aria-selected={sideTab === t} onClick={() => setSideTab(t)}>{t}</button>
          ))}
        </div>
        {sideTab === 'bots' ? (
          <div className="sb-scroll" style={{ paddingTop: 8 }}>
            {agents.map(a => (
              <button key={a.id} className="agent" aria-current={a.id === agentId ? 'page' : undefined} onClick={() => { setAgentId(a.id); setPageId('new') }}>
                <span className="avatar" style={{ background: a.color }} />
                <span className="agent-text"><b>{a.name}</b><small>{a.preview}</small></span>
              </button>
            ))}
          </div>
        ) : (<>
        <nav className="nav">
          {pages.map(p => (
            <button key={p.id} className="nav-row" aria-current={p.id === pageId && p.id !== 'new' ? 'page' : undefined} onClick={() => { setAgentId(null); if (p.id === 'new') newSession(); else setPageId(p.id) }}>
              {p.icon}
              <span className="grow">{p.label}</span>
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
            <button key={s.id} className="session" aria-current={s.id === sessionId && page.id === 'new' ? 'page' : undefined} onClick={() => { setSessionId(s.id); setPageId('new'); setAgentId(null) }}>
              <span className="dot" /><span className="grow">{s.title}</span><span className="age">{s.age}</span>
            </button>
          ))}
        </div>
        </>)}
        <div className="sb-foot">
          <button className="icon-btn home" aria-label="Home">{I.home}</button>
          <span className="grow" />
          <button className="icon-btn" aria-label="New" onClick={newSession}>{I.plus}</button>
          <button className="icon-btn" aria-label="Cloud">{I.cloud}</button>
          <button className="icon-btn" aria-label="More">{I.more}</button>
          <button className="icon-btn" aria-label="Plugins">{I.plug}</button>
        </div>
      </aside>

      <section className="main">
        <div className="tabbar drag" style={{ paddingInlineStart: folded ? 82 : 10 }}>
          {folded && <button className="icon-btn" aria-label="Show sidebar" onClick={() => setFolded(false)} style={{ alignSelf: 'center', marginRight: 6 }}>{I.sidebar}</button>}
          <div className="tabs">
            <button className="tab" aria-selected="true"><span className="dot" />{agent ? agent.name : page.id === 'new' ? session.title : page.label}</button>
            <button className="icon-btn" aria-label="New tab" style={{ alignSelf: 'center' }} onClick={newSession}>{I.plus}</button>
          </div>
          <span className="grow" />
          <div className="tools">
            {[I.settings, I.layout, I.chat, I.swap].map((ic, i) => <button key={i} className="icon-btn" aria-label="Tool">{ic}</button>)}
            <button className="icon-btn" aria-label="Toggle agent screen" aria-pressed={screenOpen} onClick={() => setScreenOpen(o => !o)}>{I.panel}</button>
          </div>
        </div>

        <div className="stage">
          {page.view ?? (
            <div className="col">
              {agent ? (
                <>
                  <p className="msg">Hi, I'm {agent.name}. What should I work on?</p>
                  {(agentMsgs[agent.id] ?? []).map((m, i) => <div key={i} className="user">{m}</div>)}
                </>
              ) : (<>
              <p className="msg">Hi, I'm Hermes. Let's set things up for you. Then we'll get something cool done.</p>
              <div className="ask"><span>Name</span><i>No answer</i></div>
              <div className="stopped"><span className="box" />Response stopped</div>
              {session.messages.map((m, i) => <div key={i} className="user">{m}</div>)}
              </>)}
            </div>
          )}
        </div>

        {page.view === undefined && (
          <>
            <button className="skip">Skip setup</button>
            <form className="composer" onSubmit={send}>
              <button type="button" className="icon-btn" aria-label="Attach">{I.plus}</button>
              <input value={draft} onChange={e => setDraft(e.target.value)} placeholder="Send a follow-up" autoFocus />
              <span className="chip">Welcome {I.chevron}</span>
              <span className="chip">Med {I.chevron}</span>
              <button type="button" className="icon-btn" aria-label="Dictate">{I.mic}</button>
              <button type="submit" className="send" aria-label="Send">{I.wave}</button>
              <span className="chip">{I.chevron}</span>
            </form>
          </>
        )}
        <div className="legal">Use of Hermes Agent is subject to our&nbsp;<a href="#">Terms of Service</a>&nbsp;and&nbsp;<a href="#">Privacy Policy</a>.</div>
        <footer className="status">
          <div><span>{I.command}</span><span>{I.spark}Backend ready</span><span>{I.folder}tombentley</span></div>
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
