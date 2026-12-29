const { ipcRenderer, contextBridge } = require('electron');
contextBridge.exposeInMainWorld('panel', {
  send: (action, rev, slot) => ipcRenderer.invoke('lab', action, rev, slot),
  update: (fn) => ipcRenderer.on('state', (_, state) => fn(state)),
});
