const { contextBridge, ipcRenderer, webUtils } = require('electron');

contextBridge.exposeInMainWorld('fileChecker', {
  analyzeFile: (filePath) => ipcRenderer.invoke('analyze-file', filePath),
  onShowResult: (callback) => {
    ipcRenderer.on('show-result', (_event, result) => callback(result));
  },
  getPathForFile: (file) => {
    // Electron 32+ uses webUtils.getPathForFile; older versions use file.path
    if (webUtils && typeof webUtils.getPathForFile === 'function') {
      return webUtils.getPathForFile(file);
    }
    return file.path;
  },
});
