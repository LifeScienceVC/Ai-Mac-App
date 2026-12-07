// Talks to the Hermes API server on this Mac (gateway/platforms/api_server.py, default :8642).
// Runs in the main process so the renderer needs no CORS.
async function stream({ baseUrl, key, sessionId, messages }, emit, signal) {
  const res = await fetch(`${baseUrl.replace(/\/$/, '')}/chat/completions`, {
    method: 'POST', signal,
    headers: { 'content-type': 'application/json', ...(key ? { authorization: `Bearer ${key}` } : {}), ...(sessionId ? { 'x-hermes-session-id': sessionId } : {}) },
    body: JSON.stringify({ stream: true, messages })
  })
  if (!res.ok) { emit({ error: res.status === 401 ? 'Hermes refused the key (401). Set API_SERVER_KEY and paste it in Settings.' : `Hermes answered ${res.status}` }); return }
  const dec = new TextDecoder(); let buf = ''
  for await (const chunk of res.body) {
    buf += dec.decode(chunk, { stream: true })
    let i
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1)
      if (!line.startsWith('data:')) continue
      const data = line.slice(5).trim()
      if (data === '[DONE]') { emit({ done: true }); return }
      try { const t = JSON.parse(data).choices?.[0]?.delta?.content; if (t) emit({ delta: t }) } catch {}
    }
  }
  emit({ done: true })
}
module.exports = { stream }
