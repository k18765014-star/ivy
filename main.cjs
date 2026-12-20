const { app, BrowserWindow, ipcMain, session, shell, dialog, safeStorage, clipboard } = require('electron');
const path = require('node:path');
const fs = require('node:fs');

const APP_ID = 'app.nexus.browser';
app.setAppUserModelId(APP_ID);
let mainWindow;
const passwordVaultFile = () => path.join(app.getPath('userData'), 'password-vault.enc');

function parseCsv(text) {
  const rows=[]; let row=[], cell='', quoted=false;
  for(let i=0;i<text.length;i++) { const ch=text[i];
    if(quoted) { if(ch==='"' && text[i+1]==='"'){cell+='"';i++;} else if(ch==='"') quoted=false; else cell+=ch; }
    else if(ch==='"') quoted=true; else if(ch===','){row.push(cell);cell='';} else if(ch==='\n'){row.push(cell);rows.push(row);row=[];cell='';} else if(ch!=='\\r') cell+=ch;
  }
  row.push(cell); if(row.some(x=>x!=='')) rows.push(row); return rows;
}
function readVault() {
  try { if(!safeStorage.isEncryptionAvailable() || !fs.existsSync(passwordVaultFile())) return [];
    return JSON.parse(safeStorage.decryptString(fs.readFileSync(passwordVaultFile())));
  } catch { return []; }
}
function writeVault(entries) {
  if(!safeStorage.isEncryptionAvailable()) throw new Error('Системное шифрование недоступно на этом устройстве.');
  fs.writeFileSync(passwordVaultFile(), safeStorage.encryptString(JSON.stringify(entries)), { mode: 0o600 });
}
function flattenChromeBookmarks(node, output=[]) {
  if(!node) return output;
  if(node.type==='url' && node.url && /^https?:\\/\\//i.test(node.url)) output.push({title:node.name||node.url,url:node.url});
  for(const child of node.children||[]) flattenChromeBookmarks(child,output);
  return output;
}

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

  ipcMain.handle('import:chrome-bookmarks', async () => {
    const picked = await dialog.showOpenDialog(mainWindow, { title:'Выбери файл Bookmarks из профиля Chrome', properties:['openFile'] });
    if(picked.canceled || !picked.filePaths[0]) return { cancelled:true };
    try {
      const data=JSON.parse(fs.readFileSync(picked.filePaths[0],'utf8'));
      const entries=flattenChromeBookmarks(data.roots);
      return { ok:true, entries, count:entries.length };
    } catch(error) { return { ok:false, message:error.message }; }
  });
  ipcMain.handle('import:chrome-passwords', async () => {
    const picked = await dialog.showOpenDialog(mainWindow, { title:'Выбери CSV-файл паролей, экспортированный из Chrome', properties:['openFile'], filters:[{name:'CSV',extensions:['csv']}] });
    if(picked.canceled || !picked.filePaths[0]) return { cancelled:true };
    try {
      const rows=parseCsv(fs.readFileSync(picked.filePaths[0],'utf8').replace(/^\uFEFF/,''));
      if(rows.length<2) throw new Error('В CSV нет записей.');
      const headers=rows[0].map(x=>x.trim().toLowerCase());
      const col=(...names)=>headers.findIndex(h=>names.includes(h));
      const ui=col('username','user name','login'), pi=col('password'), url=col('url','origin','website'), name=col('name','site');
      if(pi<0 || ui<0 || url<0) throw new Error('Не найдены столбцы url, username и password. Используй экспорт паролей Chrome в CSV.');
      const existing=readVault(), map=new Map(existing.map(x=>[x.url+'|'+x.username,x]));
      let added=0;
      for(const row of rows.slice(1)) {
        const website=String(row[url]||'').trim(), username=String(row[ui]||'').trim(), password=String(row[pi]||'');
        if(!website || !password) continue;
        const key=website+'|'+username;
        map.set(key,{name:String(row[name]||website).trim(),url:website,username,password,updatedAt:Date.now()});
        added++;
      }
      const merged=[...map.values()]; writeVault(merged);
      return {ok:true, imported:added, total:merged.length};
    } catch(error) { return {ok:false,message:error.message}; }
  });
  ipcMain.handle('vault:count', () => readVault().length);\n  ipcMain.handle('vault:list', () => readVault().map((entry,index)=>({index,name:entry.name,url:entry.url,username:entry.username})));\n  ipcMain.handle('vault:copy-password', (_event,index) => { const entry=readVault()[Number(index)]; if(!entry) return {ok:false}; clipboard.writeText(entry.password); return {ok:true}; });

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
