const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v);return true}catch(e){return false}},del:k=>{try{localStorage.removeItem(k)}catch(e){}}};
// ---- i18n core (language dicts loaded from lang/*.js before this script)
const DICT=window.I18N||{};
const DEFAULT_LANG='en'; // language used on first visit and whenever a saved/translated value is missing
let LANG=(ls.get('sh:lang')||DEFAULT_LANG);if(!DICT[LANG])LANG=DEFAULT_LANG;
// ---- per-language data (data/<lang>/*.js, stashed into window.DATA by index.html). Blank values fall back to English.
const DATA=window.DATA||{};
const dl=k=>(DATA[LANG]||{})[k],de=k=>(DATA.en||{})[k];
function ftext(id,label){const g=((dl('CONTENT')||{})[id]||{})[label],e=((de('CONTENT')||{})[id]||{})[label];return typeof g==='string'&&g?g:(typeof e==='string'?e:'')}
function fnames(id){const g=((dl('CONTENT')||{})[id]||{}).Names,e=((de('CONTENT')||{})[id]||{}).Names;return (Array.isArray(g)&&g.length?g:(Array.isArray(e)?e:[])).slice()}
function fdesc(g,f){const L=dl('DESCRIPTIONS')||{},E=de('DESCRIPTIONS')||{};const a=g==='_special'?(L._special||{})[f]:(L[g]||{})[f];if(a)return a;return g==='_special'?((E._special||{})[f]||''):((E[g]||{})[f]||'')}
function fworks(){const L=dl('PRESET_WORKS');return Array.isArray(L)&&L.length?L:(de('PRESET_WORKS')||[])}
function fnote(n){return ((((dl('PEOPLE')||{})[n])||{}).note)||((((de('PEOPLE')||{})[n])||{}).note)||''}
function t(k){const d=DICT[LANG]||{},en=DICT.en||{};return d[k]!=null?d[k]:(en[k]!=null?en[k]:k)}
function applyLang(l){
 LANG=(l&&DICT[l]?l:DEFAULT_LANG);
 document.documentElement.lang=(LANG==='zh'?'zh-TW':'en');
 document.querySelectorAll('[data-i18n]').forEach(e=>{const v=t(e.getAttribute('data-i18n'));if(v!=null)e.textContent=v});
 document.querySelectorAll('[data-i18n-ph]').forEach(e=>{const v=t(e.getAttribute('data-i18n-ph'));if(v!=null)e.setAttribute('placeholder',v)});
 applyDynamicHints();
 document.querySelectorAll('#langChips [data-lang]').forEach(b=>b.classList.toggle('on',b.dataset.lang===LANG));
}
let cascade=0;
// windows generated from chips (Hobbies, Dislikes)
let gi=0;
document.querySelectorAll('[data-gen]').forEach((c,i)=>{
 const id=c.dataset.id||('gen-'+(gi++)),em=c.dataset.gen,t=c.textContent.trim(),rows=c.dataset.rows?c.dataset.rows.split('|'):(c.dataset.kind==='dislike'?['Why not','What could change my mind']:['Why I love it','Favorite moment']);
 c.dataset.open=id;
 const w=document.createElement('section');w.className='window';w.id=id;w.dataset.folder=c.dataset.folder||'';
 w.innerHTML='<div class="titlebar"><span>'+em+'</span><span class="window-title"></span><div class="win-controls"><button class="minimize" title="Minimize"></button><button class="maximize" title="Maximize"></button><button class="close" title="Close"></button></div></div><div class="window-body"><h1></h1><p class="ed ph" contenteditable="true" style="margin-bottom:16px">Click to write something...</p><dl class="spec">'+rows.map((r,j)=>'<dt>'+r+'</dt>'+(j===0&&c.dataset.prefill?'<dd class="ed" contenteditable="true">'+c.dataset.prefill+'</dd>':'<dd class="ed ph" contenteditable="true">Click to edit...</dd>')).join('')+'</dl></div>';
 w.querySelector('.window-title').textContent=t;w.querySelector('h1').textContent=em+' '+t;
 document.getElementById('desktop').appendChild(w);
});

// windows for people groups (names list)
document.querySelectorAll('[data-people]').forEach((c,i)=>{
 const id='ppl-'+i,em=c.dataset.people,t=c.textContent.trim();c.dataset.open=id;
 const w=document.createElement('section');w.className='window';w.id=id;w.dataset.folder=c.dataset.folder||'';
 w.innerHTML='<div class="titlebar"><span>'+em+'</span><span class="window-title"></span><div class="win-controls"><button class="minimize" title="Minimize"></button><button class="maximize" title="Maximize"></button><button class="close" title="Close"></button></div></div><div class="window-body"><h1></h1><div class="names"></div><form class="admin-form name-add admin-only"><input placeholder="Add a name" maxlength="40"><button class="start-btn">Add</button></form></div>';
 w.querySelector('.window-title').textContent=t;w.querySelector('h1').textContent=em+' '+t;
 document.getElementById('desktop').appendChild(w);
});
const windows=[...document.querySelectorAll('.window')];let topZ=20;
function openWindow(id){const el=document.getElementById(id);if(!el)return;if(!el.dataset.placed&&el.dataset.max!=='1'){const open=windows.filter(w=>w!==el&&w.style.display==='flex').length;const n=open?(open%5)*26:0;el.style.left='calc(50% + '+n+'px)';el.style.top='calc(50% - 32px + '+n+'px)';el.dataset.placed='1'}el.style.display='flex';el.classList.add('active');el.style.zIndex=++topZ;addTask(el);updateTasks();document.getElementById('startMenu').classList.remove('show')}
function closeWindow(el){el.querySelectorAll('video').forEach(v=>v.pause());el.style.display='none';el.classList.remove('active');const t=document.querySelector('.task-app[data-win="'+el.id+'"]');if(t)t.remove();updateTasks()}
function minimizeWindow(el){el.querySelectorAll('video').forEach(v=>v.pause());el.style.display='none';el.classList.remove('active');updateTasks()}
function addTask(el){
 if(document.querySelector('.task-app[data-win="'+el.id+'"]'))return;
 const b=document.createElement('button');b.className='task-app';b.dataset.win=el.id;
 b.innerHTML='<span>'+el.querySelector('.titlebar span').textContent+'</span><em>'+el.querySelector('.window-title').textContent+'</em>';
 b.title=el.querySelector('.window-title').textContent;
 b.addEventListener('click',()=>{
  const visible=el.style.display==='flex';
  if(!visible)openWindow(el.id);
  else if(el.style.zIndex==topZ)minimizeWindow(el);
  else{el.style.zIndex=++topZ;updateTasks()}
 });
 document.getElementById('taskApps').appendChild(b);
}
function updateTasks(){
 document.querySelectorAll('.window').forEach(w=>w.classList.toggle('focused',w.style.display==='flex'&&w.style.zIndex==topZ));
 document.querySelectorAll('.task-app').forEach(b=>{
  const w=document.getElementById(b.dataset.win);
  const vis=w.style.display==='flex';
  b.classList.toggle('min',!vis);
  b.classList.toggle('on',vis&&w.style.zIndex==topZ);
 });
}
document.querySelectorAll('[data-open]').forEach(btn=>btn.addEventListener('click',()=>openWindow(btn.dataset.open)));
function setupWindow(win){
 win.addEventListener('pointerdown',()=>{win.style.zIndex=++topZ;updateTasks()});
 win.querySelector('.close').addEventListener('click',()=>closeWindow(win));
 win.querySelector('.minimize').addEventListener('click',()=>minimizeWindow(win));
 win.querySelector('.titlebar').addEventListener('dblclick',e=>{if(e.target.tagName!=='BUTTON')win.querySelector('.maximize').click()});
 win.querySelector('.maximize').addEventListener('click',()=>{if(win.dataset.max==='1'){win.style.width='';win.style.height='';win.style.left='50%';win.style.top='calc(50% - 32px)';win.style.transform='translate(-50%,-50%)';win.dataset.max='0'}else{win.style.left='12px';win.style.top='12px';win.style.transform='none';win.style.width='calc(100% - 24px)';win.style.height='calc(100% - 86px)';win.dataset.max='1'}});
 const bar=win.querySelector('.titlebar');let drag=null;
 bar.addEventListener('pointerdown',e=>{if(e.target.tagName==='BUTTON')return;const r=win.getBoundingClientRect();drag={x:e.clientX-r.left,y:e.clientY-r.top};bar.setPointerCapture(e.pointerId)});
 bar.addEventListener('pointermove',e=>{if(!drag)return;win.style.left=Math.max(0,Math.min(innerWidth-win.offsetWidth,e.clientX-drag.x))+'px';win.style.top=Math.max(0,Math.min(innerHeight-75,e.clientY-drag.y))+'px';win.style.transform='none'});
 bar.addEventListener('pointerup',()=>drag=null);bar.addEventListener('pointercancel',()=>drag=null);
}
document.querySelectorAll('.window').forEach(setupWindow);

// Application launcher functionality
function openApp(appId) {
  // Hide all app sections
  document.querySelectorAll('.app-section').forEach(section => {
    section.style.display = 'none';
  });

  // Show the selected app section
  const selectedApp = document.getElementById(appId + '-app');
  if (selectedApp) {
    selectedApp.style.display = 'block';
  }
}

// Initialize: hide all app sections initially except pictures
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.app-section').forEach(section => {
    section.style.display = 'none';
  });
  // Show pictures by default
  const picturesApp = document.getElementById('pictures-app');
  if (picturesApp) {
    picturesApp.style.display = 'block';
  }
});
const menu=document.getElementById('startMenu');function toggleMenu(){menu.classList.toggle('show')}
document.getElementById('startBtn').addEventListener('click',toggleMenu);document.getElementById('searchOpen').addEventListener('click',toggleMenu);
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu.classList.remove('show');if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();toggleMenu()}});
document.getElementById('appSearch').addEventListener('input',e=>{const q=e.target.value.toLowerCase();document.querySelectorAll('.app').forEach(a=>a.style.display=a.textContent.toLowerCase().includes(q)?'':'none')});

const loginScreen=document.getElementById('loginScreen');
let session={name:'Guest',admin:false},hideTimer=null,toastTimer=null;
document.body.classList.add('login-open');

function showToast(msg){const t=document.getElementById('toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2200)}
function renderSession(){
 const shown=session.admin?'Admin':session.name;
 document.querySelector('#welcome .window-body h1').textContent=t('welcome.greet')+', '+shown+'!';
 document.getElementById('userName').textContent=shown;
 document.body.classList.toggle('is-admin',session.admin);setEdit(session.admin);if(!session.admin){const a=document.getElementById('adminwin');if(a&&a.style.display==='flex')closeWindow(a)}
 document.getElementById('userRole').textContent=session.admin?t('role.admin'):t('role.standard');
 document.getElementById('userAvatar').textContent=session.admin?'🛡️':'🌸';
 document.getElementById('adminBtn').textContent=session.admin?t('admin.exit'):t('start.adminbtn');
}
function signOut(){
 windows.forEach(closeWindow);
 menu.classList.remove('show');
 session.admin=false;renderSession();
 clearTimeout(hideTimer);
 loginScreen.style.display='flex';void loginScreen.offsetWidth;
 loginScreen.classList.remove('hidden');
 document.body.classList.add('login-open');
 const input=document.getElementById('loginName');setTimeout(()=>{input.focus();input.select()},100);
}
document.getElementById('loginForm').addEventListener('submit',e=>{
 e.preventDefault();
 session={name:document.getElementById('loginName').value.trim()||'Guest',admin:false};
 renderSession();
 loginScreen.classList.add('hidden');
 document.body.classList.remove('login-open');
 hideTimer=setTimeout(()=>{loginScreen.style.display='none'},800);
 openWindow('welcome');
});
document.getElementById('signOutBtn').addEventListener('click',signOut);
// ✏️ EDIT: admin username and password
const ADMIN_USER='admin',ADMIN_PASS='admin';
document.getElementById('adminBtn').addEventListener('click',()=>{
 if(session.admin){session.admin=false;renderSession();menu.classList.remove('show');showToast('Back to '+session.name);return}
 const f=document.getElementById('adminForm');f.hidden=!f.hidden;if(!f.hidden)document.getElementById('adminUser').focus();
});
document.getElementById('adminForm').addEventListener('submit',e=>{
 e.preventDefault();const p=document.getElementById('adminPass');
 if(document.getElementById('adminUser').value.trim()===ADMIN_USER&&p.value===ADMIN_PASS){session.admin=true;renderSession();menu.classList.remove('show');showToast('Logged in as admin');e.target.hidden=true}else showToast('Wrong username or password');
 p.value='';document.getElementById('adminUser').value='';
});
renderSession();
function updateLoginClock(){
 const now=new Date();
 document.getElementById('loginClock').textContent=now.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});
 document.getElementById('loginDate').textContent=now.toLocaleDateString([], {weekday:'long',month:'long',day:'numeric'});
}
updateLoginClock();setInterval(updateLoginClock,1000);

function tick(){const d=new Date();document.getElementById('time').textContent=d.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});document.getElementById('date').textContent=d.toLocaleDateString([], {month:'short',day:'numeric',year:'numeric'})}tick();setInterval(tick,1000);


// About Me: copy buttons + photo
document.querySelectorAll('[data-copy]').forEach(b=>b.addEventListener('click',()=>{
 const dl=document.getElementById(b.dataset.copy);
 const txt=[...dl.querySelectorAll('dt')].map(dt=>dt.textContent+': '+dt.nextElementSibling.textContent).join('\n');
 (navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(()=>showToast(t('toast.copied')),()=>showToast(t('toast.copyna')));
}));
(function(){
 const img=document.getElementById('aboutPhoto'),box=img.parentElement,inp=document.getElementById('aboutPhotoInput');
 img.addEventListener('error',()=>box.classList.add('empty'));const sv=ls.get('sh:aboutPhoto');if(sv)img.src=sv;else if(img.complete&&img.naturalWidth===0)box.classList.add('empty');
 inp.addEventListener('change',()=>{const f=inp.files[0];if(!f)return;readImg(f,480,d=>{img.src=d;box.classList.remove('empty');ls.set('sh:aboutPhoto',d)})});
})();

// About Me: editable placeholders
document.querySelectorAll('dd.ed').forEach(d=>{
 d.addEventListener('focus',()=>{if(d.classList.contains('ph'))document.execCommand('selectAll')});
 d.addEventListener('input',()=>d.classList.remove('ph'));
 d.addEventListener('blur',()=>{if(!d.textContent.trim()){d.textContent='Click to edit...';d.classList.add('ph')}});
});

// editable paragraphs in sub-windows
document.querySelectorAll('p.ed').forEach(p=>{
 p.addEventListener('focus',()=>{if(p.classList.contains('ph'))document.execCommand('selectAll')});
 p.addEventListener('input',()=>p.classList.remove('ph'));
 p.addEventListener('blur',()=>{if(!p.textContent.trim()){p.textContent='Click to write something...';p.classList.add('ph')}});
});

// ---- resize helper + Photos slots
function readImg(f,max,cb){const r=new FileReader();r.onload=()=>{const i=new Image();i.onload=()=>{const k=Math.min(1,max/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);cb(c.toDataURL('image/jpeg',.82))};i.src=r.result};r.readAsDataURL(f)}
document.querySelectorAll('#photos .pic').forEach((p,i)=>{
 const key='sh:pic:'+i,show=d=>{p.textContent='';const im=document.createElement('img');im.src=d;p.appendChild(im)},sv=ls.get(key);
 if(sv)show(sv);
 const inp=document.createElement('input');inp.type='file';inp.accept='image/*';inp.hidden=true;p.after(inp);
 p.addEventListener('click',()=>{const im=p.querySelector('img');if(im&&window._openPic)window._openPic(im.src,'Photos',null,{key:'sh:picdesc:slot:'+i,file:'slot-'+(i+1),title:'Photos',name:'Picture '+(i+1),change:session.admin?()=>inp.click():null});else if(session.admin)inp.click()});
 inp.addEventListener('change',()=>{const f=inp.files[0];if(f)readImg(f,420,d=>{show(d);if(!ls.set(key,d))showToast(t('toast.storfull'))})});
});

// ---- text from data/content.js (defaults for every editable box)
const MEM_LABELS={'memories.favorite':'Favorite memory','memories.embarrassing':'Embarrassing memory'};
function fieldLabel(e){
 if(e.tagName==='TEXTAREA')return 'Note';
 if(e.tagName==='P')return 'Intro';
 if(e.tagName==='DD'){let p=e.previousElementSibling;while(p&&p.tagName!=='DT')p=p.previousElementSibling;return p?p.textContent.trim():''}
 const sp=e.previousElementSibling;if(sp)return MEM_LABELS[sp.dataset.i18n]||sp.textContent.trim();
 return '';
}
// ---- save edits
document.querySelectorAll('.window').forEach(w=>{
 w.querySelectorAll('[contenteditable],textarea').forEach((e,i)=>{
  const k='sh:'+w.id+':'+i,v=ls.get(k),ta=e.tagName==='TEXTAREA';
  e.dataset.o0=ta?e.value:e.textContent;e.dataset.ph0=e.classList.contains('ph')?'1':'';
  if(v!==null){if(ta)e.value=v;else{e.textContent=v;e.classList.remove('ph')}}
  e.addEventListener('input',()=>ls.set(k,ta?e.value:e.textContent));
  e.addEventListener('blur',()=>{if(!ta&&e.classList.contains('ph'))ls.del(k)});
 });
});

// text from data/<lang>/content.js - re-applied whenever the language changes (boxes edited on the page keep their own text)
function applyFileText(){
 document.querySelectorAll('.window').forEach(w=>{
  w.querySelectorAll('[contenteditable],textarea').forEach((e,i)=>{
   if(ls.get('sh:'+w.id+':'+i)!==null||e.dataset.o0===undefined)return;
   const ta=e.tagName==='TEXTAREA',d=ftext(w.id,fieldLabel(e));
   if(d){if(ta)e.value=d;else{e.textContent=d;e.classList.remove('ph')}}
   else{if(ta)e.value=e.dataset.o0;else e.textContent=e.dataset.o0;e.classList.toggle('ph',e.dataset.ph0==='1')}
  });
 });
}
applyFileText();
function reloadData(){
 applyFileText();
 document.querySelectorAll('.window[id^="ppl-"]').forEach(w=>w._reloadNames&&w._reloadNames());
 document.querySelectorAll('#specContacts dd').forEach(d=>d._reload&&d._reload());
 if(window._reloadWorks)window._reloadWorks();
 const p=document.getElementById('person');if(p&&p._cur)fillPerson(p);
}

// ---- settings: lite mode, theme, petals
const SAVED=(()=>{try{return JSON.parse(ls.get('sh:settings')||'{}')}catch(e){return {}}})();
if(SAVED.v!==2)delete SAVED.lite; // older versions auto-switched Lite mode on (hid petals); reset it once
const SET=Object.assign({lite:false,theme:'rose',petals:true,v:2},SAVED,{v:2});
const PETALS={rose:['🌸','🌸','🌷','🌺'],lavender:['🪻','💜','🦋','✨'],night:['⭐','✨','🌙','💫'],student:['✏️','📝','📚','📎']};
function applySettings(){
 document.body.classList.toggle('lite',SET.lite);document.body.dataset.theme=SET.theme;
 document.getElementById('setLite').textContent=t('btn.lite')+': '+(SET.lite?t('state.on'):t('state.off'));
 document.getElementById('setPetals').textContent=t('btn.petals')+': '+(SET.petals&&!SET.lite?t('state.on'):t('state.petalsOff'));
 let L=document.getElementById('petalLayer');if(L)L.remove();
 if(SET.petals&&!SET.lite){L=document.createElement('div');L.id='petalLayer';
  for(let i=0;i<16;i++){const p=document.createElement('span');const pl=PETALS[SET.theme]||PETALS.rose;p.textContent=pl[i%pl.length];p.style.cssText='left:'+Math.random()*100+'%;font-size:'+(14+Math.random()*14)+'px;--d:'+(9+Math.random()*9)+'s;--dl:-'+Math.random()*12+'s';L.appendChild(p)}
  document.getElementById('desktop').prepend(L)}
 ls.set('sh:settings',JSON.stringify(SET));
}
document.getElementById('setLite').addEventListener('click',()=>{SET.lite=!SET.lite;applySettings()});
document.getElementById('setPetals').addEventListener('click',()=>{SET.petals=!SET.petals;applySettings()});
document.querySelectorAll('[data-theme]').forEach(b=>b.addEventListener('click',()=>{SET.theme=b.dataset.theme;applySettings()}));
applySettings();

// ---- language picker
document.querySelectorAll('#langChips [data-lang]').forEach(b=>b.addEventListener('click',()=>{
 ls.set('sh:lang',b.dataset.lang);applyLang(b.dataset.lang);reloadData();showToast(t('lang.'+b.dataset.lang));
}));
applyLang(LANG);

// ==========================================================
// ADMIN TOOLS
// ==========================================================
// These features are admin-only (login: user="admin", pass="admin")
// Located in index.html: "Admin" window button (🛡️)
// Use: Export data, Import data, or Reset all saved data

document.getElementById('adminExport').addEventListener('click',()=>{
 const o={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('sh:'))o[k]=localStorage.getItem(k)}}catch(e){}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(o,null,1)],{type:'application/json'}));a.download='shamira-data.json';a.click();
});
document.getElementById('adminImport').addEventListener('click',()=>{
 const inp=document.createElement('input');inp.type='file';inp.accept='application/json,.json';inp.style.display='none';
 inp.addEventListener('change',()=>{
  const f=inp.files[0];if(!f)return;
  const r=new FileReader();
  r.onload=()=>{
   let o;try{o=JSON.parse(r.result)}catch(e){showToast('That file is not a valid export');return}
   if(typeof o!=='object'||o===null||Array.isArray(o)){showToast('That file is not a valid export');return}
   let n=0;
   Object.keys(o).forEach(k=>{if(k.startsWith('sh:')&&typeof o[k]==='string'){ls.set(k,o[k]);n++}});
   showToast(n+' item'+(n===1?'':'s')+' imported');
   setTimeout(()=>location.reload(),1600);
  };
  r.readAsText(f);
 });
 document.body.appendChild(inp);inp.click();
});
let rt=null;document.getElementById('adminReset').addEventListener('click',e=>{
 if(rt){try{Object.keys(localStorage).filter(k=>k.startsWith('sh:')).forEach(k=>localStorage.removeItem(k))}catch(x){}location.reload();return}
 e.target.textContent='Click again to confirm';rt=setTimeout(()=>{rt=null;e.target.textContent='Reset all saved data'},3000);
});

// ---- one photo per window (admin edits)
document.querySelectorAll('.window').forEach(w=>{
 if(!(['welcome','circle','creativehub','unwind'].includes(w.id)||/^(un-|gen-|ppl-|fav-|skl-)/.test(w.id)))return;
 const key='sh:wphoto:'+w.id,box=document.createElement('div'),img=document.createElement('img'),inp=document.createElement('input');
 box.className='win-photo';img.alt='';inp.type='file';inp.accept='image/*';inp.hidden=true;
 box.innerHTML='<span class="wp-fallback">🌸<small></small></span>';box.prepend(img);box.append(inp);
 const sv=ls.get(key);if(sv){img.src=sv;box.classList.add('has')}
 box.addEventListener('click',e=>{if(e.target===inp||box.classList.contains('slide'))return;const tt=w.querySelector('.window-title');if(box.classList.contains('has')&&window._openPic)window._openPic(img.src,w.id,null,{key:'sh:picdesc:wphoto:'+w.id,file:'window-'+w.id,title:tt?tt.textContent:'Photo',name:'Photo',change:session.admin?()=>inp.click():null});else if(session.admin)inp.click()});
 inp.addEventListener('change',()=>{const f=inp.files[0];if(f)readImg(f,700,d=>{img.src=d;box.classList.add('has');if(!ls.set(key,d))showToast(t('toast.storfull'))})});
 w.querySelector('h1').after(box);
});
document.querySelector('.about-photo').addEventListener('click',e=>{if(e.target.tagName==='INPUT')return;e.preventDefault();const box=e.currentTarget,im=document.getElementById('aboutPhoto'),inp=document.getElementById('aboutPhotoInput');if(!box.classList.contains('empty')&&window._openPic)window._openPic(im.src,'about',null,{key:'sh:picdesc:about',file:'about',title:'About Me',name:'Profile photo',change:session.admin?()=>inp.click():null});else if(session.admin)inp.click()});

// ---- editing is admin-only (Notes stays open)
function setEdit(on){
 document.querySelectorAll('[contenteditable]').forEach(e=>{
  e.contentEditable=on;
  if(!on&&e.textContent!=='Nothing here yet'&&(e.classList.contains('ph')||/^Click to (edit|write)/.test(e.textContent))){e.dataset.ph=e.textContent;e.textContent='Nothing here yet';e.classList.add('ph')}
  else if(on&&e.dataset.ph&&e.textContent==='Nothing here yet')e.textContent=e.dataset.ph;
 });
 document.querySelectorAll('textarea').forEach(t=>{t.readOnly=!on&&!t.closest('#notes')});
 applyDynamicHints();
}
function applyDynamicHints(){
 const on=session.admin;
 const ab=document.querySelector('.about-photo-fallback small');if(ab)ab.textContent=on?t('about.photoAdd'):t('about.photoNone');
 const pp=document.querySelector('#pictures-app > p');if(pp)pp.textContent=on?t('photos.tapAdmin'):t('photos.tapGuest');
}
setEdit(session.admin);

// ---- person details: click a polaroid name -> opens a bigger polaroid window
function personHue(n){let h=0;for(const ch of n)h=(h*31+ch.charCodeAt(0))%360;return h}
function personPhoto(id,n){
 const u=ls.get('sh:pphoto:'+id+':'+n);if(u)return u;
 const f=((window.MEDIA||{}).people||[]).find(x=>/\.(jpe?g|png|gif|webp)$/i.test(x)&&x.replace(/\.[^.]+$/,'').toLowerCase()===n.toLowerCase());
 return f?'media/people/'+encodeURIComponent(f):'';
}
function openPerson(o){
 let win=document.getElementById('person');
 if(!win){
  win=document.createElement('section');win.className='window';win.id='person';
  win.innerHTML='<div class="titlebar"><span>📸</span><span class="window-title"></span><div class="win-controls"><button class="minimize" title="Minimize"></button><button class="maximize" title="Maximize"></button><button class="close" title="Close"></button></div></div><div class="window-body"><div class="pp-card"><i class="pol-tape"></i><div class="pp-photo"></div><div class="pp-name"></div></div><div class="pp-group"></div><div class="pp-note" spellcheck="false"></div><div class="wf-btns admin-only"><button type="button" class="spec-btn pp-change">Change photo</button><button type="button" class="spec-btn pp-remove">Remove photo</button></div><input type="file" accept="image/*" hidden><p class="hint admin-only">Admin: click the note to edit it. For everyone to see it, write it in data/people.js. For a photo everyone sees, put name.jpg in media/people.</p></div>';
  document.getElementById('desktop').appendChild(win);windows.push(win);setupWindow(win);
  const inp=win.querySelector('input[type=file]');
  win.querySelector('.pp-change').onclick=()=>inp.click();
  win.querySelector('.pp-remove').onclick=()=>{const c=win._cur;if(!c)return;ls.del('sh:pphoto:'+c.id+':'+c.name);fillPerson(win);c.redraw()};
  inp.onchange=()=>{const f=inp.files[0],c=win._cur;inp.value='';if(!f||!c)return;readImg(f,420,d=>{if(!ls.set('sh:pphoto:'+c.id+':'+c.name,d))showToast(t('toast.storfull'));fillPerson(win);c.redraw()})};
  const note=win.querySelector('.pp-note');
  note.addEventListener('focus',()=>{if(note.classList.contains('ph')&&session.admin){note.textContent='';note.classList.remove('ph')}});
  note.addEventListener('input',()=>{const c=win._cur;if(!c||!session.admin)return;const v=note.textContent.trim();if(v)ls.set('sh:pnote:'+c.id+':'+c.name,note.textContent);else ls.del('sh:pnote:'+c.id+':'+c.name)});
  note.addEventListener('blur',()=>{if(!note.textContent.trim())fillPerson(win)});
  win.querySelector('.pp-photo').addEventListener('click',e=>{const im=e.currentTarget.querySelector('img');if(im&&window._memMedia)window._memMedia.openLb(im.src)});
 }
 win._cur=o;fillPerson(win);openWindow('person');
}
function fillPerson(win){
 const c=win._cur,n=c.name,ph=personPhoto(c.id,n);
 win.querySelector('.window-title').textContent=n;
 const tk=document.querySelector('.task-app[data-win="person"]');if(tk){tk.querySelector('em').textContent=n;tk.title=n}
 const box=win.querySelector('.pp-photo');box.textContent='';box.style.setProperty('--h',personHue(n));
 if(ph){const im=document.createElement('img');im.src=ph;im.alt=n;box.append(im);box.classList.remove('noimg')}
 else{const sp=document.createElement('span');sp.textContent=(n.trim().charAt(0)||'?').toUpperCase();box.append(sp);box.classList.add('noimg')}
 win.querySelector('.pp-name').textContent=n;
 win.querySelector('.pp-group').textContent=c.group;
 const note=win.querySelector('.pp-note'),adm=!!session.admin;note.contentEditable=adm;
 const v=ls.get('sh:pnote:'+c.id+':'+n)||fnote(n)||'';
 if(v){note.textContent=v;note.classList.remove('ph')}else{note.textContent=adm?'Click to add a note...':'';note.classList.toggle('ph',adm)}
 win.querySelector('.pp-remove').style.display=ls.get('sh:pphoto:'+c.id+':'+n)?'':'none';
}
new MutationObserver(()=>{const w=document.getElementById('person');if(w&&w._cur)fillPerson(w)}).observe(document.body,{attributes:true,attributeFilter:['class']});

// ---- names lists
document.querySelectorAll('.window[id^="ppl-"]').forEach(w=>{
 const box=w.querySelector('.names'),key='sh:names:'+w.id;let a=[];const load=()=>{try{const raw=ls.get(key);a=raw!==null?JSON.parse(raw):fnames(w.id)}catch(e){a=[]}};load();
 const draw=()=>{
  box.textContent='';
  if(!a.length){const p=document.createElement('p');p.className='hint';p.textContent='No names yet';box.append(p);return}
  const c=document.createElement('div');c.className='polaroids';
  const hue=n=>{let h=0;for(const ch of n)h=(h*31+ch.charCodeAt(0))%360;return h};
  a.forEach((n,i)=>{
   const f=document.createElement('figure');f.className='polaroid';f.tabIndex=0;f.setAttribute('role','button');f.title='Open '+n;
   f.style.setProperty('--rot',((i%5)-2)*1.6+'deg');f.style.setProperty('--h',personHue(n));
   const ph=document.createElement('div');ph.className='pol-photo';
   const pu=personPhoto(w.id,n);
   if(pu){const im=document.createElement('img');im.src=pu;im.alt=n;im.loading='lazy';ph.append(im)}
   else{const ini=document.createElement('span');ini.textContent=(n.trim().charAt(0)||'?').toUpperCase();ph.append(ini)}
   const cap=document.createElement('figcaption');cap.textContent=n;
   const tape=document.createElement('i');tape.className='pol-tape';
   const x=document.createElement('button');x.className='name-x';x.textContent='×';x.title='Remove';
   x.onclick=e=>{e.stopPropagation();a.splice(i,1);ls.set(key,JSON.stringify(a));draw()};
   const go=()=>openPerson({id:w.id,name:n,group:w.querySelector('h1').textContent,redraw:draw});
   f.addEventListener('click',go);f.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}});
   f.append(tape,ph,cap,x);c.append(f)});
  box.append(c);
 };
 draw();w._reloadNames=()=>{load();draw()};
 // === ADMIN GUIDELINES ===
 // To edit any text on the page:
 //   1. Login as admin: user="admin", pass="admin"
 //      (click the 🛡️ Admin icon on the desktop or start menu)
 //   2. All contenteditable fields become editable
 //   3. Changes auto-save to localStorage (keys start with "sh:")
 //   4. Use Admin > "Export data" to back up, "Reset all saved data" to start fresh
 // === END ADMIN GUIDELINES ===
 w.querySelector('form').addEventListener('submit',e=>{e.preventDefault();const f=e.target.firstElementChild,v=f.value.trim();if(!v)return;a.push(v);ls.set(key,JSON.stringify(a));f.value='';draw()});
});

// ---- click outside closes Start menu; Start button shows open state
document.getElementById('desktop').addEventListener('pointerdown',e=>{if(!e.target.closest('#startMenu,.taskbar'))menu.classList.remove('show')});
new MutationObserver(()=>document.getElementById('startBtn').classList.toggle('open',menu.classList.contains('show'))).observe(menu,{attributes:true,attributeFilter:['class']});

// ---- media folders (media/<folder>/ listed in media.js; run update-media.bat after adding files)
(function(){
 const M=window.MEDIA||{},IMG=/\.(jpe?g|png|gif|webp)$/i,VID=/\.(mp4|webm|mov|m4v)$/i;
 const lb=document.createElement('div');lb.id='lightbox';lb.innerHTML='<img alt="">';document.body.appendChild(lb);
 const closeLb=()=>lb.classList.remove('show');
 const openLb=u=>{lb.firstChild.src=u;lb.classList.add('show')};
 lb.addEventListener('click',closeLb);document.addEventListener('keydown',e=>{if(e.key==='Escape')closeLb()});
 const src=(f,n)=>'media/'+encodeURIComponent(f)+'/'+encodeURIComponent(n);
 function makeSlide(host,urls,alt){
  host.classList.add('slide','has');
  host.querySelectorAll('img,.wp-fallback,input[type=file]').forEach(e=>e.remove());
  const imgs=urls.map(u=>{const i=document.createElement('img');i.className='mslide-img';i.loading='lazy';i.alt=alt||'';i.src=u;i.dataset.url=u;i.addEventListener('click',()=>window._openPic?window._openPic(u,alt,host):openLb(u));host.appendChild(i);return i});
  let idx=0;
  const dots=imgs.map((im,i)=>{const d=document.createElement('span');d.className='mslide-dot';d.addEventListener('click',()=>go(i));host.appendChild(d);return d});
  function go(n){
   if(!imgs.length)return;
   idx=(n+imgs.length)%imgs.length;
   imgs.forEach((im,i)=>im.classList.toggle('active',i===idx));
   dots.forEach((d,i)=>d.classList.toggle('active',i===idx));
  }
  if(imgs.length>1){
   const prev=document.createElement('button');prev.className='mslide-btn prev';prev.textContent='‹';prev.setAttribute('aria-label','Previous');prev.addEventListener('click',e=>{e.stopPropagation();go(idx-1)});host.appendChild(prev);
   const nx=document.createElement('button');nx.className='mslide-btn next';nx.textContent='›';nx.setAttribute('aria-label','Next');nx.addEventListener('click',e=>{e.stopPropagation();go(idx+1)});host.appendChild(nx);
   host.addEventListener('mouseenter',()=>host._paused=true);host.addEventListener('mouseleave',()=>host._paused=false);
   // ✏️ EDIT: slideshow speed in milliseconds at the end of the next line (3800 = 3.8 seconds)
   setInterval(()=>{if(!host._paused&&host.offsetParent!==null)go(idx+1)},3800);
  }
  go(0);
  return host;
 }
 // grid of clickable thumbnails (used by Photos > Favorite Pictures and Memories)
 function makeGrid(host,urls,alt){
  host.classList.add('photo-grid','has');
  host.querySelectorAll('img,.wp-fallback,input[type=file]').forEach(e=>e.remove());
  urls.forEach(u=>{const i=document.createElement('img');i.className='pgrid-img';i.loading='lazy';i.alt=alt||'';i.src=u;i.addEventListener('click',()=>window._openPic?window._openPic(u,alt,host):openLb(u));host.appendChild(i)});
  return host;
 }
 window._makeGrid=makeGrid;window._makeSlide=makeSlide;window._memMedia={src,openLb};
 function group(box,title,cls,nodes){
  if(!nodes.length)return;
  const h=document.createElement('h2');h.className='about-h';h.textContent=title;
  const g=document.createElement('div');g.className='media '+cls;nodes.forEach(n=>g.appendChild(n));
  box.append(h,g);
 }
 // folders that show only Highlights (no photo slideshow) — add more folder names here
 const NO_SLIDE=['dancing'];
 // folders that get a Highlights section — add more folder names here
 const HIGHLIGHT_FOLDERS=['dancing'];
 function build(box,folder){
  const files=M[folder]||[],vids=files.filter(n=>VID.test(n)),imgs=files.filter(n=>IMG.test(n));
  if(!files.length){const p=document.createElement('p');p.className='hint admin-only';p.textContent='Put photos and videos in media/'+folder+' then run update-media.bat';box.appendChild(p);return}
  // photos → thumbnail grid replacing the placeholder pic-grid
  if(folder==='photos'){
    const existingGrid=box.querySelector('.pic-grid');
    if(existingGrid)existingGrid.remove();
    const existingP=box.querySelector('p.admin-only');
    if(existingP)existingP.remove();
    const host=document.createElement('div');
    host.className='photo-grid-host';
    if(imgs.length)makeGrid(host,imgs.map(n=>src(folder,n)),folder);
    box.appendChild(host);
  }else{
    // photos → auto-playing slideshow in the blank .win-photo area
    const host=box.querySelector('.win-photo')||box;
    if(NO_SLIDE.includes(folder)){if(host!==box)host.style.display='none'}
    else if(imgs.length)makeSlide(host,imgs.map(n=>src(folder,n)),folder);
  }
  // --- Highlights: one featured video + the rest in a grid (image placeholders until videos are added) ---
  if(!HIGHLIGHT_FOLDERS.includes(folder))return;
  const real=vids.length>0;
  const items=real?vids.map(n=>({n,v:true})):imgs.slice(0,5).map(n=>({n,v:false}));
  if(!items.length)return;
  const sec=document.createElement('div');sec.className='highlights';
  const hh=document.createElement('h2');hh.className='about-h';hh.textContent='Highlights';sec.appendChild(hh);
  const mk=(it,big)=>{
   const fn=it.n.replace(/\.[^.]+$/,''),u=src(folder,it.n);
   const wrap=document.createElement('div');wrap.className=big?'vid-highlight':'vid-item';
   let m;
   if(it.v){m=document.createElement('video');m.controls=true;m.preload='metadata';m.src=u;m.title=fn}
   else{m=document.createElement('img');m.src=u;m.alt=fn;m.loading='lazy';wrap.classList.add('vid-ph');
    const pl=document.createElement('span');pl.className='vid-play';pl.textContent='▶';wrap.appendChild(pl)}
   m.addEventListener('click',()=>{window._openPic?window._openPic(u,folder,null,{key:'sh:picdesc:'+folder+':'+(big?'highlight':'vid:'+it.n),file:it.n,title:fn.charAt(0).toUpperCase()+fn.slice(1),change:session.admin?()=>{}:null}):openLb(u)});
   wrap.prepend(m);return wrap;
  };
  sec.appendChild(mk(items[0],true));
  if(items.length>1){const g=document.createElement('div');g.className='vids-grid';items.slice(1).forEach(it=>g.appendChild(mk(it,false)));sec.appendChild(g)}
  const host=box.querySelector('.win-photo');
  if(host&&host.parentNode===box)host.after(sec);else box.appendChild(sec);
 }
 document.querySelectorAll('.window').forEach(w=>{
  const f=w.dataset.folder;if(!f)return;
  build(w.querySelector('.window-body'),f);
 });
 const pa=document.getElementById('pictures-app');if(pa)build(pa,'photos');
})();

// ---- Memories: photo slideshow (media/memories, falls back to media/photos)
(function(){
 const box=document.getElementById('memorySlide');if(!box)return;
 const M=window.MEDIA||{},IMG=/\.(jpe?g|png|gif|webp)$/i;
 let files=(M['memories']||[]).filter(n=>IMG.test(n));
 let usedFolder='memories';
 if(!files.length){files=(M['photos']||[]).filter(n=>IMG.test(n));usedFolder='photos';}
 if(!files.length)return; // nothing to show: leave the section as-is
 const {src}=window._memMedia||{};
 box.classList.remove('memory-slide');
 window._makeGrid(box,files.map(n=>src(usedFolder,n)),usedFolder);
})();

// ---- My Writings: list of works
(function(){
 const w=document.getElementById('creativehub'),body=w.querySelector('.window-body'),KEY='sh:works';
 let works=[];
 function loadWorks(){try{works=JSON.parse(ls.get(KEY)||'[]')}catch(e){works=[]}}
 loadWorks();
 // Preset works visible to everyone (guests + admin) - loaded from data/preset-works.js
 let presetWorks=fworks();

 const save=()=>{if(!ls.set(KEY,JSON.stringify(works)))showToast(t('toast.storfull2'))};
 const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
 const list=el('div','works-list'),view=el('div','works-view'),form=el('form','work-form admin-only');
 view.hidden=true;body.append(list,view,form);
 form.innerHTML='<h2 class="about-h">Add a work</h2><input name="t" placeholder="Title" maxlength="80" required><select name="k"><option>Poem</option><option>Short story</option></select><textarea name="x" placeholder="Write it here..." required></textarea><div class="wf-btns"><button class="spec-btn">Save work</button><button type="button" class="spec-btn" id="wfCancel" hidden>Cancel edit</button></div>';
 // Filter buttons: Poem / Short story (visible to everyone)
 let curKind='Poem';
 const filterBtns=el('div','filter-buttons');
 const b1=el('button','filter-btn on','Poem');b1.type='button';
 const b2=el('button','filter-btn','Short story');b2.type='button';
 filterBtns.append(b1,b2);body.insertBefore(filterBtns,list);
 const setKind=k=>{curKind=k;b1.classList.toggle('on',k==='Poem');b2.classList.toggle('on',k==='Short story');drawList(k)};
 b1.addEventListener('click',()=>setKind('Poem'));
 b2.addEventListener('click',()=>setKind('Short story'));
 const heading=form.querySelector('h2'),cancel=form.querySelector('#wfCancel');
 function resetForm(){form.reset();delete form.dataset.editing;heading.textContent='Add a work';cancel.hidden=true}
 function back(){view.hidden=true;w.classList.remove('reading');body.scrollTop=0}
 // each poem / story opens in its own window
 function closeReaders(){document.querySelectorAll('.window.reader').forEach(r=>{closeWindow(r);r.remove();const i=windows.indexOf(r);if(i>=0)windows.splice(i,1)})}
 function drawList(filterKind){
  filterKind=filterKind||curKind;
  loadWorks();
  const allWorks=[...presetWorks,...works];
  list.textContent='';
  if(!allWorks.length){list.append(el('p','hint','No works yet'));return}
  // Filter by kind if specified
  const filtered = filterKind ? allWorks.filter(o=>o.k===filterKind) : allWorks;
  if(!filtered.length){list.append(el('p','hint','No works of this type yet'));return}
  filtered.forEach(o=>{
   const originalIdx=allWorks.indexOf(o);
   const b=el('button','work-card');b.type='button';
   const isPreset=originalIdx<presetWorks.length;
   const badge=isPreset?el('span','work-badge','✨ Preset'):null;
   b.append(el('span','work-kind',(o.k==='Poem'?'📖 ':'📚 ')+o.k),el('b','',o.t),el('span','work-ex',o.x.slice(0,110)+(o.x.length>110?'…':'')));
   if(badge)b.append(badge);
   // Use original index for onclick
   b.onclick=()=>show(originalIdx);list.append(b);
  });
 }
 function show(i){
  loadWorks();
  const allWorks=[...presetWorks,...works];
  const o=allWorks[i];if(!o)return;
  const id='work-'+i,isPreset=i<presetWorks.length,em=o.k==='Poem'?'📖':'📚';
  let win=document.getElementById(id);
  if(win&&win.dataset.sig!==o.t+'|'+o.k+'|'+o.x&&win.dataset.sig!==undefined){closeWindow(win);win.remove();const j=windows.indexOf(win);if(j>=0)windows.splice(j,1);win=null}
  if(!win){
   win=document.createElement('section');win.className='window reader';win.id=id;win.dataset.sig=o.t+'|'+o.k+'|'+o.x;
   win.innerHTML='<div class="titlebar"><span></span><span class="window-title"></span><div class="win-controls"><button class="minimize" title="Minimize"></button><button class="maximize" title="Maximize"></button><button class="close" title="Close"></button></div></div><div class="window-body"></div>';
   win.querySelector('.titlebar span').textContent=em;win.querySelector('.window-title').textContent=o.t;
   const wb=win.querySelector('.window-body');
   wb.append(el('h2','work-title',o.t),el('div','work-kind',em+' '+o.k),el('div','work-text',o.x));
   if(!isPreset){
    const actions=el('div','wf-btns admin-only');
    const ed=el('button','spec-btn','Edit');ed.type='button';
    ed.onclick=()=>{closeReaders();form.elements.t.value=o.t;form.elements.k.value=o.k;form.elements.x.value=o.x;form.dataset.editing=i;heading.textContent='Edit work';cancel.hidden=false;openWindow('creativehub');form.scrollIntoView()};
    const del=el('button','spec-btn','Delete');del.type='button';let dt=null;
    del.onclick=()=>{if(dt){loadWorks();works.splice(i-presetWorks.length,1);save();closeReaders();drawList(curKind);return}del.textContent='Click again to confirm';dt=setTimeout(()=>{dt=null;del.textContent='Delete'},3000)};
    actions.append(ed,del);wb.append(actions);
   }
   document.getElementById('desktop').appendChild(win);windows.push(win);setupWindow(win);
  }
  openWindow(id);
 }
 form.addEventListener('submit',e=>{
  e.preventDefault();const o={t:form.elements.t.value.trim(),k:form.elements.k.value,x:form.elements.x.value.trim()};if(!o.t||!o.x)return;
  loadWorks();
  const editIdx=parseInt(form.dataset.editing||'-1',10);
  if(editIdx>=0){
   const idx=editIdx-presetWorks.length;
   if(idx>=0)works[idx]=o;
  }else works.push(o);
  save();closeReaders();resetForm();drawList(curKind);showToast(t('toast.saved'));
 });
 cancel.addEventListener('click',resetForm);
 // Refresh list when window opens
 // refresh the list only when the window OPENS (redrawing on every press removed the card before the click finished)
 let wasOpen=false;
 new MutationObserver(()=>{const open=w.style.display==='flex';if(open&&!wasOpen)setKind('Poem');wasOpen=open}).observe(w,{attributes:true,attributeFilter:['style']});
 drawList('Poem');
 window._reloadWorks=()=>{presetWorks=fworks();closeReaders();drawList(curKind)};
})();

// ---- Contacts: display name + link
(function(){
 const fix=u=>{u=u.trim();if(!u)return '';if(!/^https?:\/\//i.test(u))u='https://'+u;try{const x=new URL(u);return /^https?:$/.test(x.protocol)?x.href:''}catch(e){return ''}};
 document.querySelectorAll('#specContacts dd').forEach(dd=>{
  const label=dd.previousElementSibling.textContent,key='sh:contact:'+label;
  const base=()=>({n:ftext('about',label+' name'),u:ftext('about',label+' link')});let d=base();try{d=Object.assign(d,JSON.parse(ls.get(key)||'{}'))}catch(e){}
  dd.removeAttribute('contenteditable');dd.className='contact-cell';dd.textContent='';
  const a=document.createElement('a'),ed=document.createElement('button'),f=document.createElement('form');
  a.className='contact-link';a.target='_blank';a.rel='noopener noreferrer';
  ed.className='contact-edit admin-only';ed.type='button';ed.textContent='✎';ed.title='Edit '+label;
  f.className='contact-form';f.hidden=true;
  f.innerHTML='<input name="n" placeholder="Display name, e.g. @shamira" maxlength="40"><input name="u" placeholder="Paste link"><button class="start-btn">Save</button>';
  const draw=()=>{
   const u=fix(d.u);
   if(u){a.href=u;a.textContent=d.n||label}else{a.removeAttribute('href');a.textContent='Not added yet'}
  };
  ed.onclick=()=>{f.hidden=!f.hidden;f.elements.n.value=d.n;f.elements.u.value=d.u};
  f.onsubmit=e=>{e.preventDefault();d={n:f.elements.n.value.trim(),u:f.elements.u.value.trim()};if(d.u&&!fix(d.u)){showToast('That link is not valid');return}ls.set(key,JSON.stringify(d));f.hidden=true;draw()};
  dd.append(a,ed,f);draw();dd._reload=()=>{d=base();try{d=Object.assign(d,JSON.parse(ls.get(key)||'{}'))}catch(e){}draw()};
 });
})();


// ---- polish: keep windows on screen, Esc closes the front window
function clampWindow(w){if(w.style.display!=='flex'||w.dataset.max==='1'||w.style.transform!=='none')return;const L=parseFloat(w.style.left)||0,T=parseFloat(w.style.top)||0;w.style.left=Math.max(0,Math.min(innerWidth-w.offsetWidth,L))+'px';w.style.top=Math.max(0,Math.min(innerHeight-w.offsetHeight-70,T))+'px'}
addEventListener('resize',()=>document.querySelectorAll('.window').forEach(clampWindow));
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||document.getElementById('lightbox').classList.contains('show'))return;if(document.activeElement&&document.activeElement.isContentEditable)return;const f=document.querySelector('.window.focused');if(f)closeWindow(f)});


// ---- picture details window: click any category picture -> description opens in its own window
(function(){
 const win=document.getElementById('picinfo');if(!win)return;
 const img=win.querySelector('.picinfo-img'),vid=win.querySelector('.picinfo-vid'),icon=win.querySelector('.titlebar span'),wtitle=win.querySelector('.window-title'),VIDRE=/\.(mp4|webm|mov|m4v)$/i,title=document.getElementById('picTitle'),cat=document.getElementById('picCat'),desc=document.getElementById('picDesc');
 let key=null,chg=null,def='';
 const fileDesc=(url,o)=>{try{if(o.file)return fdesc('_special',o.file);const m=url.match(/^media\/([^/]+)\/(.+)$/);return m?fdesc(decodeURIComponent(m[1]),decodeURIComponent(m[2])):''}catch(e){return ''}};
const chBtn=document.getElementById('picChange');
 chBtn.addEventListener('click',()=>{if(chg){closeWindow(win);chg()}});
 const nice=s=>s.replace(/[-_]+/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
 function fill(){const adm=!!session.admin;desc.contentEditable=adm;if(!key)return;const v=ls.get(key)||def;
  if(v){desc.textContent=v;desc.classList.remove('ph')}else{desc.textContent=adm?'Click to add a description...':'No description yet.';desc.classList.add('ph')}}
 window._openPic=function(url,folder,host,o){o=o||{};
  const w=host&&host.closest?host.closest('.window'):null,wt=w&&w.querySelector('.window-title');
  const isVid=VIDRE.test(decodeURIComponent(url.split('?')[0]));
  vid.pause();img.hidden=isVid;vid.hidden=!isVid;
  if(isVid){vid.src=url;img.removeAttribute('src')}else{vid.removeAttribute('src');vid.load();img.src=url}
  icon.textContent=isVid?'🎬':'🖼️';wtitle.textContent=isVid?'Video details':'Picture details';
  const tk=document.querySelector('.task-app[data-win="picinfo"]');if(tk){tk.querySelector('span').textContent=icon.textContent;tk.querySelector('em').textContent=wtitle.textContent;tk.title=wtitle.textContent}
  chBtn.textContent=isVid?'Change video':'Change photo';
  key=o.key||'sh:picdesc:'+url;def=fileDesc(url,o);chg=o.change||null;chBtn.classList.toggle('no-change',!chg);
  title.textContent=o.title||(wt?wt.textContent:nice(folder||(isVid?'Video':'Picture')));
  cat.textContent=o.name||nice(decodeURIComponent(url.split('/').pop()).replace(/\.[^.]+$/,''));
  fill();openWindow('picinfo');
 };
 img.addEventListener('click',()=>{const m=window._memMedia;if(m)m.openLb(img.src)});
 desc.addEventListener('focus',()=>{if(desc.classList.contains('ph')&&session.admin){desc.textContent='';desc.classList.remove('ph')}});
 desc.addEventListener('input',()=>{if(!key||!session.admin)return;const v=desc.textContent.trim();if(v){if(!ls.set(key,desc.textContent))showToast(t('toast.storfull'))}else ls.del(key)});
 desc.addEventListener('blur',()=>{if(!desc.textContent.trim())fill()});
 new MutationObserver(fill).observe(document.body,{attributes:true,attributeFilter:['class']});
})();
