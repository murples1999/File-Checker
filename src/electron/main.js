const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { analyzeFile } = require('../core/analyzer');

let mainWindow;

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 520,
    height: 480,
    resizable: false,
    titleBarStyle: 'hiddenInset',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));
}

function createResultWindow(result) {
  const resultWin = new BrowserWindow({
    width: 520,
    height: 500,
    minWidth: 420,
    minHeight: 400,
    resizable: true,
    alwaysOnTop: true,
    titleBarStyle: 'hiddenInset',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  resultWin.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  resultWin.webContents.on('did-finish-load', () => {
    resultWin.webContents.send('show-result', result);
  });
}

app.whenReady().then(async () => {
  // Check for context menu / CLI mode: --check <filePath>
  const checkIndex = process.argv.indexOf('--check');
  if (checkIndex !== -1 && process.argv[checkIndex + 1]) {
    const filePath = process.argv[checkIndex + 1];
    try {
      const result = await analyzeFile(filePath);
      createResultWindow(result);
    } catch (err) {
      createResultWindow({ error: err.message });
    }
  } else {
    createMainWindow();
  }
});

// IPC handler for drag-and-drop analysis from renderer
ipcMain.handle('analyze-file', async (_event, filePath) => {
  return analyzeFile(filePath);
});

app.on('window-all-closed', () => {
  app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createMainWindow();
  }
});
