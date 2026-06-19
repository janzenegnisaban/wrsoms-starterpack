const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');

const isDev = !app.isPackaged;

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    title: 'AquaFlow POS',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.cjs')
    },
    autoHideMenuBar: true
  });

  if (isDev) {
    win.loadURL('http://localhost:5173');
    win.webContents.openDevTools({ mode: 'detach' });
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  return win;
}

ipcMain.handle('pos:open-drawer', async (_event, reason) => {
  console.log('[POS] Cash drawer open signal:', reason ?? 'manual');
  return { ok: true, simulated: true };
});

ipcMain.handle('pos:print-receipt', async (event, html) => {
  const parent = BrowserWindow.fromWebContents(event.sender);
  const printWin = new BrowserWindow({
    show: false,
    webPreferences: { nodeIntegration: false }
  });

  await printWin.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`);
  await new Promise((resolve) => {
    printWin.webContents.print({ silent: false, printBackground: true }, () => {
      printWin.close();
      resolve();
    });
  });

  if (parent) parent.focus();
  return { ok: true };
});

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
