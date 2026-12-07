const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('bridge', {
  claudeList: () => ipcRenderer.invoke('claude:list'),
  claudeHistory: id => ipcRenderer.invoke('claude:history', id),
  // Start a turn; `on` receives { delta | session | done | error }. Returns cancel().
  run(kind, req, on) {
    const run = Math.random().toString(36).slice(2)
    const h = (_e, ev) => { on(ev); if (ev.done || ev.error) ipcRenderer.removeListener(`event:${run}`, h) }
    ipcRenderer.on(`event:${run}`, h)
    ipcRenderer.send(kind === 'claude' ? 'claude:send' : 'hermes:send', { run, ...req })
    return () => ipcRenderer.send('run:cancel', run)
  }
})
