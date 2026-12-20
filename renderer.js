const $ = (id) => document.getElementById(id);
let tabs = [];
let activeId = null;
let nextId = 1;
const tabsEl = $('tabs'), webviewsEl = $('webviews'), homeEl = $('home'), settingsEl = $('settingsPanel');
const appearanceKey = 'nexus-appearance-v2';
const proxyKey = 'nexus-proxy-url';
const defaults = {theme:'nexus',wallpaper:'sunset',clock:'orbit',showClock:true,showDate:true,showSeconds:false,hour24:true,scale:100,opacity:100,animations:true,compact:false,mode:'normal',customWallpaper:''};
let appearance = {...defaults, ...readAppearance()};

function readAppearance(){try{return JSON.parse(localStorage.getItem(appearanceKey)||'{}')}catch{return {}}}
function saveAppearance(){localStorage.setItem(appearanceKey,JSON.stringify(appearance))}
function applyAppearance(){
  document.documentElement.dataset.theme=appearance.theme;
  document.documentElement.dataset.wallpaper=appearance.wallpaper;
  document.documentElement.dataset.clock=appearance.clock;
  document.documentElement.dataset.mode=appearance.mode;
  document.documentElement.style.setProperty('--ui-scale',appearance.scale/100);
  document.documentElement.style.setProperty('--home-opacity',appearance.opacity/100);
  document.documentElement.style.setProperty('--custom-wallpaper', appearance.customWallpaper ? `url("${appearance.customWallpaper.replace(/["\\]/g,'')}")` : 'none');
  document.body.classList.toggle('no-animations',!appearance.animations);
  document.body.classList.toggle('compact-cards',appearance.compact);
  $('clock').classList.toggle('hidden',!appearance.showClock);
  $('date').classList.toggle('hidden',!appearance.showDate);
  document.querySelectorAll('.theme-choice').forEach(x=>x.classList.toggle('selected',x.dataset.theme===appearance.theme));
  document.querySelectorAll('.wallpaper-choice').forEach(x=>x.classList.toggle('selected',x.dataset.wallpaper===appearance.wallpaper));
  document.querySelectorAll('.clock-choice').forEach(x=>x.classList.toggle('selected',x.dataset.clock===appearance.clock));
  document.querySelectorAll('.mode-choice').forEach(x=>x.classList.toggle('active',x.dataset.mode===appearance.mode));
  $('showClock').checked=appearance.showClock; $('showDate').checked=appearance.showDate;
  $('showSeconds').checked=appearance.showSeconds; $('hour24').checked=appearance.hour24;
  $('animations').checked=appearance.animations; $('compactCards').checked=appearance.compact;
  $('uiScale').value=appearance.scale; $('scaleValue').textContent=appearance.scale+'%';
  $('bgOpacity').value=appearance.opacity; $('opacityValue').textContent=appearance.opacity+'%';
  $('customWallpaper').value=appearance.customWallpaper||'';
  $('proxyAddress').value=localStorage.getItem(proxyKey)||'';
  $('proxyStatus').textContent=localStorage.getItem(proxyKey)?'Прокси сохранён. Нажми «Применить прокси» после запуска.':'Прокси не настроен';
}
function updateAppearance(key,value){appearance[key]=value;saveAppearance();applyAppearance();tick()}
function normalizeAddress(value) {
  const text = value.trim();
  if (!text) return 'https://www.google.com';
  if (/^(https?:\/\/|file:)/i.test(text)) return text;
  if (/^localhost(:\d+)?/i.test(text) || /^\d{1,3}(\.\d{1,3}){3}(:\d+)?/.test(text)) return `http://${text}`;
  if (/^[\w-]+(\.[\w-]+)+(\/.*)?$/.test(text)) return `https://${text}`;
  return `https://www.google.com/search?q=${encodeURIComponent(text)}`;
}
function currentTab(){ return tabs.find(t=>t.id===activeId); }
function createTab(url='home', title='Новая вкладка') {
  const id=nextId++;
  const tab={id,url,title,view:null}; tabs.push(tab);
  if(url!=='home') attachWebview(tab);
  renderTabs(); activateTab(id); return tab;
}
function attachWebview(tab){
  const view=document.createElement('webview');
  view.setAttribute('src',tab.url); view.setAttribute('allowpopups','');
  view.setAttribute('partition','persist:nexus-default');
  view.setAttribute('webpreferences','contextIsolation=yes, nodeIntegration=no');
  view.addEventListener('page-title-updated',e=>{tab.title=e.title||tab.title;renderTabs();});
  view.addEventListener('did-navigate',e=>{tab.url=e.url;if(activeId===tab.id)$('address').value=e.url;});
  view.addEventListener('did-navigate-in-page',e=>{tab.url=e.url;if(activeId===tab.id)$('address').value=e.url;});
  view.addEventListener('dom-ready',()=>{if(activeId===tab.id)$('address').value=tab.url;});
  view.addEventListener('new-window',e=>createTab(e.url));
  webviewsEl.appendChild(view); tab.view=view;
}
function activateTab(id){
  activeId=id; const tab=currentTab(); if(!tab)return;
  tabs.forEach(t=>{if(t.view)t.view.classList.toggle('active',t.id===id);});
  const isHome=tab.url==='home'; homeEl.classList.toggle('hidden',!isHome);
  webviewsEl.style.display=isHome?'none':'block'; settingsEl.classList.add('hidden');
  $('address').value=isHome?'':tab.url; renderTabs();
  document.querySelectorAll('.side-item').forEach(x=>x.classList.toggle('active',x.dataset.url==='home'&&isHome));
}
function renderTabs(){
  tabsEl.innerHTML='';
  tabs.forEach(t=>{
    const b=document.createElement('button');b.className='tab'+(t.id===activeId?' active':'');
    const dot=document.createElement('span');dot.textContent='✿';dot.style.color=t.id===activeId?'#ff9b83':'#73788d';
    const label=document.createElement('span');label.className='tab-title';label.textContent=t.url==='home'?'NEXUS Home':(t.title||new URL(t.url).hostname);
    const close=document.createElement('span');close.className='tab-close';close.textContent='×';close.onclick=(e)=>{e.stopPropagation();closeTab(t.id);};
    b.append(dot,label,close);b.onclick=()=>activateTab(t.id);tabsEl.appendChild(b);
  });
}
function closeTab(id){
  const idx=tabs.findIndex(t=>t.id===id);if(idx<0)return;
  const [removed]=tabs.splice(idx,1);if(removed.view)removed.view.remove();
  if(!tabs.length){createTab();return;}
  if(activeId===id)activateTab(tabs[Math.max(0,idx-1)].id);else renderTabs();
}
function navigate(value){const tab=currentTab();if(!tab)return;const url=normalizeAddress(value);tab.url=url;tab.title='Загрузка…';if(!tab.view)attachWebview(tab);else tab.view.src=url;activateTab(tab.id);}
$('newTab').onclick=()=>createTab();
$('addressForm').onsubmit=e=>{e.preventDefault();navigate($('address').value);};
$('homeSearch').onsubmit=e=>{e.preventDefault();navigate($('homeQuery').value);};
document.querySelectorAll('[data-url]').forEach(el=>el.addEventListener('click',()=>{const u=el.dataset.url;if(u==='home'){createTab();}else createTab(u,el.innerText.trim());}));
$('back').onclick=()=>{const v=currentTab()?.view;if(v?.canGoBack())v.goBack();};
$('forward').onclick=()=>{const v=currentTab()?.view;if(v?.canGoForward())v.goForward();};
$('reload').onclick=()=>{const v=currentTab()?.view;if(v)v.reload();else activateTab(activeId);};
$('bookmark').onclick=()=>{const t=currentTab();if(t&&t.url!=='home'){const list=JSON.parse(localStorage.getItem('nexus-bookmarks')||'[]');if(!list.some(x=>x.url===t.url)){list.push({url:t.url,title:t.title});localStorage.setItem('nexus-bookmarks',JSON.stringify(list));$('bookmark').textContent='★';setTimeout(()=>$('bookmark').textContent='☆',900);}}};
$('toggleSidebar').onclick=()=>{$('sidebar').classList.toggle('collapsed');$('sidebar').style.width=$('sidebar').classList.contains('collapsed')?'0':'76px';$('sidebar').style.padding=$('sidebar').classList.contains('collapsed')?'0':'17px 8px';};
$('settingsBtn').onclick=()=>{homeEl.classList.add('hidden');webviewsEl.style.display='none';settingsEl.classList.remove('hidden');$('customizePanel').classList.add('hidden');};
$('customizeBtn').onclick=()=>{$('customizePanel').classList.toggle('hidden');settingsEl.classList.add('hidden');};
$('closeCustomize').onclick=()=> $('customizePanel').classList.add('hidden');
document.querySelectorAll('.custom-tab').forEach(btn=>btn.addEventListener('click',()=>{
  document.querySelectorAll('.custom-tab').forEach(x=>x.classList.toggle('active',x===btn));
  document.querySelectorAll('.custom-section').forEach(x=>x.classList.toggle('hidden',x.dataset.section!==btn.dataset.tab));
}));
document.querySelectorAll('.theme-choice').forEach(x=>x.onclick=()=>updateAppearance('theme',x.dataset.theme));
document.querySelectorAll('.wallpaper-choice').forEach(x=>x.onclick=()=>{updateAppearance('wallpaper',x.dataset.wallpaper);updateAppearance('customWallpaper','')});
document.querySelectorAll('.clock-choice').forEach(x=>x.onclick=()=>updateAppearance('clock',x.dataset.clock));
document.querySelectorAll('.mode-choice').forEach(x=>x.onclick=()=>updateAppearance('mode',x.dataset.mode));
$('applyWallpaper').onclick=()=>{const url=$('customWallpaper').value.trim();if(/^https:\/\/.+/i.test(url)){updateAppearance('customWallpaper',url);updateAppearance('wallpaper','custom')}else alert('Укажи полный HTTPS-адрес изображения.')};
[['showClock','showClock'],['showDate','showDate'],['showSeconds','showSeconds'],['hour24','hour24'],['animations','animations'],['compactCards','compact']].forEach(([id,key])=>$(id).onchange=e=>updateAppearance(key,e.target.checked));
$('uiScale').oninput=e=>{appearance.scale=Number(e.target.value);$('scaleValue').textContent=appearance.scale+'%';document.documentElement.style.setProperty('--ui-scale',appearance.scale/100);saveAppearance()};
$('bgOpacity').oninput=e=>{appearance.opacity=Number(e.target.value);$('opacityValue').textContent=appearance.opacity+'%';document.documentElement.style.setProperty('--home-opacity',appearance.opacity/100);saveAppearance()};
$('resetAppearance').onclick=()=>{appearance={...defaults};saveAppearance();applyAppearance()};
$('applyProxy').onclick=async()=>{
  const value=$('proxyAddress').value.trim();
  if(!/^(https?|socks5):\/\//i.test(value)){ $('proxyStatus').textContent='Нужен адрес http://, https:// или socks5://'; return; }
  $('proxyStatus').textContent='Применяем прокси…';
  const result=await window.nexus?.setProxy(value);
  if(result?.ok){localStorage.setItem(proxyKey,value);$('proxyStatus').textContent=result.message;tabs.forEach(t=>{if(t.view)t.view.reload();});}
  else $('proxyStatus').textContent=result?.message||'Прокси недоступен в этой сборке.';
};
async function refreshPasswordVault(){\n  const list=$('passwordList'); if(!list)return; list.replaceChildren();\n  const entries=await window.nexus?.passwordList().catch(()=>[] )||[];\n  if(!entries.length){list.textContent='Сохранённых паролей пока нет.';return;}\n  entries.forEach(entry=>{\n    const card=document.createElement('div');card.className='vault-entry';\n    const title=document.createElement('b');title.textContent=entry.name||entry.url;\n    const url=document.createElement('small');url.textContent=entry.url;\n    const user=document.createElement('span');user.textContent=entry.username||'Без имени пользователя';\n    const copy=document.createElement('button');copy.textContent='Копировать пароль';copy.onclick=async()=>{const result=await window.nexus?.copyPassword(entry.index);copy.textContent=result?.ok?'Скопировано':'Ошибка';setTimeout(()=>copy.textContent='Копировать пароль',1300);};\n    card.append(title,url,user,copy);list.append(card);\n  });\n}\n$('importBookmarks').onclick=async()=>{\n  $('importStatus').textContent='Выбери файл Bookmarks из папки профиля Chrome…';\n  const result=await window.nexus?.importChromeBookmarks();\n  if(result?.cancelled)return;\n  if(!result?.ok){$('importStatus').textContent=result?.message||'Не удалось импортировать закладки.';return;}\n  const existing=JSON.parse(localStorage.getItem('nexus-bookmarks')||'[]');\n  const map=new Map(existing.map(x=>[x.url,x]));\n  result.entries.forEach(x=>map.set(x.url,x));\n  localStorage.setItem('nexus-bookmarks',JSON.stringify([...map.values()]));\n  $('importStatus').textContent=`Импортировано закладок: ${result.count}. Всего: ${map.size}.`;\n};\n$('importPasswords').onclick=async()=>{\n  $('importStatus').textContent='Выбери CSV, экспортированный из Chrome…';\n  const result=await window.nexus?.importChromePasswords();\n  if(result?.cancelled)return;\n  if(!result?.ok){$('importStatus').textContent=result?.message||'Не удалось импортировать пароли.';return;}\n  $('importStatus').textContent=`Импортировано записей: ${result.imported}. В защищённом хранилище: ${result.total}.`;\n  refreshPasswordVault();\n};\nwindow.nexus?.passwordCount().then(n=>{$('importStatus').textContent=`Паролей в защищённом хранилище: ${n}.`;}).catch(()=>{});\nrefreshPasswordVault();\n$('disableProxy').onclick=async()=>{
  $('proxyStatus').textContent='Отключаем прокси…';
  const result=await window.nexus?.setProxy('');
  if(result?.ok){localStorage.removeItem(proxyKey);$('proxyAddress').value='';$('proxyStatus').textContent=result.message;tabs.forEach(t=>{if(t.view)t.view.reload();});}
  else $('proxyStatus').textContent=result?.message||'Не удалось отключить прокси.';
};

$('bookmarksBtn').onclick=()=>{const b=JSON.parse(localStorage.getItem('nexus-bookmarks')||'[]');if(!b.length){alert('Пока нет сохранённых закладок. Нажми ☆ в адресной строке.');return;}const choice=prompt('Закладки:\n'+b.map((x,i)=>`${i+1}. ${x.title||x.url}`).join('\n')+'\n\nВведи номер:');const item=b[Number(choice)-1];if(item)createTab(item.url,item.title);};
$('minimize').onclick=()=>window.nexus?.minimize();
$('maximize').onclick=()=>window.nexus?.toggleMaximize();
$('close').onclick=()=>window.nexus?.close();
function tick(){
  const d=new Date();let time=d.toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit',second:appearance.showSeconds?'2-digit':undefined,hour12:!appearance.hour24});
  $('clock').textContent=time;
  $('date').textContent=d.toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
}
tick();setInterval(tick,1000);
applyAppearance();

async function initializeNexus() {
  $('version').textContent = await window.nexus?.version().catch(() => '0.2.2') || '0.2.2';

  // Apply the saved proxy before creating the first webview, so the first
  // navigation cannot race ahead of the proxy configuration.
  const savedProxy = localStorage.getItem(proxyKey);
  if (savedProxy && window.nexus?.setProxy) {
    const result = await window.nexus.setProxy(savedProxy);
    if (!result?.ok) {
      $('proxyStatus').textContent = result?.message || 'Не удалось восстановить прокси.';
    } else {
      $('proxyStatus').textContent = 'Сохранённый прокси применён.';
    }
  }

  createTab();
}

initializeNexus().catch(error => {
  console.error('NEXUS initialization failed:', error);
  createTab();
});
