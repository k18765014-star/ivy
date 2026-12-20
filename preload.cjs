const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('nexus', Object.freeze({
  version: () => ipcRenderer.invoke('app:version'),
  profilePath: () => ipcRenderer.invoke('profile:path'),
  openProfile: () => ipcRenderer.invoke('profile:open'),
  checkUpdates: () => ipcRenderer.invoke('updates:check'),
  downloadUpdate: () => ipcRenderer.invoke('updates:download'),
  installUpdate: () => ipcRenderer.invoke('updates:install'),
  onUpdateStatus: (callback) => { const listener=(_event,data)=>callback(data); ipcRenderer.on('updates:status',listener); return () => ipcRenderer.removeListener('updates:status',listener); },
  minimize: () => ipcRenderer.invoke('window:minimize'),
  toggleMaximize: () => ipcRenderer.invoke('window:toggle-maximize'),
  close: () => ipcRenderer.invoke('window:close'),
  openExternal: (url) => ipcRenderer.invoke('app:open-external', url),
  setProxy: (url) => ipcRenderer.invoke('network:set-proxy', url),
  importChromeBookmarks: () => ipcRenderer.invoke('import:chrome-bookmarks'),
  importChromePasswords: () => ipcRenderer.invoke('import:chrome-passwords'),
  passwordCount: () => ipcRenderer.invoke('vault:count'),
  passwordList: () => ipcRenderer.invoke('vault:list'),
  copyPassword: (index) => ipcRenderer.invoke('vault:copy-password', index),
  matchingPasswords: (origin) => ipcRenderer.invoke('vault:matching', origin),
  getCredential: (index, origin) => ipcRenderer.invoke('vault:get-credential', index, origin),
  importChromeHistory: () => ipcRenderer.invoke('import:chrome-history'),
  importedHistory: () => ipcRenderer.invoke('history:list')
}));
