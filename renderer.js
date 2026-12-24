const $ = (id) => document.getElementById(id);

// Small, local Lucide subset: crisp SVGs, offline-ready, no icon font or CDN.
const lucidePaths = {
  'arrow-left':'<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  'arrow-right':'<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  'refresh-cw':'<path d="M20 7v5h-5"/><path d="M4 17v-5h5"/><path d="M5.6 9a7 7 0 0 1 11.6-2L20 12"/><path d="M4 12l2.8 5a7 7 0 0 0 11.6-2"/>',
  'bookmark':'<path d="m6 4 12 0v17l-6-4-6 4z"/>',
  'key-round':'<circle cx="8" cy="15" r="5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L21 8"/>',
  'panel-left':'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/>',
  'sliders-horizontal':'<path d="M4 21v-7"/><path d="M4 10V3"/><path d="M12 21v-9"/><path d="M12 8V3"/><path d="M20 21v-5"/><path d="M20 12V3"/><path d="M2 14h4"/><path d="M10 8h4"/><path d="M18 16h4"/>',
  'house':'<path d="m3 10 9-7 9 7"/><path d="M5 9v12h14V9"/><path d="M9 21v-7h6v7"/>',
  'send':'<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  'message-circle':'<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z"/>',
  'play':'<path d="m6 3 14 9-14 9z"/>',
  'radio':'<circle cx="12" cy="12" r="2"/><path d="M16.2 7.8a6 6 0 0 1 0 8.4"/><path d="M7.8 16.2a6 6 0 0 1 0-8.4"/><path d="M19 5a10 10 0 0 1 0 14"/><path d="M5 19A10 10 0 0 1 5 5"/>',
  'settings':'<path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.6-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.6a8 8 0 0 1 1.5-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.5.9l1.7-.6 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.8Z"/>',
  'lock-keyhole':'<rect x="3" y="10" width="18" height="11" rx="2"/><path d="M7 10V7a5 5 0 0 1 10 0v3"/><circle cx="12" cy="15" r="1"/>',
  'search':'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  'plus':'<path d="M12 5v14"/><path d="M5 12h14"/>',
  'globe':'<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20"/>',
  'clock':'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  'x':'<path d="m18 6-12 12"/><path d="m6 6 12 12"/>'
};
function lucide(name,size=18){
  const paths=lucidePaths[name];
  return paths ? `<svg aria-hidden="true" focusable="false" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>` : '';
}
function applyLucideIcons(){
  const set=(el,name,size=18)=>{if(el)el.innerHTML=lucide(name,size);};
  [['back','arrow-left'],['forward','arrow-right'],['reload','refresh-cw'],['bookmark','bookmark'],['fillPassword','key-round'],['toggleSidebar','panel-left'],['customizeBtn','sliders-horizontal'],['newTab','plus']].forEach(([id,name])=>set($(id),name,17));
  set(document.querySelector('.secure'),'lock-keyhole',15);
  set(document.querySelector('#homeSearch > span'),'search',19);
  const sideIcons={'home':'house','https://web.telegram.org/':'send','https://discord.com/app':'message-circle','https://www.youtube.com/':'play','https://www.twitch.tv/':'radio'};
  document.querySelectorAll('.side-item[data-url]').forEach(el=>set(el.querySelector('span'),sideIcons[el.dataset.url]||'globe',18));
  set($('bookmarksBtn')?.querySelector('span'),'bookmark',17);
  set($('settingsBtn')?.querySelector('span'),'settings',17);
}
let tabs = [];
let closedTabs = [];
let activeId = null;
let nextId = 1;
const tabsEl = $('tabs'), webviewsEl = $('webviews'), homeEl = $('home'), settingsEl = $('settingsPanel');
const appearanceKey = 'nexus-appearance-v2';
const settingsKey='ivy-browser-settings-v1', sessionKey='ivy-session-v1';
function readBrowserSettings(){try{return {...{restoreSession:true,showWelcome:false,lightweight:false,tabSleep:5,tabLimit:4,searchEngine:'google'},...JSON.parse(localStorage.getItem(settingsKey)||'{}')}}catch{return {restoreSession:true,showWelcome:false,lightweight:false,tabSleep:5,tabLimit:4,searchEngine:'google'}}}
let browserSettings=readBrowserSettings();
function saveBrowserSettings(){localStorage.setItem(settingsKey,JSON.stringify(browserSettings));}
function saveSession(){try{localStorage.setItem(sessionKey,JSON.stringify({active:tabs.findIndex(t=>t.id===activeId),tabs:tabs.map(t=>({url:t.url,title:t.title}))}));}catch{}}
const proxyKey = 'nexus-proxy-url';
const defaults = {theme:'sunset',wallpaper:'sunset',clock:'orbit',showClock:true,showDate:true,showSeconds:false,hour24:true,scale:100,opacity:100,animations:true,compact:false,mode:'normal',customWallpaper:'',tabShape:'soft',buttonShape:'soft',tileShape:'soft',outlineStyle:'flow',outlineWidth:1,outlineGlow:35,outlineSpeed:5,worldCity:'Europe/Amsterdam',syncPalette:true,customAccent:'',customAccent2:''};
let appearance = {...defaults, ...readAppearance()};
// One-time migration from the old Sakura start page to the requested Clover sunset.
if (appearance.theme === 'sakura' || appearance.wallpaper === 'aurora') {
  appearance.theme = 'sunset';
  appearance.wallpaper = 'sunset';
  try { localStorage.setItem(appearanceKey, JSON.stringify(appearance)); } catch {}
}

function readAppearance(){try{return JSON.parse(localStorage.getItem(appearanceKey)||'{}')}catch{return {}}}
function saveAppearance(){localStorage.setItem(appearanceKey,JSON.stringify(appearance))}
function applyAppearance(){
  document.documentElement.dataset.theme=appearance.theme;
  document.documentElement.dataset.wallpaper=appearance.wallpaper;
  document.documentElement.dataset.clock=appearance.clock;
  document.documentElement.dataset.mode=appearance.mode;
  document.documentElement.dataset.tabShape=appearance.tabShape||'soft';
  document.documentElement.dataset.buttonShape=appearance.buttonShape||'soft';
  document.documentElement.dataset.tileShape=appearance.tileShape||'soft';
  document.documentElement.dataset.outline=appearance.outlineStyle||'flow';
  document.documentElement.style.setProperty('--ivy-outline-width',(appearance.outlineWidth||1)+'px');
  document.documentElement.style.setProperty('--ivy-outline-glow',(appearance.outlineGlow??35)/100);
  document.documentElement.style.setProperty('--ivy-outline-speed',(appearance.outlineSpeed||5)+'s');
  document.documentElement.style.setProperty('--accent',appearance.customAccent||'');
  document.documentElement.style.setProperty('--accent2',appearance.customAccent2||'');
  $('customAccent').value=appearance.customAccent||'#d978a5';$('customAccent2').value=appearance.customAccent2||'#f7c4da';$('syncPalette').checked=appearance.syncPalette!==false;
  for(const [id,key] of [['tabShape','tabShape'],['buttonShape','buttonShape'],['tileShape','tileShape'],['outlineStyle','outlineStyle'],['outlineWidth','outlineWidth'],['outlineGlow','outlineGlow'],['outlineSpeed','outlineSpeed']]){const el=$(id);if(el)el.value=String(appearance[key]??defaults[key]);}
  $('outlineWidthValue').textContent=(appearance.outlineWidth||1)+' px';
  $('outlineGlowValue').textContent=(appearance.outlineGlow??35)+'%';
  $('outlineSpeedValue').textContent=(appearance.outlineSpeed||5)+' с';
  document.documentElement.style.setProperty('--ui-scale',appearance.scale/100);
  document.documentElement.style.setProperty('--home-opacity',appearance.opacity/100);
  document.documentElement.style.setProperty('--custom-wallpaper', appearance.customWallpaper ? `url(${JSON.stringify(appearance.customWallpaper)})` : 'none');
  document.body.classList.toggle('no-animations',!appearance.animations);
  document.body.classList.toggle('compact-cards',appearance.compact);
  $('clock').classList.toggle('hidden',!appearance.showClock);
  $('date').classList.toggle('hidden',!appearance.showDate);
  document.querySelectorAll('.theme-choice').forEach(x=>x.classList.toggle('selected',x.dataset.theme===appearance.theme));
  document.querySelectorAll('.wallpaper-choice').forEach(x=>x.classList.toggle('selected',x.dataset.wallpaper===appearance.wallpaper));
  document.querySelectorAll('.clock-choice').forEach(x=>x.classList.toggle('selected',x.dataset.clock===appearance.clock));
  if($('worldCity'))$('worldCity').value=appearance.worldCity||'Europe/Amsterdam';
  $('worldTime')?.classList.toggle('hidden',appearance.clock!=='world');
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

[['tabShape','tabShape'],['buttonShape','buttonShape'],['tileShape','tileShape'],['outlineStyle','outlineStyle']].forEach(([id,key])=>$(id)?.addEventListener('change',e=>updateAppearance(key,e.target.value)));
[['outlineWidth','outlineWidth',' px'],['outlineGlow','outlineGlow','%'],['outlineSpeed','outlineSpeed',' с']].forEach(([id,key,unit])=>$(id)?.addEventListener('input',e=>{appearance[key]=Number(e.target.value);document.documentElement.style.setProperty(key==='outlineWidth'?'--ivy-outline-width':key==='outlineGlow'?'--ivy-outline-glow':'--ivy-outline-speed',key==='outlineWidth'?appearance[key]+'px':key==='outlineGlow'?appearance[key]/100:appearance[key]+'s');$(id+'Value').textContent=appearance[key]+unit;saveAppearance();}));

$('worldCity')?.addEventListener('change',e=>{updateAppearance('worldCity',e.target.value);});

$('customAccent')?.addEventListener('input',e=>updateAppearance('customAccent',e.target.value));
$('customAccent2')?.addEventListener('input',e=>updateAppearance('customAccent2',e.target.value));
$('syncPalette')?.addEventListener('change',e=>updateAppearance('syncPalette',e.target.checked));
$('resetPalette')?.addEventListener('click',()=>{updateAppearance('customAccent','');updateAppearance('customAccent2','');});

function normalizeAddress(value) {
  const text = value.trim();
  if (!text) return 'https://www.google.com';
  if (/^(https?:\/\/|file:)/i.test(text)) return text;
  if (/^localhost(:\d+)?/i.test(text) || /^\d{1,3}(\.\d{1,3}){3}(:\d+)?/.test(text)) return `http://${text}`;
  if (/^[\w-]+(\.[\w-]+)+(\/.*)?$/.test(text)) return `https://${text}`;
  const engines={google:'https://www.google.com/search?q=',yandex:'https://yandex.com/search/?text=',duckduckgo:'https://duckduckgo.com/?q='};
  return (engines[browserSettings.searchEngine]||engines.google)+encodeURIComponent(text);
}
function currentTab(){ return tabs.find(t=>t.id===activeId); }
function createTab(url='home', title='Новая вкладка', background=false) {
  const id=nextId++;
  const tab={id,url,title,view:null,lastActive:Date.now(),scrollY:0,parked:false,keepAlive:false}; tabs.push(tab);
  if(url!=='home') attachWebview(tab);
  renderTabs(); if(!background)activateTab(id); else saveSession(); return tab;
}
function attachWebview(tab){
  tab.parked=false;
  const view=document.createElement('webview');
  view.setAttribute('src',tab.url); view.setAttribute('allowpopups','');
  view.setAttribute('partition','persist:nexus-default');
  view.setAttribute('webpreferences','contextIsolation=yes, nodeIntegration=no');
  view.addEventListener('page-title-updated',e=>{tab.title=e.title||tab.title;renderTabs();});
  view.addEventListener('did-navigate',e=>{tab.url=e.url;if(activeId===tab.id)$('address').value=e.url;recordVisit(tab);saveSession();});
  view.addEventListener('did-navigate-in-page',e=>{tab.url=e.url;if(activeId===tab.id)$('address').value=e.url;});
  view.addEventListener('dom-ready',()=>{if(activeId===tab.id)$('address').value=tab.url;});
  view.addEventListener('did-finish-load',()=>{if(tab.scrollY>0){const y=tab.scrollY;view.executeJavaScript('window.scrollTo(0,'+Math.max(0,Math.floor(y))+')').catch(()=>{});tab.scrollY=0;}});
  view.addEventListener('new-window',e=>createTab(e.url));
  webviewsEl.appendChild(view); tab.view=view;
}
function activateTab(id){
  $('libraryPanel')?.classList.add('hidden');
  const previous=currentTab();if(previous&&previous.id!==id)previous.lastActive=Date.now();
  activeId=id; const tab=currentTab(); if(!tab)return; tab.lastActive=Date.now();if(tab.url!=='home'&&!tab.view)attachWebview(tab);saveSession();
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
    const dot=document.createElement('span');dot.className='tab-icon';dot.innerHTML=t.url==='home'?'🌿':lucide('globe',15);dot.style.color=t.id===activeId?'#ff8a35':'#85899e';
    const label=document.createElement('span');label.className='tab-title';label.textContent=t.url==='home'?'Новая вкладка':(t.title||new URL(t.url).hostname);
    const close=document.createElement('span');close.className='tab-close';close.textContent='×';close.onclick=(e)=>{e.stopPropagation();closeTab(t.id);};
    b.draggable=true;b.oncontextmenu=e=>{e.preventDefault();showTabMenu(t,e.clientX,e.clientY);};b.ondblclick=()=>closeTab(t.id);b.ondragstart=e=>{e.dataTransfer.setData('text/plain',String(t.id));b.classList.add('dragging');};b.ondragend=()=>b.classList.remove('dragging');b.ondragover=e=>e.preventDefault();b.ondrop=e=>{e.preventDefault();const from=Number(e.dataTransfer.getData('text/plain'));const a=tabs.findIndex(x=>x.id===from),z=tabs.findIndex(x=>x.id===t.id);if(a>=0&&z>=0){const [moved]=tabs.splice(a,1);tabs.splice(z,0,moved);renderTabs();}};b.append(dot,label,close);b.onclick=()=>activateTab(t.id);tabsEl.appendChild(b);
  });
}

const SAFE_TO_PARK_SCRIPT=`(()=>{
 if(document.readyState!=='complete'||window.opener||document.pictureInPictureElement||document.querySelector('iframe,frame,object,embed,[contenteditable]:not([contenteditable=false]),[role=textbox],input[type=file],canvas'))return -1;
 for(const m of document.querySelectorAll('audio,video'))if(!m.paused||m.srcObject)return -1;
 for(const i of document.querySelectorAll('input,textarea,option')){
  if(i.tagName==='OPTION'){if(i.selected!==i.defaultSelected)return -1}
  else if(i.type!=='hidden'&&(i.value!==i.defaultValue||i.checked!==i.defaultChecked||(i.type==='password'&&i.value)))return -1;
 }
 return Math.max(0,Math.round(scrollY));
})()`;
async function sweepBackgroundTabs(){
 const sleep=Number(browserSettings.tabSleep),limit=Number(browserSettings.tabLimit);
 if(!sleep||downloadEntries?.some(d=>d.state==='progressing'||d.state==='paused'))return;
 let loaded=tabs.filter(t=>t.view&&t.url!=='home').length;
 const candidates=tabs.filter(t=>t.id!==activeId&&t.view&&!t.keepAlive).sort((a,b)=>(a.lastActive||0)-(b.lastActive||0));
 for(const tab of candidates){
  const age=(Date.now()-(tab.lastActive||Date.now()))/60000;
  if(age<sleep&&!(limit>0&&loaded>limit))continue;
  const view=tab.view;if(!view||view.canGoBack()||view.canGoForward())continue;
  try{
   const result=await Promise.race([view.executeJavaScript(SAFE_TO_PARK_SCRIPT),new Promise(resolve=>setTimeout(()=>resolve(-1),850))]);
   if(!Number.isFinite(result)||result<0||tab.id===activeId||tab.keepAlive||tab.view!==view)continue;
   tab.scrollY=result;tab.view=null;tab.parked=true;view.remove();loaded=Math.max(0,loaded-1);
   renderTabs();
  }catch{}
 }
}
setInterval(()=>{sweepBackgroundTabs();},15000);
window.addEventListener('beforeunload',saveSession);
function showTabMenu(tab,x,y){
 let menu=$('tabContextMenu');if(!menu){menu=document.createElement('div');menu.id='tabContextMenu';menu.className='ivy-context-menu';document.body.append(menu);}
 menu.replaceChildren();
 const add=(label,fn,disabled=false)=>{const b=document.createElement('button');b.textContent=label;b.disabled=disabled;b.onclick=()=>{menu.classList.add('hidden');fn();};menu.append(b);};
 add('Открыть дубликат',()=>createTab(tab.url,tab.title),tab.url==='home');
 add(tab.keepAlive?'Снять защиту от выгрузки':'Не выгружать вкладку',()=>{tab.keepAlive=!tab.keepAlive;});
 add(tab.view?.isAudioMuted?.()?'Включить звук':'Выключить звук',()=>{if(tab.view)tab.view.setAudioMuted(!tab.view.isAudioMuted());},!tab.view);
 add('Закрыть остальные вкладки',()=>tabs.filter(t=>t.id!==tab.id).map(t=>t.id).forEach(closeTab),tabs.length<2);
 add('Закрыть вкладки справа',()=>{const index=tabs.indexOf(tab);tabs.slice(index+1).map(t=>t.id).forEach(closeTab);},tabs.indexOf(tab)===tabs.length-1);
 add('Закрыть вкладку',()=>closeTab(tab.id));
 menu.style.left=Math.max(8,Math.min(x,innerWidth-205))+'px';menu.style.top=Math.max(8,Math.min(y,innerHeight-245))+'px';menu.classList.remove('hidden');
}
document.addEventListener('click',e=>{if(!e.target.closest('#tabContextMenu'))$('tabContextMenu')?.classList.add('hidden');});

function closeTab(id){
  const idx=tabs.findIndex(t=>t.id===id);if(idx<0)return;
  const [removed]=tabs.splice(idx,1);closedTabs.push({url:removed.url,title:removed.title});if(closedTabs.length>20)closedTabs.shift();if(removed.view)removed.view.remove();
  if(!tabs.length){createTab();return;}
  if(activeId===id)activateTab(tabs[Math.max(0,idx-1)].id);else renderTabs();saveSession();
}
function navigate(value){const tab=currentTab();if(!tab)return;const url=normalizeAddress(value);tab.url=url;tab.title='Загрузка…';tab.parked=false;saveSession();if(!tab.view)attachWebview(tab);else tab.view.src=url;activateTab(tab.id);}
$('newTab').onclick=()=>createTab();
$('addressForm').onsubmit=e=>{e.preventDefault();navigate($('address').value);};
$('homeSearch').onsubmit=e=>{e.preventDefault();navigate($('homeQuery').value);};
document.querySelectorAll('[data-url]').forEach(el=>el.addEventListener('click',()=>{const u=el.dataset.url;if(u==='home'){createTab();}else createTab(u,el.innerText.trim());}));
$('back').onclick=()=>{const v=currentTab()?.view;if(v?.canGoBack())v.goBack();};
$('forward').onclick=()=>{const v=currentTab()?.view;if(v?.canGoForward())v.goForward();};
$('reload').onclick=()=>{const v=currentTab()?.view;if(v)v.reload();else activateTab(activeId);};
$('bookmark').onclick=()=>{const t=currentTab();if(t&&t.url!=='home'){const list=JSON.parse(localStorage.getItem('nexus-bookmarks')||'[]');if(!list.some(x=>x.url===t.url)){list.push({url:t.url,title:t.title});localStorage.setItem('nexus-bookmarks',JSON.stringify(list));$('bookmark').textContent='★';setTimeout(()=>$('bookmark').textContent='☆',900);}}};
// The legacy left sidebar is intentionally removed in the Clover layout.
$('settingsBtn').onclick=()=>showRailPanel('settings');
$('bookmarksBtn').onclick=()=>showRailPanel('bookmarks');
$('customizeBtn').onclick=()=>{$('customizePanel').classList.toggle('hidden');settingsEl.classList.add('hidden');};
$('closeCustomize').onclick=()=> $('customizePanel').classList.add('hidden');
document.querySelectorAll('.custom-tab').forEach(btn=>btn.addEventListener('click',()=>{
  document.querySelectorAll('.custom-tab').forEach(x=>x.classList.toggle('active',x===btn));
  document.querySelectorAll('.custom-section').forEach(x=>x.classList.toggle('hidden',x.dataset.section!==btn.dataset.tab));
}));
const scenicThemes={sakura:'sakura',ocean:'ocean',sunset:'sunset',forest:'forest',liquid:'liquid',anime:'anime',midnight:'midnight'};
document.querySelectorAll('.theme-choice').forEach(x=>x.onclick=()=>{
  appearance.theme=x.dataset.theme;
  appearance.wallpaper=scenicThemes[x.dataset.theme]||'aurora';
  appearance.customWallpaper='';
  saveAppearance();applyAppearance();tick();
});
document.querySelectorAll('.wallpaper-choice').forEach(x=>x.onclick=()=>{updateAppearance('wallpaper',x.dataset.wallpaper);updateAppearance('customWallpaper','');if(appearance.syncPalette){const map={sakura:'sakura',ocean:'ocean',sunset:'sunset',forest:'forest',liquid:'liquid',anime:'anime',midnight:'midnight'};if(map[x.dataset.wallpaper])updateAppearance('theme',map[x.dataset.wallpaper]);}});
document.querySelectorAll('.clock-choice').forEach(x=>x.onclick=()=>updateAppearance('clock',x.dataset.clock));
document.querySelectorAll('.mode-choice').forEach(x=>x.onclick=()=>updateAppearance('mode',x.dataset.mode));
$('applyWallpaper').onclick=()=>{const url=$('customWallpaper').value.trim();if(/^https:\/\/.+/i.test(url)){updateAppearance('customWallpaper',url);updateAppearance('wallpaper','custom')}else alert('Укажи полный HTTPS-адрес изображения.')};
$('wallpaperFile')?.addEventListener('change',event=>{
  const file=event.target.files?.[0];if(!file)return;
  if(!file.type.startsWith('image/')){alert('Выбери файл изображения.');return;}
  const reader=new FileReader();
  reader.onload=()=>{
    const image=new Image();
    image.onload=()=>{
      const scale=Math.min(1,1920/image.width,1080/image.height);
      const canvas=document.createElement('canvas');
      canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale));
      canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
      const data=canvas.toDataURL('image/webp',.82);
      try{updateAppearance('customWallpaper',data);updateAppearance('wallpaper','custom');$('customWallpaper').value='Локальные обои загружены';}
      catch(error){alert('Не удалось сохранить обои. Попробуй изображение меньшего размера.');}
    };
    image.onerror=()=>alert('Не удалось открыть это изображение.');
    image.src=reader.result;
  };
  reader.onerror=()=>alert('Не удалось прочитать файл изображения.');
  reader.readAsDataURL(file);
});
[['showClock','showClock'],['showDate','showDate'],['showSeconds','showSeconds'],['hour24','hour24'],['animations','animations'],['compactCards','compact']].forEach(([id,key])=>$(id).onchange=e=>updateAppearance(key,e.target.checked));
$('uiScale').oninput=e=>{appearance.scale=Number(e.target.value);$('scaleValue').textContent=appearance.scale+'%';document.documentElement.style.setProperty('--ui-scale',appearance.scale/100);saveAppearance()};
$('bgOpacity').oninput=e=>{appearance.opacity=Number(e.target.value);$('opacityValue').textContent=appearance.opacity+'%';document.documentElement.style.setProperty('--home-opacity',appearance.opacity/100);saveAppearance()};
$('resetAppearance').onclick=()=>{appearance={...defaults};saveAppearance();applyAppearance()};
$('applyProxy').onclick=async()=>{
  const value=$('proxyAddress').value.trim();
  if(!/^(https?|socks5):\/\//i.test(value)){ $('proxyStatus').textContent='Нужен адрес http://, https:// или socks5://'; return; }
  $('applyProxy').disabled=true;
  $('proxyStatus').textContent='Применяем прокси и проверяем доступ к example.com…';
  try {
    const applied=await window.nexus?.setProxy(value);
    if(!applied?.ok) throw new Error(applied?.message||'Не удалось применить прокси.');
    const check=await window.nexus?.testProxy();
    if(!check?.ok) {
      await window.nexus?.setProxy('');
      localStorage.removeItem(proxyKey);
      throw new Error(check?.message||'Прокси не прошёл проверку соединения.');
    }
    localStorage.setItem(proxyKey,value);
    $('proxyStatus').textContent=check.message+' Настройка сохранена.';
    tabs.forEach(t=>{if(t.view)t.view.reload();});
  } catch(error) {
    $('proxyStatus').textContent=error?.message||'Прокси не прошёл проверку.';
  } finally { $('applyProxy').disabled=false; }
};
async function refreshPasswordVault(){
  const list=$('passwordList'); if(!list)return; list.replaceChildren();
  const entries=await window.nexus?.passwordList().catch(()=>[] )||[];
  if(!entries.length){list.textContent='Сохранённых паролей пока нет.';return;}
  entries.forEach(entry=>{
    const card=document.createElement('div');card.className='vault-entry';
    const title=document.createElement('b');title.textContent=entry.name||entry.url;
    const url=document.createElement('small');url.textContent=entry.url;
    const user=document.createElement('span');user.textContent=entry.username||'Без имени пользователя';
    const copy=document.createElement('button');copy.textContent='Копировать пароль';copy.onclick=async()=>{const result=await window.nexus?.copyPassword(entry.index);copy.textContent=result?.ok?'Скопировано':'Ошибка';setTimeout(()=>copy.textContent='Копировать пароль',1300);};
    card.append(title,url,user,copy);list.append(card);
  });
}
$('importAllChrome').onclick=async()=>{
  const status=$('profileImportStatus');
  status.textContent='Ищем профили Chrome и переносим закладки с историей…';
  const result=await window.nexus?.importChromeProfile();
  if(!result?.ok){status.textContent=result?.message||'Не удалось перенести профиль Chrome.';return;}
  const existing=JSON.parse(localStorage.getItem('nexus-bookmarks')||'[]');
  const map=new Map(existing.map(x=>[x.url,x]));
  (result.bookmarks||[]).forEach(item=>map.set(item.url,item));
  localStorage.setItem('nexus-bookmarks',JSON.stringify([...map.values()]));
  status.textContent=`Профилей обработано: ${result.profiles}. Закладок добавлено: ${result.bookmarkCount}. Записей истории: ${result.historyCount}.${result.historyErrors?' Не удалось прочитать историю некоторых профилей: '+result.historyErrors+'.':''}`;
  refreshImportedHistory();
  $('importStatus').textContent='Теперь можно перенести пароли из CSV Chrome.';
};
$('importBookmarks').onclick=async()=>{
  $('importStatus').textContent='Выбери файл Bookmarks из папки профиля Chrome…';
  const result=await window.nexus?.importChromeBookmarks();
  if(result?.cancelled)return;
  if(!result?.ok){$('importStatus').textContent=result?.message||'Не удалось импортировать закладки.';return;}
  const existing=JSON.parse(localStorage.getItem('nexus-bookmarks')||'[]');
  const map=new Map(existing.map(x=>[x.url,x]));
  result.entries.forEach(x=>map.set(x.url,x));
  localStorage.setItem('nexus-bookmarks',JSON.stringify([...map.values()]));
  $('importStatus').textContent=`Импортировано закладок: ${result.count}. Всего: ${map.size}.`;
};
$('importPasswords').onclick=async()=>{
  $('importStatus').textContent='Выбери CSV, экспортированный из Chrome…';
  const result=await window.nexus?.importChromePasswords();
  if(result?.cancelled)return;
  if(!result?.ok){$('importStatus').textContent=result?.message||'Не удалось импортировать пароли.';return;}
  $('importStatus').textContent=`Импортировано записей: ${result.imported}. В защищённом хранилище: ${result.total}.`;
  refreshPasswordVault();
};
window.nexus?.passwordCount().then(n=>{$('importStatus').textContent=`Паролей в защищённом хранилище: ${n}.`;}).catch(()=>{});
refreshPasswordVault();

$('fillPassword').onclick=async()=>{
  const tab=currentTab(); if(!tab?.view || tab.url==='home'){alert('Сначала открой сайт, для которого нужно заполнить пароль.');return;}
  const matches=await window.nexus?.matchingPasswords(tab.url)||[];
  if(!matches.length){alert('Для этого сайта нет сохранённых паролей.');return;}
  const selected=matches.length===1?matches[0]:matches[Number(prompt('Выбери учётную запись:\n'+matches.map((x,i)=>`${i+1}. ${x.username||x.name||x.url}`).join('\n')+'\n\nВведи номер:'))-1];
  if(!selected)return;
  const credential=await window.nexus?.getCredential(selected.index,tab.url);
  if(!credential?.ok){alert('Не удалось получить пароль для этого сайта.');return;}
  const payload=JSON.stringify(credential);
  try{
    await tab.view.executeJavaScript(`(()=>{const data=${payload};const visible=e=>!!(e.offsetWidth||e.offsetHeight||e.getClientRects().length);const fields=[...document.querySelectorAll('input')].filter(visible);const pass=fields.find(e=>e.type==='password');if(!pass)return 'password-field-not-found';const user=fields.find(e=>e!==pass&&(/user|email|login/i.test((e.name||'')+' '+(e.id||'')+' '+(e.autocomplete||''))||e.type==='email'))||fields.find(e=>e!==pass&&/text/i.test(e.type));const set=(el,value)=>{if(!el)return;const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;setter.call(el,value);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));};set(user,data.username);set(pass,data.password);return 'filled';})()`);
  }catch(error){alert('Не удалось заполнить форму: '+error.message);return;}
};
async function refreshImportedHistory(){
  const list=$('historyList');if(!list)return;list.replaceChildren();
  const items=await window.nexus?.importedHistory().catch(()=>[])||[];
  $('historyStatus').textContent=items.length?`Импортированных записей в списке: ${items.length}.`:'История Chrome ещё не импортирована.';
  items.slice(0,100).forEach(item=>{const b=document.createElement('button');b.className='vault-entry history-entry';const title=document.createElement('b');title.textContent=item.title||item.url;const url=document.createElement('small');url.textContent=item.url;b.append(title,url);b.onclick=()=>createTab(item.url,item.title);list.append(b);});
}
$('importHistory').onclick=async()=>{
  $('historyStatus').textContent='Выбери копию файла History из папки профиля Chrome…';
  const result=await window.nexus?.importChromeHistory();
  if(result?.cancelled)return;
  if(!result?.ok){$('historyStatus').textContent=result?.message||'Импорт истории не удался.';return;}
  $('historyStatus').textContent=`Импортировано: ${result.imported}. Всего записей: ${result.total}.`;
  refreshImportedHistory();
};
refreshImportedHistory();

$('disableProxy').onclick=async()=>{
  $('proxyStatus').textContent='Отключаем прокси…';
  const result=await window.nexus?.setProxy('');
  if(result?.ok){localStorage.removeItem(proxyKey);$('proxyAddress').value='';$('proxyStatus').textContent=result.message;tabs.forEach(t=>{if(t.view)t.view.reload();});}
  else $('proxyStatus').textContent=result?.message||'Не удалось отключить прокси.';
};

$('bookmarksBtn').onclick=()=>showRailPanel('bookmarks');
$('minimize').onclick=()=>window.nexus?.minimize();
$('maximize').onclick=()=>window.nexus?.toggleMaximize();
$('close').onclick=()=>window.nexus?.close();
function tick(){
  const d=new Date();let time=d.toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit',second:appearance.showSeconds?'2-digit':undefined,hour12:!appearance.hour24});
  $('clock').textContent=time;
  $('date').textContent=d.toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  const zone=appearance.worldCity||'Europe/Amsterdam';
  if($('worldTime'))$('worldTime').textContent=appearance.clock==='world'?new Intl.DateTimeFormat('ru-RU',{timeZone:zone,hour:'2-digit',minute:'2-digit',hour12:!appearance.hour24}).format(d)+' · '+zone.split('/').pop().replace('_',' '):'';
}
tick();setInterval(tick,1000);
$('clockGlyph')?.addEventListener('pointermove',e=>{const r=e.currentTarget.getBoundingClientRect();const x=(e.clientX-r.left-r.width/2)/r.width;const y=(e.clientY-r.top-r.height/2)/r.height;e.currentTarget.style.setProperty('--tilt-x',`${-y*18}deg`);e.currentTarget.style.setProperty('--tilt-y',`${x*18}deg`);});
$('clockGlyph')?.addEventListener('pointerleave',e=>{e.currentTarget.style.setProperty('--tilt-x','0deg');e.currentTarget.style.setProperty('--tilt-y','0deg');});
applyAppearance();

const updateStatus=$('updateStatus');
const checkUpdates=$('checkUpdates'),downloadUpdate=$('downloadUpdate'),installUpdate=$('installUpdate');
function showUpdateState(data){
 if(!data||!updateStatus)return;
 if(data.state==='checking')updateStatus.textContent='Проверяем наличие новой версии…';
 if(data.state==='available'){updateStatus.textContent='Доступна новая версия IVY '+data.version+'.';downloadUpdate.classList.remove('hidden');}
 if(data.state==='latest')updateStatus.textContent='Установлена последняя версия IVY '+data.version+'.';
 if(data.state==='downloading')updateStatus.textContent='Загрузка обновления: '+data.percent+'%';
 if(data.state==='downloaded'){updateStatus.textContent='IVY '+data.version+' загружен и готов к установке.';downloadUpdate.classList.add('hidden');installUpdate.classList.remove('hidden');}
 if(data.state==='error')updateStatus.textContent='Ошибка обновления: '+data.message;
}
window.nexus?.onUpdateStatus(showUpdateState);
checkUpdates?.addEventListener('click',async()=>{updateStatus.textContent='Проверяем обновления…';checkUpdates.disabled=true;const result=await window.nexus?.checkUpdates();checkUpdates.disabled=false;if(!result?.ok)updateStatus.textContent=result?.message||'Не удалось проверить обновления.';});
downloadUpdate?.addEventListener('click',async()=>{downloadUpdate.disabled=true;const result=await window.nexus?.downloadUpdate();downloadUpdate.disabled=false;if(!result?.ok)updateStatus.textContent=result?.message||'Не удалось скачать обновление.';});
installUpdate?.addEventListener('click',()=>window.nexus?.installUpdate());
async function initializeHarakiri() {
  $('version').textContent = await window.nexus?.version().catch(() => '0.5.0') || '0.5.0';
  const profilePath = await window.nexus?.profilePath().catch(() => 'Путь недоступен');
  $('profilePath').textContent = profilePath || 'Путь недоступен';
  $('openProfile')?.addEventListener('click', async () => {
    const result = await window.nexus?.openProfile();
    if (!result?.ok) alert(result?.message || 'Не удалось открыть папку профиля.');
  });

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

  const saved=(()=>{try{return JSON.parse(localStorage.getItem(sessionKey)||'null')}catch{return null}})();
  if(browserSettings.restoreSession&&saved?.tabs?.length){
    const valid=saved.tabs.filter(x=>x&&((x.url==='home')||/^https?:\/\//i.test(x.url))).slice(0,30);
    if(valid.length){valid.forEach((item,i)=>createTab(item.url,item.title||'Новая вкладка',true));const index=Math.max(0,Math.min(valid.length-1,Number(saved.active)||0));activateTab(tabs[index].id);return;}
  }
  createTab();
  if(browserSettings.showWelcome)showIvyWelcome();
}

applyLucideIcons();



function showIvyWelcome(){
 const overlay=$('ivyWelcome');if(!overlay)return;overlay.classList.remove('hidden');
 const close=()=>{overlay.classList.add('hidden');overlay.removeEventListener('click',close);document.removeEventListener('keydown',keyClose);};
 const keyClose=e=>{if(e.key==='Escape'||e.key==='Enter'||e.key===' '){e.preventDefault();close();}};
 overlay.addEventListener('click',close);document.addEventListener('keydown',keyClose);
 $('skipWelcome')?.addEventListener('click',e=>{e.stopPropagation();close();},{once:true});
}

function syncSettingsControls(){
 const pairs=[['restoreSession','restoreSession'],['showWelcome','showWelcome'],['lightweightMode','lightweight']];
 for(const [id,key] of pairs){const el=$(id);if(el)el.checked=!!browserSettings[key];}
 for(const [id,key] of [['tabSleep','tabSleep'],['tabLimit','tabLimit'],['searchEngine','searchEngine']]){const el=$(id);if(el)el.value=String(browserSettings[key]);}
 document.body.classList.toggle('lightweight-mode',!!browserSettings.lightweight);
}
function bindSettingsControls(){
 for(const [id,key] of [['restoreSession','restoreSession'],['showWelcome','showWelcome'],['lightweightMode','lightweight']]){
  $(id)?.addEventListener('change',e=>{browserSettings[key]=e.target.checked;saveBrowserSettings();syncSettingsControls();});
 }
 for(const [id,key] of [['tabSleep','tabSleep'],['tabLimit','tabLimit'],['searchEngine','searchEngine']]){
  $(id)?.addEventListener('change',e=>{browserSettings[key]=id==='searchEngine'?e.target.value:Number(e.target.value);saveBrowserSettings();});
 }
 $('keepCurrentTab')?.addEventListener('click',()=>{const t=currentTab();if(!t)return;t.keepAlive=!t.keepAlive;$('keepTabStatus').textContent=t.keepAlive?'Эта вкладка защищена от автоматической выгрузки до закрытия.':'Защита вкладки снята.';$('keepCurrentTab').textContent=t.keepAlive?'Снять защиту с вкладки':'Не выгружать текущую вкладку';});
 $('clearIvyHistory')?.addEventListener('click',()=>{if(confirm('Очистить локальную историю посещений?')){localStorage.removeItem(historyKey);renderLibrary();$('dataStatus').textContent='История очищена.';}});
 $('clearSiteData')?.addEventListener('click',async()=>{if(!confirm('Удалить cookies, кэш и локальные данные сайтов? Это завершит сеансы входа на сайтах.'))return;$('dataStatus').textContent='Очищаем данные сайтов…';try{const result=await window.nexus?.clearSiteData();$('dataStatus').textContent=result?.ok?'Данные сайтов очищены. Возможно, потребуется войти на сайты заново.':'Не удалось очистить данные сайтов.';}catch{$('dataStatus').textContent='Ошибка очистки данных сайтов.';}});
 $('exportIvyData')?.addEventListener('click',()=>{const keys=[appearanceKey,settingsKey,sessionKey,bookmarksKey,'nexus-shortcuts',historyKey,'ivy-widget-note'];const data={format:'IVY-local-export-v1',createdAt:new Date().toISOString(),data:Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)]))};const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='ivy-settings-backup.json';a.click();URL.revokeObjectURL(url);$('dataStatus').textContent='Резервная копия настроек создана.';});
}
syncSettingsControls();bindSettingsControls();

initializeHarakiri().catch(error => {
  console.error('IVY initialization failed:', error);
  createTab();
});


// Clover-style shortcuts and a live native downloads panel.
const downloadsPanel = $('downloadsPanel');
let downloadEntries = [];
let downloadFilter = 'all';
function renderDownloads() {
  const list = $('downloadList');
  if (!list) return;
  list.replaceChildren();
  const query = ($('downloadSearch')?.value || '').trim().toLowerCase();
  const visible = downloadEntries.filter(entry => {
    const active = entry.state === 'progressing' || entry.state === 'paused';
    const matchesFilter = downloadFilter === 'all' || (downloadFilter === 'active' ? active : !active);
    return matchesFilter && (!query || (String(entry.filename || '')+' '+String(entry.url||'')).toLowerCase().includes(query));
  });
  if (!visible.length) {
    const empty = document.createElement('div'); empty.className = 'downloads-empty';
    const icon = document.createElement('span'); icon.textContent = '⇩';
    const title = document.createElement('b'); title.textContent = query ? 'Ничего не найдено' : 'Список пуст';
    const note = document.createElement('small'); note.textContent = query ? 'Измени поисковый запрос.' : 'Новые загрузки появятся здесь.';
    empty.append(icon,title,note); list.append(empty); return;
  }
  visible.slice().reverse().forEach(entry => {
    const card = document.createElement('div'); card.className = 'download-item';
    const title = document.createElement('strong'); title.textContent = entry.filename || 'Загрузка';
    const state = document.createElement('small');
    const percent = entry.total > 0 ? Math.min(100, Math.round(entry.received / entry.total * 100)) : 0;
    state.textContent = entry.state === 'completed' ? 'Завершено' : entry.state === 'progressing' ? (entry.total ? percent + '% · ' : '') + formatBytes(entry.received) + (entry.total ? ' из ' + formatBytes(entry.total) : '') : entry.state === 'paused' ? 'Приостановлено · '+formatBytes(entry.received) : entry.state === 'cancelled' ? 'Отменено' : 'Прервано';
    card.append(title,state);if(entry.url){const source=document.createElement('small');try{source.textContent=new URL(entry.url).hostname;}catch{source.textContent=entry.url;}source.className='download-source';card.append(source);}
    if (entry.state === 'progressing' || entry.state === 'paused') {
      const track = document.createElement('div'); track.className = 'download-progress';
      const fill = document.createElement('i'); fill.style.width = percent + '%'; track.append(fill); card.append(track);
    }
    const actions = document.createElement('div'); actions.className = 'download-actions';
    if (entry.state === 'completed') {
      const open = document.createElement('button'); open.textContent = 'Открыть'; open.onclick = () => window.nexus?.openDownload(entry.id);
      const show = document.createElement('button'); show.textContent = 'В папке'; show.onclick = () => window.nexus?.showDownload(entry.id);
      actions.append(open,show);
    } else if (entry.state === 'progressing') {
      const pause=document.createElement('button');pause.textContent='Пауза';pause.onclick=()=>window.nexus?.pauseDownload(entry.id);
      const cancel = document.createElement('button'); cancel.textContent = 'Отменить'; cancel.onclick = () => window.nexus?.cancelDownload(entry.id);
      actions.append(pause,cancel);
    } else if(entry.state==='paused'){
      const resume=document.createElement('button');resume.textContent='Продолжить';resume.onclick=()=>window.nexus?.resumeDownload(entry.id);
      const cancel=document.createElement('button');cancel.textContent='Отменить';cancel.onclick=()=>window.nexus?.cancelDownload(entry.id);actions.append(resume,cancel);
    }
    const remove=document.createElement('button');remove.textContent='Убрать из списка';remove.onclick=()=>window.nexus?.removeDownload(entry.id);actions.append(remove);
    if (actions.childElementCount) card.append(actions);
    list.append(card);
  });
}
function formatBytes(bytes) {
  const n = Number(bytes || 0);
  if (n < 1024) return n + ' Б';
  if (n < 1024*1024) return (n/1024).toFixed(1) + ' КБ';
  if (n < 1024*1024*1024) return (n/1024/1024).toFixed(1) + ' МБ';
  return (n/1024/1024/1024).toFixed(2) + ' ГБ';
}
$('toggleDownloads')?.addEventListener('click', () => downloadsPanel?.classList.toggle('hidden'));
$('closeDownloads')?.addEventListener('click', () => downloadsPanel?.classList.add('hidden'));
$('downloadSearch')?.addEventListener('input', renderDownloads);
document.querySelectorAll('[data-download-filter]').forEach(button => button.addEventListener('click', () => {
  downloadFilter = button.dataset.downloadFilter;
  document.querySelectorAll('[data-download-filter]').forEach(x => x.classList.toggle('active', x === button));
  renderDownloads();
}));
window.nexus?.downloads().then(items => { downloadEntries = items || []; renderDownloads(); }).catch(() => {});
window.nexus?.onDownloadsChanged(items => { downloadEntries = items || []; renderDownloads(); });

function renderCustomShortcuts() {
  const grid = document.querySelector('.quick-grid');
  if (!grid) return;
  grid.querySelectorAll('.user-shortcut').forEach(node => node.remove());
  let items = [];
  try { items = JSON.parse(localStorage.getItem('nexus-shortcuts') || '[]'); } catch {}
  items.forEach(item => {
    const button = document.createElement('button'); button.className = 'quick-card user-shortcut';
    const icon = document.createElement('span'); icon.className = 'quick-icon dark'; icon.textContent = item.icon || '↗';
    const label = document.createElement('b'); label.textContent = item.title;
    button.append(icon,label); button.addEventListener('click', () => createTab(item.url,item.title));
    grid.insertBefore(button,$('addShortcut'));
  });
}
$('addShortcut')?.addEventListener('click', () => {
  const title = prompt('Название сайта:'); if (!title?.trim()) return;
  const raw = prompt('Адрес сайта (например, https://example.com):'); if (!raw?.trim()) return;
  const url = normalizeAddress(raw);
  if (!/^https?:\/\//i.test(url)) { alert('Нужен адрес сайта HTTP или HTTPS.'); return; }
  let items = []; try { items = JSON.parse(localStorage.getItem('nexus-shortcuts') || '[]'); } catch {}
  if(items.length>=11){alert('Можно добавить не более 11 быстрых ссылок.');return;}items.push({title:title.trim(),url,icon:title.trim().slice(0,1).toUpperCase()});
  localStorage.setItem('nexus-shortcuts',JSON.stringify(items)); renderCustomShortcuts();
});
renderCustomShortcuts();


// Native-feeling navigation, library panels, history, shortcuts and widgets.
const historyKey='harakiri-history-v1', bookmarksKey='nexus-bookmarks';
let libraryMode='bookmarks', focusRemaining=25*60, focusTimer=null, activeWidget='time';
function safeList(key){try{const v=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(v)?v:[]}catch{return []}}
function recordVisit(tab){
 if(!tab||!/^https?:/i.test(tab.url))return;
 const rows=safeList(historyKey), now=Date.now();
 const last=rows[0];
 if(last&&last.url===tab.url&&now-last.time<15000){last.time=now;last.title=tab.title||last.title;}
 else rows.unshift({url:tab.url,title:tab.title||tab.url,time:now});
 localStorage.setItem(historyKey,JSON.stringify(rows.slice(0,1000)));
 if(libraryMode==='history'&&!$('libraryPanel').classList.contains('hidden'))renderLibrary();
}
function showRailPanel(mode){
 const panel=$('libraryPanel');
 if(mode==='settings'){panel.classList.add('hidden');homeEl.classList.add('hidden');webviewsEl.style.display='none';settingsEl.classList.remove('hidden');$('customizePanel').classList.add('hidden');}
 else if(mode==='appearance'){$('customizePanel').classList.remove('hidden');settingsEl.classList.add('hidden');panel.classList.add('hidden');}
 else if(mode==='downloads'){$('downloadsPanel').classList.toggle('hidden');panel.classList.add('hidden');}
 else if(mode==='home'){panel.classList.add('hidden');settingsEl.classList.add('hidden');$('customizePanel').classList.add('hidden');if(currentTab()?.url!=='home')createTab();else activateTab(activeId);}
 else {settingsEl.classList.add('hidden');$('customizePanel').classList.add('hidden');libraryMode=mode;panel.classList.remove('hidden');$('libraryTitle').textContent=mode==='history'?'История':'Закладки';$('libraryEyebrow').textContent=mode==='history'?'ПОСЕЩЁННЫЕ СТРАНИЦЫ':'СОХРАНЁННЫЕ ССЫЛКИ';$('libraryClearHistory').classList.toggle('hidden',mode!=='history');$('libraryAddCurrent').classList.toggle('hidden',mode!=='bookmarks');$('librarySearch').value='';renderLibrary();}
 document.querySelectorAll('[data-rail]').forEach(x=>x.classList.toggle('active',x.dataset.rail===mode));
}
function renderPinnedRail(){
 const rail=$('railPins');if(!rail)return;rail.replaceChildren();
 safeList(bookmarksKey).slice(0,40).forEach((item,index)=>{
  const button=document.createElement('button');button.className='rail-pin';button.title=item.title||item.url;
  const label=(item.title||new URL(item.url).hostname).trim();button.textContent=label.slice(0,1).toUpperCase();
  button.draggable=true;button.onclick=()=>createTab(item.url,item.title);
  button.ondragstart=e=>{e.dataTransfer.setData('text/plain',String(index));};button.ondragover=e=>e.preventDefault();button.ondrop=e=>{e.preventDefault();const from=Number(e.dataTransfer.getData('text/plain'));const rows=safeList(bookmarksKey);if(from<0||from>=rows.length||from===index)return;const [moved]=rows.splice(from,1);rows.splice(index,0,moved);localStorage.setItem(bookmarksKey,JSON.stringify(rows));renderPinnedRail();};
  button.oncontextmenu=e=>{e.preventDefault();const action=prompt('Закладка: 1 — изменить название, 2 — удалить','1');const rows=safeList(bookmarksKey);if(action==='1'){const title=prompt('Название',item.title||'');if(title?.trim())rows[index]={...rows[index],title:title.trim()};}else if(action==='2'){rows.splice(index,1);}else return;localStorage.setItem(bookmarksKey,JSON.stringify(rows));renderPinnedRail();if(libraryMode==='bookmarks')renderLibrary();};
  rail.append(button);
 });
}
function renderLibrary(){
 const list=$('libraryList');if(!list)return;list.replaceChildren();
 const q=($('librarySearch').value||'').trim().toLowerCase();
 const rows=libraryMode==='history'?safeList(historyKey):safeList(bookmarksKey);
 const filtered=rows.filter(x=>((x.title||'')+' '+(x.url||'')).toLowerCase().includes(q));
 if(!filtered.length){const empty=document.createElement('div');empty.className='library-empty';empty.textContent=libraryMode==='history'?'История пока пуста.':'Здесь пока нет закладок. Нажми ☆ у адреса сайта.';list.append(empty);return;}
 filtered.forEach(item=>{
  const row=document.createElement('div');row.className='library-entry';row.title=item.url;
  const ico=document.createElement('span');ico.className='entry-icon';ico.textContent=libraryMode==='history'?'◷':'☆';
  const copy=document.createElement('span');copy.className='entry-copy';
  const title=document.createElement('b');title.textContent=item.title||item.url;
  const url=document.createElement('small');url.textContent=libraryMode==='history'?new Date(item.time||0).toLocaleString('ru-RU')+' · '+item.url:item.url;
  copy.append(title,url);row.append(ico,copy);
  const remove=document.createElement('button');remove.className='entry-remove';remove.textContent='×';remove.title=libraryMode==='history'?'Удалить из истории':'Удалить закладку';
  remove.onclick=e=>{e.stopPropagation();const key=libraryMode==='history'?historyKey:bookmarksKey;localStorage.setItem(key,JSON.stringify(safeList(key).filter(x=>x.url!==item.url)));renderLibrary();};
  row.append(remove);row.onclick=()=>{createTab(item.url,item.title);$('libraryPanel').classList.add('hidden');};
  row.oncontextmenu=e=>{e.preventDefault();createTab(item.url,item.title);};
  list.append(row);
 });
}
document.querySelectorAll('[data-rail]').forEach(button=>button.addEventListener('click',()=>showRailPanel(button.dataset.rail)));
$('closeLibrary')?.addEventListener('click',()=>$('libraryPanel').classList.add('hidden'));
$('librarySearch')?.addEventListener('input',renderLibrary);
$('libraryAddCurrent')?.addEventListener('click',()=>{
 const t=currentTab();if(!t||t.url==='home')return;
 const rows=safeList(bookmarksKey);if(!rows.some(x=>x.url===t.url)){if(rows.length>=40){alert('В боковой панели можно закрепить до 40 сайтов.');return;}rows.unshift({url:t.url,title:t.title||t.url});}
 localStorage.setItem(bookmarksKey,JSON.stringify(rows));renderLibrary();renderPinnedRail();
});
$('libraryClearHistory')?.addEventListener('click',()=>{if(confirm('Очистить историю посещений?')){localStorage.removeItem(historyKey);renderLibrary();}});
$('bookmark').onclick=()=>{
 const t=currentTab();if(!t||t.url==='home')return;
 const rows=safeList(bookmarksKey),exists=rows.some(x=>x.url===t.url);
 if(!exists){if(rows.length>=40){alert('В закладках уже 40 сайтов. Удали одну, чтобы добавить новую.');return;}rows.unshift({url:t.url,title:t.title||t.url});}
 else {const idx=rows.findIndex(x=>x.url===t.url);rows.splice(idx,1);}
 localStorage.setItem(bookmarksKey,JSON.stringify(rows));renderPinnedRail();$('bookmark').textContent=exists?'☆':'★';
};
$('toggleDownloads')?.addEventListener('click',()=>showRailPanel('downloads'));
$('closeDownloads')?.addEventListener('click',()=>$('downloadsPanel').classList.add('hidden'));
$('clockDock')?.addEventListener('click',()=>$('widgetPopover').classList.toggle('hidden'));
$('closeWidget')?.addEventListener('click',()=>$('widgetPopover').classList.add('hidden'));
function renderWidget(){
 document.querySelectorAll('[data-widget]').forEach(x=>x.classList.toggle('active',x.dataset.widget===activeWidget));
 const body=$('widgetBody');if(!body)return;body.replaceChildren();
 if(activeWidget==='focus'){
  const time=document.createElement('div');time.className='widget-focus';time.id='focusTimerText';time.textContent=fmtFocus();body.append(time);
  const buttons=document.createElement('div');buttons.className='widget-buttons';
  const toggle=document.createElement('button');toggle.textContent=focusTimer?'Пауза':'Старт';toggle.onclick=()=>{if(focusTimer){clearInterval(focusTimer);focusTimer=null;toggle.textContent='Старт';}else{focusTimer=setInterval(()=>{focusRemaining=Math.max(0,focusRemaining-1);time.textContent=fmtFocus();if(!focusRemaining){clearInterval(focusTimer);focusTimer=null;toggle.textContent='Старт';}},1000);toggle.textContent='Пауза';}};
  const reset=document.createElement('button');reset.textContent='Сброс';reset.onclick=()=>{if(focusTimer)clearInterval(focusTimer);focusTimer=null;focusRemaining=25*60;time.textContent=fmtFocus();toggle.textContent='Старт';};
  buttons.append(toggle,reset);body.append(buttons);
 }else if(activeWidget==='week'){
  const grid=document.createElement('div');grid.className='widget-week';const d=new Date();const mon=new Date(d);mon.setDate(d.getDate()-(d.getDay()+6)%7);
  ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].forEach((day,i)=>{const date=new Date(mon);date.setDate(mon.getDate()+i);const el=document.createElement('span');el.textContent=day;const b=document.createElement('b');b.textContent=date.getDate();el.append(b);if(date.toDateString()===d.toDateString())el.style.background='#48271f';grid.append(el);});body.append(grid);
 }else if(activeWidget==='memo'){
  const note=document.createElement('textarea');note.className='widget-control widget-note';note.maxLength=120;note.placeholder='Записать мысль…';note.value=localStorage.getItem('harakiri-widget-note')||'';note.oninput=()=>localStorage.setItem('harakiri-widget-note',note.value);body.append(note);
 }else{
  const note=document.createElement('div');note.className='widget-control';note.textContent='Часы и дата отображаются на стартовой странице.';body.append(note);
 }
}
function fmtFocus(){return String(Math.floor(focusRemaining/60)).padStart(2,'0')+':'+String(focusRemaining%60).padStart(2,'0');}
document.querySelectorAll('[data-widget]').forEach(x=>x.addEventListener('click',()=>{activeWidget=x.dataset.widget;renderWidget();}));
renderWidget();renderPinnedRail();
document.addEventListener('keydown',e=>{
 const mod=e.ctrlKey||e.metaKey;
 if(mod&&e.shiftKey&&e.key.toLowerCase()==='t'){e.preventDefault();const old=closedTabs.pop();if(old)createTab(old.url,old.title);}
 else if(mod&&e.key.toLowerCase()==='l'){e.preventDefault();$('address').focus();$('address').select();}
 else if(mod&&e.key.toLowerCase()==='t'){e.preventDefault();createTab();}
 else if(mod&&e.key.toLowerCase()==='w'){e.preventDefault();if(currentTab())closeTab(activeId);}
 else if(mod&&e.key.toLowerCase()==='d'){e.preventDefault();$('bookmark').click();}
 else if(mod&&e.key.toLowerCase()==='h'){e.preventDefault();showRailPanel('history');}
 else if(mod&&e.key.toLowerCase()==='j'){e.preventDefault();showRailPanel('downloads');}
 else if(mod&&e.key.toLowerCase()==='o'&&e.shiftKey){e.preventDefault();showRailPanel('bookmarks');}
 else if(mod&&e.key===','){e.preventDefault();showRailPanel('settings');}
 else if(mod&&e.key==='Tab'){e.preventDefault();const i=tabs.findIndex(t=>t.id===activeId);const n=(i+(e.shiftKey?-1:1)+tabs.length)%tabs.length;activateTab(tabs[n].id);}
 else if(mod&&/^[1-9]$/.test(e.key)){e.preventDefault();const n=e.key==='9'?tabs.length-1:Number(e.key)-1;if(tabs[n])activateTab(tabs[n].id);}
 else if(mod&&e.shiftKey&&e.key.toLowerCase()==='g'){e.preventDefault();updateAppearance('mode',appearance.mode==='game'?'normal':'game');}
 else if(e.key==='Escape'){ $('libraryPanel').classList.add('hidden');$('widgetPopover').classList.add('hidden');$('downloadsPanel').classList.add('hidden');$('customizePanel').classList.add('hidden');}
});

async function refreshShield(){
 const status=$('shieldStatus'), toggle=$('shieldEnabled'), list=$('shieldAllowList');
 if(!status||!toggle||!window.nexus?.shieldSettings)return;
 const data=await window.nexus.shieldSettings().catch(()=>({enabled:true,allow:[]}));
 toggle.checked=!!data.enabled;status.textContent=data.enabled?'Защита включена':'Защита отключена';
 list.replaceChildren();
 (data.allow||[]).forEach(domain=>{
  const row=document.createElement('div');row.className='shield-domain';const name=document.createElement('span');name.textContent=domain;
  const remove=document.createElement('button');remove.textContent='Убрать';remove.onclick=async()=>{await window.nexus.removeShieldDomain(domain);refreshShield();};
  row.append(name,remove);list.append(row);
 });
}
$('shieldEnabled')?.addEventListener('change',async e=>{const data=await window.nexus?.setShieldEnabled(e.target.checked);$('shieldStatus').textContent=data?.enabled?'Защита включена':'Защита отключена';});
$('shieldAllowButton')?.addEventListener('click',async()=>{
 const input=$('shieldAllowDomain'),domain=input.value.trim();if(!domain)return;
 const result=await window.nexus?.allowShieldDomain(domain);
 if(!result?.ok){$('shieldStatus').textContent=result?.message||'Не удалось добавить исключение.';return;}
 input.value='';$('shieldStatus').textContent='Домен добавлен в исключения.';refreshShield();
});
refreshShield();
