// Mac window: hidden inset titlebar (traffic lights over the sidebar) and sidebar vibrancy, as Hermes does.
const { app, BrowserWindow } = require('electron')
const path = require('node:path')

function create() {
  const win = new BrowserWindow({
    width: 1100, height: 680, minWidth: 720, minHeight: 420,
    titleBarStyle: 'hiddenInset', trafficLightPosition: { x: 14, y: 14 },
    vibrancy: process.platform === 'darwin' ? 'sidebar' : undefined,
    backgroundColor: process.platform === 'darwin' ? '#00000000' : '#ffffff',
    webPreferences: { contextIsolation: true }
  })
  if (process.env.SHELL_DEV) win.loadURL('http://127.0.0.1:5180')
  else win.loadFile(path.join(__dirname, '../dist/index.html'))
}
app.whenReady().then(create)
app.on('window-all-closed', () => process.platform !== 'darwin' && app.quit())
app.on('activate', () => BrowserWindow.getAllWindows().length === 0 && create())
