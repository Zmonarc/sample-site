const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v);return true}catch(e){return false}},del:k=>{try{localStorage.removeItem(k)}catch(e){}}};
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
function openWindow(id){const el=document.getElementById(id);if(!el)return;if(!el.dataset.placed&&el.dataset.max!=='1'){const n=cascade++%7*26-78;el.style.left='calc(50% + '+n+'px)';el.style.top='calc(46% + '+n+'px)';el.dataset.placed='1'}el.style.display='flex';el.classList.add('active');el.style.zIndex=++topZ;addTask(el);updateTasks();document.getElementById('startMenu').classList.remove('show')}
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
document.querySelectorAll('.window').forEach(win=>{
 win.addEventListener('pointerdown',()=>{win.style.zIndex=++topZ;updateTasks()});
 win.querySelector('.close').addEventListener('click',()=>closeWindow(win));
 win.querySelector('.minimize').addEventListener('click',()=>minimizeWindow(win));
 win.querySelector('.titlebar').addEventListener('dblclick',e=>{if(e.target.tagName!=='BUTTON')win.querySelector('.maximize').click()});
 win.querySelector('.maximize').addEventListener('click',()=>{if(win.dataset.max==='1'){win.style.width='';win.style.height='';win.style.left='50%';win.style.top='46%';win.style.transform='translate(-50%,-50%)';win.dataset.max='0'}else{win.style.left='12px';win.style.top='12px';win.style.transform='none';win.style.width='calc(100% - 24px)';win.style.height='calc(100% - 86px)';win.dataset.max='1'}});
 const bar=win.querySelector('.titlebar');let drag=null;
 bar.addEventListener('pointerdown',e=>{if(e.target.tagName==='BUTTON')return;const r=win.getBoundingClientRect();drag={x:e.clientX-r.left,y:e.clientY-r.top};bar.setPointerCapture(e.pointerId)});
 bar.addEventListener('pointermove',e=>{if(!drag)return;win.style.left=Math.max(0,Math.min(innerWidth-win.offsetWidth,e.clientX-drag.x))+'px';win.style.top=Math.max(0,Math.min(innerHeight-75,e.clientY-drag.y))+'px';win.style.transform='none'});
 bar.addEventListener('pointerup',()=>drag=null);bar.addEventListener('pointercancel',()=>drag=null);
});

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
 document.querySelector('#welcome .window-body h1').textContent='Welcome, '+shown+'!';
 document.getElementById('userName').textContent=shown;
 document.body.classList.toggle('is-admin',session.admin);setEdit(session.admin);if(!session.admin){const a=document.getElementById('adminwin');if(a&&a.style.display==='flex')closeWindow(a)}
 document.getElementById('userRole').textContent=session.admin?'Administrator':'Standard account';
 document.getElementById('userAvatar').textContent=session.admin?'🛡️':'🌸';
 document.getElementById('adminBtn').textContent=session.admin?'👤 Exit admin':'🛡️ Login as admin';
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
 (navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(()=>showToast('Copied'),()=>showToast('Copy not available'));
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
 p.addEventListener('click',()=>{if(session.admin)inp.click()});
 inp.addEventListener('change',()=>{const f=inp.files[0];if(f)readImg(f,420,d=>{show(d);if(!ls.set(key,d))showToast('Storage full, photo not saved')})});
});

// ---- save edits
document.querySelectorAll('.window').forEach(w=>{
 w.querySelectorAll('[contenteditable],textarea').forEach((e,i)=>{
  const k='sh:'+w.id+':'+i,v=ls.get(k),ta=e.tagName==='TEXTAREA';
  if(v!==null){if(ta)e.value=v;else{e.textContent=v;e.classList.remove('ph')}}
  e.addEventListener('input',()=>ls.set(k,ta?e.value:e.textContent));
  e.addEventListener('blur',()=>{if(!ta&&e.classList.contains('ph'))ls.del(k)});
 });
});

// ---- settings: lite mode, theme, petals
const SET=Object.assign({lite:(navigator.hardwareConcurrency||4)<=2||(navigator.deviceMemory||4)<=2,theme:'rose',petals:true},JSON.parse(ls.get('sh:settings')||'{}'));
function applySettings(){
 document.body.classList.toggle('lite',SET.lite);document.body.dataset.theme=SET.theme;
 document.getElementById('setLite').textContent='Lite mode: '+(SET.lite?'On':'Off');
 document.getElementById('setPetals').textContent='Falling petals: '+(SET.petals&&!SET.lite?'On':'Off'+(SET.lite?' (needs Lite mode off)':''));
 let L=document.getElementById('petalLayer');if(L)L.remove();
 if(SET.petals&&!SET.lite){L=document.createElement('div');L.id='petalLayer';
  for(let i=0;i<12;i++){const p=document.createElement('span');p.textContent=SET.theme==='student'?['✏️','📝','📚'][i%3]:'🌸';p.style.cssText='left:'+Math.random()*100+'%;font-size:'+(14+Math.random()*14)+'px;animation-duration:'+(9+Math.random()*9)+'s;animation-delay:-'+Math.random()*12+'s';L.appendChild(p)}
  document.getElementById('desktop').prepend(L)}
 ls.set('sh:settings',JSON.stringify(SET));
}
document.getElementById('setLite').addEventListener('click',()=>{SET.lite=!SET.lite;applySettings()});
document.getElementById('setPetals').addEventListener('click',()=>{SET.petals=!SET.petals;applySettings()});
document.querySelectorAll('[data-theme]').forEach(b=>b.addEventListener('click',()=>{SET.theme=b.dataset.theme;applySettings()}));
applySettings();

// ---- admin tools
document.getElementById('adminExport').addEventListener('click',()=>{
 const o={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('sh:'))o[k]=localStorage.getItem(k)}}catch(e){}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(o,null,1)],{type:'application/json'}));a.download='shamira-data.json';a.click();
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
 box.addEventListener('click',e=>{if(session.admin&&e.target!==inp)inp.click()});
 inp.addEventListener('change',()=>{const f=inp.files[0];if(f)readImg(f,700,d=>{img.src=d;box.classList.add('has');if(!ls.set(key,d))showToast('Storage full, photo not saved')})});
 w.querySelector('h1').after(box);
});
document.querySelector('.about-photo').addEventListener('click',e=>{if(!session.admin)e.preventDefault()});

// ---- editing is admin-only (Notes stays open)
function setEdit(on){
 document.querySelectorAll('[contenteditable]').forEach(e=>{
  e.contentEditable=on;
  if(!on&&e.textContent!=='Nothing here yet'&&(e.classList.contains('ph')||/^Click to (edit|write)/.test(e.textContent))){e.dataset.ph=e.textContent;e.textContent='Nothing here yet';e.classList.add('ph')}
  else if(on&&e.dataset.ph&&e.textContent==='Nothing here yet')e.textContent=e.dataset.ph;
 });
 document.querySelectorAll('textarea').forEach(t=>{t.readOnly=!on&&!t.closest('#notes')});
 const ab=document.querySelector('.about-photo-fallback small');if(ab)ab.textContent=on?'Click to add photo':'No photo yet';
 const pp=document.querySelector('#pictures-app > p');if(pp)pp.textContent=on?'Click a slot to add a photo':'Photos are added by the admin';
}
setEdit(session.admin);

// ---- names lists
document.querySelectorAll('.window[id^="ppl-"]').forEach(w=>{
 const box=w.querySelector('.names'),key='sh:names:'+w.id;let a=[];try{a=JSON.parse(ls.get(key)||'[]')}catch(e){}
 const draw=()=>{
  box.textContent='';
  if(!a.length){const p=document.createElement('p');p.className='hint';p.textContent='No names yet';box.append(p);return}
  const c=document.createElement('div');c.className='chips';
  a.forEach((n,i)=>{const s=document.createElement('span');s.className='chip';s.textContent=n;
   const x=document.createElement('button');x.className='name-x';x.textContent='×';x.title='Remove';
   x.onclick=()=>{a.splice(i,1);ls.set(key,JSON.stringify(a));draw()};s.append(x);c.append(s)});
  box.append(c);
 };
 draw();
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
 lb.addEventListener('click',closeLb);document.addEventListener('keydown',e=>{if(e.key==='Escape')closeLb()});
 const src=(f,n)=>'media/'+encodeURIComponent(f)+'/'+encodeURIComponent(n);
 function group(box,title,cls,nodes){
  if(!nodes.length)return;
  const h=document.createElement('h2');h.className='about-h';h.textContent=title;
  const g=document.createElement('div');g.className='media '+cls;nodes.forEach(n=>g.appendChild(n));
  box.append(h,g);
 }
 function build(box,folder){
  const files=M[folder]||[],vids=files.filter(n=>VID.test(n)),imgs=files.filter(n=>IMG.test(n));
  if(!files.length){const p=document.createElement('p');p.className='hint admin-only';p.textContent='Put photos and videos in media/'+folder+' then run update-media.bat';box.appendChild(p);return}
  group(box,'🎬 Videos','vids',vids.map(n=>{
   const v=document.createElement('video');v.controls=true;v.preload='metadata';v.src=src(folder,n);v.title=n;
   v.addEventListener('play',()=>document.querySelectorAll('video').forEach(o=>{if(o!==v)o.pause()}));return v}));
  group(box,'🖼️ Photos','imgs',imgs.map(n=>{
   const i=document.createElement('img');i.loading='lazy';i.alt=n;i.src=src(folder,n);
   i.addEventListener('click',()=>{lb.firstChild.src=i.src;lb.classList.add('show')});return i}));
 }
 document.querySelectorAll('.window').forEach(w=>{
  const f=w.dataset.folder;if(!f)return;
  build(w.querySelector('.window-body'),f);
 });
 const pa=document.getElementById('pictures-app');if(pa)build(pa,'photos');
})();

// ---- My Writings: list of works
(function(){
 const w=document.getElementById('creativehub'),body=w.querySelector('.window-body'),KEY='sh:works';
 let works=[],editing=null;try{works=JSON.parse(ls.get(KEY)||'[]')}catch(e){}
 const save=()=>{if(!ls.set(KEY,JSON.stringify(works)))showToast('Storage full, not saved')};
 const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
 const list=el('div','works-list'),view=el('div','works-view'),form=el('form','work-form admin-only');
 view.hidden=true;body.append(list,view,form);
 form.innerHTML='<h2 class="about-h">Add a work</h2><input name="t" placeholder="Title" maxlength="80" required><select name="k"><option>Poem</option><option>Short story</option></select><textarea name="x" placeholder="Write it here..." required></textarea><div class="wf-btns"><button class="spec-btn">Save work</button><button type="button" class="spec-btn" id="wfCancel" hidden>Cancel edit</button></div>';
 const heading=form.querySelector('h2'),cancel=form.querySelector('#wfCancel');
 function resetForm(){form.reset();editing=null;heading.textContent='Add a work';cancel.hidden=true}
 function back(){view.hidden=true;w.classList.remove('reading');body.scrollTop=0}
 function drawList(){
  list.textContent='';
  if(!works.length){list.append(el('p','hint','No works yet'));return}
  works.forEach((o,i)=>{
   const b=el('button','work-card');b.type='button';
   b.append(el('span','work-kind',(o.k==='Poem'?'📖 ':'📚 ')+o.k),el('b','',o.t),el('span','work-ex',o.x.slice(0,110)+(o.x.length>110?'…':'')));
   b.onclick=()=>show(i);list.append(b);
  });
 }
 function show(i){
  const o=works[i];view.textContent='';
  const bk=el('button','spec-btn','← Back to list');bk.type='button';bk.onclick=back;
  const ed=el('button','spec-btn','Edit');ed.type='button';
  ed.onclick=()=>{back();form.elements.t.value=o.t;form.elements.k.value=o.k;form.elements.x.value=o.x;editing=i;heading.textContent='Edit work';cancel.hidden=false;form.scrollIntoView()};
  const del=el('button','spec-btn','Delete');del.type='button';let dt=null;
  del.onclick=()=>{if(dt){works.splice(i,1);save();drawList();back();return}del.textContent='Click again to confirm';dt=setTimeout(()=>{dt=null;del.textContent='Delete'},3000)};
  const act=el('div','wf-btns admin-only');act.append(ed,del);
  view.append(bk,el('h2','work-title',o.t),el('div','work-kind',(o.k==='Poem'?'📖 ':'📚 ')+o.k),el('div','work-text',o.x),act);
  view.hidden=false;w.classList.add('reading');body.scrollTop=0;
 }
 form.addEventListener('submit',e=>{
  e.preventDefault();const o={t:form.elements.t.value.trim(),k:form.elements.k.value,x:form.elements.x.value.trim()};if(!o.t||!o.x)return;
  if(editing!==null)works[editing]=o;else works.push(o);
  save();resetForm();drawList();showToast('Saved');
 });
 cancel.addEventListener('click',resetForm);
 drawList();
})();

// ---- Contacts: display name + link
(function(){
 const fix=u=>{u=u.trim();if(!u)return '';if(!/^https?:\/\//i.test(u))u='https://'+u;try{const x=new URL(u);return /^https?:$/.test(x.protocol)?x.href:''}catch(e){return ''}};
 document.querySelectorAll('#specContacts dd').forEach(dd=>{
  const label=dd.previousElementSibling.textContent,key='sh:contact:'+label;
  let d={n:'',u:''};try{d=Object.assign(d,JSON.parse(ls.get(key)||'{}'))}catch(e){}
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
  dd.append(a,ed,f);draw();
 });
})();
