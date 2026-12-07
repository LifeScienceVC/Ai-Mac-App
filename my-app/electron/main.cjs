const { app, BrowserWindow, Menu, ipcMain } = require('electron')
const path = require('node:path')
const claude = require('./claude.cjs')
const hermes = require('./hermes.cjs')

const runs = new Map()

function create() {
  const win = new BrowserWindow({
    width: 1280, height: 760, minWidth: 820, minHeight: 460,
    titleBarStyle: 'hiddenInset', trafficLightPosition: { x: 14, y: 14 },
    vibrancy: process.platform === 'darwin' ? 'sidebar' : undefined,
    backgroundColor: process.platform === 'darwin' ? '#00000000' : '#ffffff',
    webPreferences: { contextIsolation: true, preload: path.join(__dirname, 'preload.cjs'), webviewTag: true }
  })
  if (process.env.SHELL_DEV) win.loadURL('http://127.0.0.1:5180')
  else win.loadFile(path.join(__dirname, '../dist/index.html'))
}

// One streaming turn at a time per `run` id; events go back on `event:<run>`.
ipcMain.handle('claude:list', () => claude.listSessions())
ipcMain.handle('claude:history', (_e, id) => claude.history(id))
ipcMain.on('claude:send', (e, { run, ...req }) => {
  runs.set(run, claude.send(req, ev => e.sender.send(`event:${run}`, ev)))
})
ipcMain.on('hermes:send', (e, { run, ...req }) => {
  const ac = new AbortController()
  runs.set(run, { cancel: () => ac.abort() })
  hermes.stream(req, ev => e.sender.send(`event:${run}`, ev), ac.signal).catch(err => e.sender.send(`event:${run}`, { error: `Cannot reach Hermes at ${req.baseUrl}. Is it running? (${err.cause?.code || err.message})` }))
})
ipcMain.on('run:cancel', (_e, run) => { runs.get(run)?.cancel(); runs.delete(run) })

app.setName('My App')
app.whenReady().then(() => {
  if (process.platform === 'darwin') app.dock.setIcon(path.join(__dirname, '../build/icon.png'))
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    ...(process.platform === 'darwin' ? [{ role: 'appMenu' }] : []),
    { role: 'fileMenu' }, { role: 'editMenu' }, { role: 'viewMenu' }, { role: 'windowMenu' }
  ]))
  create()
})
app.on('window-all-closed', () => process.platform !== 'darwin' && app.quit())
app.on('activate', () => BrowserWindow.getAllWindows().length === 0 && create())
