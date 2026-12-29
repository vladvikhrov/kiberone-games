'use strict';
const { contextBridge, ipcRenderer } = require('electron');
if (process.isMainFrame)
  contextBridge.exposeInMainWorld('workshop', {
    read: () => ipcRenderer.sendSync('workshop.read'),
    save: (text) =>
      typeof text === 'string' && text.length <= 65536 && ipcRenderer.sendSync('workshop.write', text),
  });
