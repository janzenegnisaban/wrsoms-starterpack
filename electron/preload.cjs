const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('posAPI', {
  openDrawer: (reason) => ipcRenderer.invoke('pos:open-drawer', reason),
  printReceipt: (html) => ipcRenderer.invoke('pos:print-receipt', html)
});
