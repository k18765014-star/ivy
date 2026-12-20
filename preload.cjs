const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('nexus', Object.freeze({
  version: () => ipcRenderer.invoke('app:version'),
  minimize: () => ipcRenderer.invoke('window:minimize'),
  toggleMaximize: () => ipcRenderer.invoke('window:toggle-maximize'),
  close: () => ipcRenderer.invoke('window:close'),
  openExternal: (url) => ipcRenderer.invoke('app:open-external', url),
  setProxy: (url) => ipcRenderer.invoke('network:set-proxy', url)
}));
