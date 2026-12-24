const { app, BrowserWindow, ipcMain, session, shell, dialog, safeStorage, clipboard, net } = require('electron');
const initSqlJs = require('sql.js');
const { autoUpdater } = require('electron-updater');
const path = require('node:path');
const fs = require('node:fs');

const APP_ID = 'app.ivy.browser';
app.setAppUserModelId(APP_ID);
let mainWindow;
const passwordVaultFile = () => path.join(app.getPath('userData'), 'password-vault.enc');
const importedHistoryFile = () => path.join(app.getPath('userData'), 'imported-chrome-history.enc');
function readImportedHistory(){ try{if(!safeStorage.isEncryptionAvailable() || !fs.existsSync(importedHistoryFile())) return [];return JSON.parse(safeStorage.decryptString(fs.readFileSync(importedHistoryFile())));}catch{return [];} }
function writeImportedHistory(items){ if(!safeStorage.isEncryptionAvailable()) throw new Error('Системное шифрование недоступно на этом устройстве.');fs.writeFileSync(importedHistoryFile(),safeStorage.encryptString(JSON.stringify(items)),{mode:0o600}); }

function parseCsv(text) {
  const rows=[]; let row=[], cell='', quoted=false;
  for(let i=0;i<text.length;i++) { const ch=text[i];
    if(quoted) { if(ch==='"' && text[i+1]==='"'){cell+='"';i++;} else if(ch==='"') quoted=false; else cell+=ch; }
    else if(ch==='"') quoted=true; else if(ch===','){row.push(cell);cell='';} else if(ch==='\n'){row.push(cell);rows.push(row);row=[];cell='';} else if(ch!=='\r') cell+=ch;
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
  if(node.type==='url' && node.url && /^https?:\/\//i.test(node.url)) output.push({title:node.name||node.url,url:node.url});
  for(const child of node.children||[]) flattenChromeBookmarks(child,output);
  return output;
}

function getUserDataPath() {
  if (process.env.NEXUS_PORTABLE === '1' || process.env.PORTABLE_EXECUTABLE_DIR) {
    const portableDir = path.join(process.env.PORTABLE_EXECUTABLE_DIR || path.dirname(app.getPath('exe')), 'NEXUS-Data');
    fs.mkdirSync(portableDir, { recursive: true });
    return portableDir;
  }
  return path.join(app.getPath('appData'), 'NEXUS');
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440, height: 900, minWidth: 960, minHeight: 640,
    frame: false,
    backgroundColor: '#101117', show: false,
    title: 'IVY',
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
  fs.mkdirSync(app.getPath('userData'), { recursive: true });
  session.defaultSession.setPermissionRequestHandler((_wc, permission, callback) => {
    const allowed = new Set(['fullscreen', 'media', 'notifications', 'clipboard-read']);
    callback(allowed.has(permission));
  });

  // Track downloads from embedded browser tabs and expose safe file actions to the renderer.
  const browserSession = session.fromPartition('persist:nexus-default');
  let proxyCredentials = null;
  browserSession.on('login', (event, _webContents, details, authInfo, callback) => {
    if (!authInfo?.isProxy || !proxyCredentials) return;
    event.preventDefault();
    callback(proxyCredentials.username, proxyCredentials.password);
  });
  const shieldFile = path.join(app.getPath('userData'), 'shield-settings.json');
  let shieldSettings = { enabled: true, allow: [] };
  try { if (fs.existsSync(shieldFile)) shieldSettings = { ...shieldSettings, ...JSON.parse(fs.readFileSync(shieldFile, 'utf8')) }; } catch {}
  const adDomainSet = new Set();
  try { for (const host of fs.readFileSync(path.join(__dirname,'filters','ad-domains.txt'),'utf8').split(/\r?\n/)) if(host) adDomainSet.add(host); } catch {}
  const isListedAdHost = host => { let current=host; while(current){ if(adDomainSet.has(current)) return true; const dot=current.indexOf('.'); if(dot<0) break; current=current.slice(dot+1); } return false; };
  const adHosts = [
    /(^|\.)doubleclick\.net$/i, /(^|\.)googlesyndication\.com$/i,
    /(^|\.)googleadservices\.com$/i, /(^|\.)adservice\.google\.com$/i,
    /(^|\.)adnxs\.com$/i, /(^|\.)adform\.net$/i,
    /(^|\.)adroll\.com$/i, /(^|\.)adsrvr\.org$/i,
    /(^|\.)taboola\.com$/i, /(^|\.)outbrain\.com$/i,
    /(^|\.)criteo\.com$/i, /(^|\.)scorecardresearch\.com$/i,
    /(^|\.)googletagmanager\.com$/i, /(^|\.)google-analytics\.com$/i
  ];
  const saveShield = () => fs.writeFileSync(shieldFile, JSON.stringify(shieldSettings, null, 2), { mode: 0o600 });
  const shieldAllows = host => (shieldSettings.allow || []).some(domain => host === domain || host.endsWith('.' + domain));
  browserSession.webRequest.onBeforeRequest({ urls: ['<all_urls>'] }, (details, callback) => {
    if (!shieldSettings.enabled) return callback({});
    try {
      const host = new URL(details.url).hostname.toLowerCase();
      if (shieldAllows(host)) return callback({});
      if (isListedAdHost(host) || adHosts.some(pattern => pattern.test(host))) return callback({ cancel: true });
    } catch {}
    callback({});
  });
  ipcMain.handle('shield:get', () => ({ ...shieldSettings }));
  ipcMain.handle('shield:set-enabled', (_event, enabled) => {
    shieldSettings.enabled = Boolean(enabled); saveShield(); return { ...shieldSettings };
  });
  ipcMain.handle('shield:allow-domain', (_event, domain) => {
    const value = String(domain || '').toLowerCase().trim().replace(/^www\./, '');
    if (!/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(value)) return { ok: false, message: 'Некорректный домен.' };
    shieldSettings.allow = [...new Set([...(shieldSettings.allow || []), value])];
    saveShield(); return { ok: true, ...shieldSettings };
  });
  ipcMain.handle('shield:clear-allow', () => { shieldSettings.allow=[];saveShield();return {ok:true,...shieldSettings}; });
  ipcMain.handle('shield:remove-domain', (_event, domain) => {
    shieldSettings.allow = (shieldSettings.allow || []).filter(x => x !== String(domain || '').toLowerCase());
    saveShield(); return { ok: true, ...shieldSettings };
  });

  const downloadHistoryFile=path.join(app.getPath('userData'),'downloads.json');
  const downloads = new Map();
  try { for(const entry of JSON.parse(fs.readFileSync(downloadHistoryFile,'utf8'))) downloads.set(Number(entry.id),{...entry,item:null,state:['progressing','paused'].includes(entry.state)?'interrupted':entry.state}); } catch {}
  let nextDownloadId = Math.max(0,...downloads.keys())+1;
  let downloadSaveTimer=null;
  const persistDownloads=()=>{clearTimeout(downloadSaveTimer);downloadSaveTimer=setTimeout(()=>{try{fs.writeFileSync(downloadHistoryFile,JSON.stringify([...downloads.values()].map(({item,...entry})=>entry).slice(-150),null,2),{mode:0o600});}catch{}},500);};
  const publishDownloads = () => {
    persistDownloads();
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('downloads:changed', [...downloads.values()].map(({ item, ...entry }) => entry));
    }
  };
  browserSession.on('will-download', (_event, item) => {
    const id = nextDownloadId++;
    const entry = {
      id, item, filename: item.getFilename(), url: item.getURL(),
      state: 'progressing', received: 0, total: item.getTotalBytes(), savePath: ''
    };
    downloads.set(id, entry);
    const update = () => {
      entry.filename = item.getFilename();
      entry.received = item.getReceivedBytes();
      entry.total = item.getTotalBytes();
      publishDownloads();
    };
    item.on('updated', (_event, state) => {
      entry.state = state === 'interrupted' ? 'interrupted' : (item.isPaused() ? 'paused' : 'progressing');
      update();
    });
    item.once('done', (_event, state) => {
      entry.state = state;
      entry.savePath = item.getSavePath();
      update();
    });
    update();
  });
  ipcMain.handle('downloads:list', () => [...downloads.values()].map(({ item, ...entry }) => entry));
  ipcMain.handle('downloads:pause', (_event,id) => { const entry=downloads.get(Number(id));if(!entry||entry.state!=='progressing')return false;entry.item.pause();entry.state='paused';publishDownloads();return true; });
  ipcMain.handle('downloads:resume', (_event,id) => { const entry=downloads.get(Number(id));if(!entry||entry.state!=='paused'||!entry.item.canResume())return false;entry.item.resume();entry.state='progressing';publishDownloads();return true; });
  ipcMain.handle('downloads:cancel', (_event, id) => {
    const entry = downloads.get(Number(id));
    if (!entry || entry.state !== 'progressing') return false;
    entry.item.cancel();
    return true;
  });
  ipcMain.handle('downloads:open', async (_event, id) => {
    const entry = downloads.get(Number(id));
    if (!entry?.savePath || entry.state !== 'completed') return false;
    return !(await shell.openPath(entry.savePath));
  });
  ipcMain.handle('downloads:remove', (_event,id) => { const removed=downloads.delete(Number(id));if(removed)publishDownloads();return removed; });
  ipcMain.handle('downloads:show', (_event, id) => {
    const entry = downloads.get(Number(id));
    if (!entry?.savePath) return false;
    shell.showItemInFolder(entry.savePath);
    return true;
  });

  ipcMain.handle('data:clear-sites', async () => { const options={storages:['cookies','localstorage','indexdb','serviceworkers','cachestorage','filesystem','websql']}; await browserSession.clearStorageData(options); await session.defaultSession.clearStorageData(options); return {ok:true}; });

  ipcMain.handle('network:set-proxy', async (_event, proxyUrl) => {
    try {
      const value = String(proxyUrl || '').trim();
      let proxyConfig = { mode: 'direct' };
      proxyCredentials = null;
      if (value) {
        const parsed = new URL(value);
        if (!['http:', 'https:', 'socks5:'].includes(parsed.protocol) || !parsed.hostname || !parsed.port) {
          throw new Error('Используй http://host:port, https://host:port или socks5://host:port');
        }
        if (parsed.username || parsed.password) {
          proxyCredentials = {
            username: decodeURIComponent(parsed.username),
            password: decodeURIComponent(parsed.password)
          };
        }
        proxyConfig = { proxyRules: `${parsed.protocol}//${parsed.hostname}:${parsed.port}` };
      }
      await session.defaultSession.setProxy(proxyConfig);
      await browserSession.setProxy(proxyConfig);
      return { ok: true, enabled: Boolean(value), message: value ? 'Прокси настроен. Проверяем соединение…' : 'Прокси отключён.' };
    } catch (error) {
      proxyCredentials = null;
      return { ok: false, message: error?.message || 'Не удалось применить прокси.' };
    }
  });

  ipcMain.handle('network:test-proxy', async () => {
    return await new Promise(resolve => {
      let settled = false;
      const finish = result => { if (settled) return; settled = true; resolve(result); };
      const request = net.request({ method: 'GET', url: 'https://example.com/', session: browserSession });
      const timeout = setTimeout(() => { request.abort(); finish({ ok: false, message: 'Проверка соединения: превышено время ожидания (12 секунд).' }); }, 12000);
      request.on('response', response => {
        clearTimeout(timeout);
        response.on('end', () => finish({
          ok: response.statusCode >= 200 && response.statusCode < 400,
          status: response.statusCode,
          message: response.statusCode >= 200 && response.statusCode < 400
            ? `Прокси работает: example.com ответил HTTP ${response.statusCode}.`
            : `Прокси подключился, но example.com вернул HTTP ${response.statusCode}.`
        }));
        response.on('error', error => { clearTimeout(timeout); finish({ ok: false, message: error.message || 'Ошибка чтения ответа.' }); });
        response.resume();
      });
      request.on('error', error => { clearTimeout(timeout); finish({ ok: false, message: `Проверка прокси не прошла: ${error.message}` }); });
      request.end();
    });
  });

  ipcMain.handle('import:chrome-profile', async () => {
    const userData = path.join(app.getPath('home'), 'AppData', 'Local', 'Google', 'Chrome', 'User Data');
    if (!fs.existsSync(userData)) return { ok:false, message:'Профиль Google Chrome не найден в стандартной папке Windows.' };
    try {
      const profiles = fs.readdirSync(userData, { withFileTypes:true })
        .filter(entry => entry.isDirectory() && (entry.name === 'Default' || /^Profile \d+$/.test(entry.name)))
        .map(entry => path.join(userData, entry.name));
      const bookmarkMap = new Map();
      const historyMap = new Map(readImportedHistory().map(item => [item.url,item]));
      let profilesRead = 0, historyErrors = 0;
      for (const profile of profiles) {
        let profileRead = false;
        try {
          const bookmarkFile = path.join(profile, 'Bookmarks');
          if (fs.existsSync(bookmarkFile)) {
            const data = JSON.parse(fs.readFileSync(bookmarkFile,'utf8'));
            for (const item of flattenChromeBookmarks(data.roots)) bookmarkMap.set(item.url,item);
            profileRead = true;
          }
        } catch {}
        try {
          const historyFile = path.join(profile, 'History');
          if (fs.existsSync(historyFile)) {
            const SQL = await initSqlJs({locateFile:file=>path.join(path.dirname(require.resolve('sql.js')),file)});
            const db = new SQL.Database(new Uint8Array(fs.readFileSync(historyFile)));
            const result = db.exec("SELECT url, title, last_visit_time, visit_count FROM urls WHERE url LIKE 'http://%' OR url LIKE 'https://%' ORDER BY last_visit_time DESC LIMIT 20000");
            db.close();
            for (const row of result[0]?.values||[]) {
              const item={url:String(row[0]||''),title:String(row[1]||row[0]||''),lastVisit:Math.max(0,Math.floor((Number(row[2]||0)/1000000)-11644473600)),visitCount:Number(row[3]||0)};
              const old=historyMap.get(item.url);
              historyMap.set(item.url,old?{...old,...item,visitCount:Math.max(old.visitCount||0,item.visitCount||0)}:item);
            }
            profileRead = true;
          }
        } catch { historyErrors++; }
        if(profileRead) profilesRead++;
      }
      const history=[...historyMap.values()].sort((a,b)=>b.lastVisit-a.lastVisit);
      writeImportedHistory(history);
      return {ok:true,profiles:profilesRead,bookmarks:[...bookmarkMap.values()],bookmarkCount:bookmarkMap.size,historyCount:history.length,historyErrors};
    } catch(error) { return {ok:false,message:'Не удалось прочитать профиль Chrome: '+(error?.message||'ошибка')}; }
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
  ipcMain.handle('vault:count', () => readVault().length);
  ipcMain.handle('vault:list', () => readVault().map((entry,index)=>({index,name:entry.name,url:entry.url,username:entry.username})));
  ipcMain.handle('vault:copy-password', (_event,index) => { const entry=readVault()[Number(index)]; if(!entry) return {ok:false}; clipboard.writeText(entry.password); return {ok:true}; });


  ipcMain.handle('import:chrome-history', async () => {
    const picked = await dialog.showOpenDialog(mainWindow, { title:'Выбери копию файла History из профиля Chrome (закрой Chrome перед копированием)', properties:['openFile'] });
    if(picked.canceled || !picked.filePaths[0]) return {cancelled:true};
    try {
      const SQL = await initSqlJs({locateFile:file=>path.join(path.dirname(require.resolve('sql.js')),file)});
      const db = new SQL.Database(new Uint8Array(fs.readFileSync(picked.filePaths[0])));
      const result = db.exec("SELECT url, title, last_visit_time, visit_count FROM urls WHERE url LIKE 'http://%' OR url LIKE 'https://%' ORDER BY last_visit_time DESC LIMIT 20000");
      db.close();
      const rows=result[0]?.values||[];
      const items=rows.map(row=>({url:String(row[0]||''),title:String(row[1]||row[0]||''),lastVisit:Math.max(0,Math.floor((Number(row[2]||0)/1000000)-11644473600)),visitCount:Number(row[3]||0)}));
      const merged=new Map(readImportedHistory().map(x=>[x.url,x]));
      for(const item of items){const old=merged.get(item.url);merged.set(item.url,old?{...old,...item,visitCount:Math.max(old.visitCount||0,item.visitCount||0)}:item);}
      const all=[...merged.values()].sort((a,b)=>b.lastVisit-a.lastVisit);
      writeImportedHistory(all);
      return {ok:true,imported:items.length,total:all.length};
    } catch(error) { return {ok:false,message:'Не удалось прочитать историю Chrome. Закрой Chrome и выбери копию файла History. '+(error?.message||'')}; }
  });
  ipcMain.handle('history:list', () => readImportedHistory().slice(0,300).map(({url,title,lastVisit,visitCount})=>({url,title,lastVisit,visitCount})));
  ipcMain.handle('vault:matching', (_event, origin) => {
    let host; try{host=new URL(String(origin)).hostname.toLowerCase();}catch{return [];}
    return readVault().map((entry,index)=>{let savedHost;try{savedHost=new URL(entry.url).hostname.toLowerCase();}catch{return null;}
      return (host===savedHost || host.endsWith('.'+savedHost)) ? {index,name:entry.name,username:entry.username,url:entry.url} : null;
    }).filter(Boolean);
  });
  ipcMain.handle('vault:get-credential', (_event,index,origin) => {
    let requested;try{requested=new URL(String(origin)).origin;}catch{return {ok:false};}
    const entry=readVault()[Number(index)];if(!entry)return {ok:false};
    try{if(new URL(entry.url).origin!==requested)return {ok:false};}catch{return {ok:false};}
    return {ok:true,username:entry.username,password:entry.password};
  });

  autoUpdater.autoDownload = false;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on('checking-for-update', () => mainWindow?.webContents.send('updates:status', {state:'checking'}));
  autoUpdater.on('update-available', info => mainWindow?.webContents.send('updates:status', {state:'available',version:info.version}));
  autoUpdater.on('update-not-available', info => mainWindow?.webContents.send('updates:status', {state:'latest',version:info.version}));
  autoUpdater.on('download-progress', progress => mainWindow?.webContents.send('updates:status', {state:'downloading',percent:Math.round(progress.percent)}));
  autoUpdater.on('update-downloaded', info => mainWindow?.webContents.send('updates:status', {state:'downloaded',version:info.version}));
  autoUpdater.on('error', error => mainWindow?.webContents.send('updates:status', {state:'error',message:error?.message||'Ошибка обновления'}));
  ipcMain.handle('updates:check', async () => {
    try {
      const result=await autoUpdater.checkForUpdates();
      return {ok:true,version:result?.updateInfo?.version||app.getVersion()};
    } catch(error) {
      const detail=String(error?.message||'');
      const message=/releases\.atom|status code 404|Not Found/i.test(detail)
        ? 'Сервер обновлений недоступен. Репозиторий IVY закрытый, поэтому GitHub не отдаёт канал релизов приложению. Установленная версия продолжит работать; для автообновлений нужен публичный канал релизов.'
        : (detail||'Не удалось проверить обновления.');
      return {ok:false,message};
    }
  });
  ipcMain.handle('updates:download', async () => { try { await autoUpdater.downloadUpdate(); return {ok:true}; } catch(error) { return {ok:false,message:error?.message||'Не удалось скачать обновление'}; } });
  ipcMain.handle('updates:install', () => { autoUpdater.quitAndInstall(); return {ok:true}; });
  ipcMain.handle('app:version', () => app.getVersion());
  ipcMain.handle('profile:path', () => app.getPath('userData'));
  ipcMain.handle('profile:open', async () => {
    const folder = app.getPath('userData');
    fs.mkdirSync(folder, { recursive: true });
    const error = await shell.openPath(folder);
    return { ok: !error, message: error || '' };
  });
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
  // Startup update checks are intentionally user-triggered while the release feed is private.
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
