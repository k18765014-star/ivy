const { app, BrowserWindow, ipcMain, session, shell } = require('electron');
const path = require('node:path');
const fs = require('node:fs');

const APP_ID = 'app.nexus.browser';
app.setAppUserModelId(APP_ID);
let mainWindow;

function getUserDataPath() {
  if (process.env.NEXUS_PORTABLE === '1' || process.env.PORTABLE_EXECUTABLE_DIR) {
    const portableDir = path.join(process.env.PORTABLE_EXECUTABLE_DIR || path.dirname(app.getPath('exe')), 'NEXUS-Data');
    fs.mkdirSync(portableDir, { recursive: true });
    return portableDir;
  }
  return app.getPath('userData');
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440, height: 900, minWidth: 960, minHeight: 640,
    frame: false,
    backgroundColor: '#101117', show: false,
    title: 'NEXUS Browser',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webviewTag: true
    }
  });
  mainWindow.loadFile(path.join(__dirname, 'index.html'));
  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.on('closed', () => { mainWindow = null; });
}

app.whenReady().then(() => {
  app.setPath('userData', getUserDataPath());
  session.defaultSession.setPermissionRequestHandler((_wc, permission, callback) => {
    const allowed = new Set(['fullscreen', 'media', 'notifications', 'clipboard-read']);
    callback(allowed.has(permission));
  });
  ipcMain.handle('network:set-proxy', async (_event, proxyUrl) => {
    try {
      const value = String(proxyUrl || '').trim();
      const proxyConfig = value
        ? (() => {
            const parsed = new URL(value);
            if (!['http:', 'https:', 'socks5:'].includes(parsed.protocol) || !parsed.hostname || !parsed.port) {
              throw new Error('Use http://host:port, https://host:port or socks5://host:port');
            }
            return { proxyRules: `${parsed.protocol}//${parsed.hostname}:${parsed.port}` };
          })()
        : { mode: 'direct' };
      await session.defaultSession.setProxy(proxyConfig);
      await session.fromPartition('persist:nexus-default').setProxy(proxyConfig);
      return { ok: true, enabled: Boolean(value), message: value ? 'Прокси применён. Перезагрузи открытые вкладки.' : 'Прокси отключён.' };
    } catch (error) {
      return { ok: false, message: error?.message || 'Не удалось применить прокси.' };
    }
  });
  ipcMain.handle('app:version', () => app.getVersion());
  ipcMain.handle('window:minimize', () => { if (mainWindow) mainWindow.minimize(); });
  ipcMain.handle('window:toggle-maximize', () => {
    if (!mainWindow) return false;
    if (mainWindow.isMaximized()) mainWindow.unmaximize();
    else mainWindow.maximize();
    return mainWindow.isMaximized();
  });
  ipcMain.handle('window:close', () => { if (mainWindow) mainWindow.close(); });
  ipcMain.handle('app:open-external', async (_event, url) => {
    try {
      const parsed = new URL(url);
      if (!['https:', 'http:', 'mailto:'].includes(parsed.protocol)) return false;
      await shell.openExternal(parsed.toString());
      return true;
    } catch { return false; }
  });
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
