// Claude Code sessions on this Mac, through the `claude` CLI you are already logged into
// (your subscription; no API key). Sessions live in ~/.claude/projects/<project>/<id>.jsonl.
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { spawn } = require('node:child_process')

const root = () => path.join(os.homedir(), '.claude', 'projects')

const textOf = content =>
  typeof content === 'string'
    ? content
    : (content || []).filter(b => b.type === 'text').map(b => b.text).join('\n')

/** Newest first: { id, title, cwd, updated } for every session on disk. */
function listSessions(limit = 60) {
  let projects = []
  try { projects = fs.readdirSync(root()) } catch { return [] }
  const out = []
  for (const p of projects) {
    const dir = path.join(root(), p)
    let files = []
    try { files = fs.readdirSync(dir).filter(f => f.endsWith('.jsonl')) } catch { continue }
    for (const f of files) {
      const file = path.join(dir, f)
      const { mtimeMs } = fs.statSync(file)
      out.push({ id: f.slice(0, -6), file, updated: mtimeMs, project: p })
    }
  }
  out.sort((a, b) => b.updated - a.updated)
  return out.slice(0, limit).map(s => ({ ...s, ...peek(s.file) }))
}

/** Title and cwd from the head of a session file (ai-title if present, else the first prompt). */
function peek(file) {
  let title = '', first = '', cwd = ''
  const head = fs.readFileSync(file, 'utf8').split('\n', 400)
  for (const line of head) {
    if (!line) continue
    let d; try { d = JSON.parse(line) } catch { continue }
    if (d.type === 'ai-title' && d.aiTitle) title = d.aiTitle
    if (!cwd && d.cwd) cwd = d.cwd
    if (!first && d.type === 'user' && d.message && !d.isSidechain) first = textOf(d.message.content).trim()
    if (title && cwd && first) break
  }
  return { title: title || first.slice(0, 60) || 'Untitled', cwd }
}

/** The visible user/assistant turns of one session. */
function history(id) {
  const hit = listSessions(10000).find(s => s.id === id)
  if (!hit) return []
  const msgs = []
  for (const line of fs.readFileSync(hit.file, 'utf8').split('\n')) {
    if (!line) continue
    let d; try { d = JSON.parse(line) } catch { continue }
    if ((d.type !== 'user' && d.type !== 'assistant') || d.isSidechain || !d.message) continue
    const text = textOf(d.message.content).trim()
    if (text) msgs.push({ role: d.type, text })
  }
  return msgs
}

const args = ({ id, prompt }) => [
  '-p', prompt, '--output-format', 'stream-json', '--verbose', '--include-partial-messages',
  ...(id ? ['--resume', id] : [])
]

/** Turn one stdout line of stream-json into { delta?, session?, done?, error? }, or null. */
function parseEvent(line) {
  let d; try { d = JSON.parse(line) } catch { return null }
  if (d.type === 'system' && d.session_id) return { session: d.session_id }
  if (d.type === 'stream_event' && d.event?.type === 'content_block_delta' && d.event.delta?.type === 'text_delta')
    return { delta: d.event.delta.text }
  if (d.type === 'result') return d.is_error ? { error: String(d.result || 'Claude returned an error') } : { done: true, session: d.session_id }
  return null
}

/** Run one turn; emit(event) for each parsed event. Returns { cancel }. */
function send({ id, prompt, cwd }, emit) {
  const child = spawn('claude', args({ id, prompt }), { cwd: cwd || os.homedir(), stdio: ['ignore', 'pipe', 'pipe'] })
  let buf = '', err = ''
  child.stdout.on('data', c => {
    buf += c
    let i
    while ((i = buf.indexOf('\n')) >= 0) {
      const ev = parseEvent(buf.slice(0, i)); buf = buf.slice(i + 1)
      if (ev) emit(ev)
    }
  })
  child.stderr.on('data', c => (err += c))
  child.on('error', e => emit({ error: e.code === 'ENOENT' ? 'The `claude` command was not found. Install Claude Code and run `claude` once to log in.' : String(e) }))
  child.on('close', code => { if (code) emit({ error: err.trim() || `claude exited with ${code}` }) })
  return { cancel: () => child.kill() }
}

module.exports = { listSessions, history, args, parseEvent, send }
