const $ = (id) => document.getElementById(id);
let tabs = [];
let activeId = null;
let nextId = 1;
const tabsEl = $('tabs'), webviewsEl = $('webviews'), homeEl = $('home'), settingsEl = $('settingsPanel');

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
    const dot=document.createElement('span');dot.textContent='◉';dot.style.color=t.id===activeId?'#c084fc':'#73788d';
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
$('settingsBtn').onclick=()=>{homeEl.classList.add('hidden');webviewsEl.style.display='none';settingsEl.classList.remove('hidden');};
$('bookmarksBtn').onclick=()=>{const b=JSON.parse(localStorage.getItem('nexus-bookmarks')||'[]');if(!b.length){alert('Пока нет сохранённых закладок. Нажми ☆ в адресной строке.');return;}const choice=prompt('Закладки:\n'+b.map((x,i)=>`${i+1}. ${x.title||x.url}`).join('\n')+'\n\nВведи номер:');const item=b[Number(choice)-1];if(item)createTab(item.url,item.title);};
$('minimize').onclick=()=>window.nexus?.minimize();
$('maximize').onclick=()=>window.nexus?.toggleMaximize();
$('close').onclick=()=>window.nexus?.close();
function tick(){const d=new Date();$('clock').textContent=d.toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'});$('date').textContent=d.toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'});}
tick();setInterval(tick,1000);
window.nexus?.version().then(v=>$('version').textContent=v).catch(()=>{$('version').textContent='0.1.0';});
createTab();
