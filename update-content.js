// Builds / refreshes data/<lang>/content.js (en, tl, zh) - the text of every editable box on the site.
// Text you already wrote is KEPT. Run by update-media.bat, or:  node update-content.js
const fs=require('fs'),path=require('path'),vm=require('vm');
const read=f=>{try{return fs.readFileSync(path.join(__dirname,f),'utf8')}catch(e){return ''}};
const LANGS=['en','tl','zh']; // one data folder per language: data/en, data/tl, data/zh
const oldFor=L=>{const sb={window:{}};try{vm.runInNewContext(read('data/'+L+'/content.js'),sb)}catch(e){}return sb.window.CONTENT||{}};
const html=read('index.html');
const un=s=>s.replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').trim();
const q=s=>JSON.stringify(s==null?'':s);
const blank=v=>/^Click to (edit|write)/.test(v)?'':v;
const attr=(s,n)=>{const m=s.match(new RegExp(n+'="([^"]*)"'));return m?un(m[1]):null};
const groups=[]; // {id,title,note,fields:[[label,default]],names?:true}

// 1) windows written in index.html
const secRe=/<section class="window[^"]*" id="([^"]+)"[^>]*>([\s\S]*?)\n  <\/section>/g;let m;
while((m=secRe.exec(html))){
  const id=m[1],body=m[2],t=(body.match(/class="window-title"[^>]*>([^<]*)</)||[])[1]||id;
  const re=/<dt>([^<]*)<\/dt>|<p[^>]*contenteditable="true"[^>]*>([^<]*)<\/p>|<dd[^>]*contenteditable="true"[^>]*>([^<]*)<\/dd>|<li><span[^>]*>([^<]*)<\/span><span class="val" contenteditable="true">([^<]*)</g;
  let r,dt='',fields=[];
  while((r=re.exec(body))){
    if(r[1]!==undefined)dt=un(r[1]);
    else if(r[2]!==undefined)fields.push(['Intro',blank(un(r[2]))]);
    else if(r[3]!==undefined)fields.push([dt,blank(un(r[3]))]);
    else if(r[4]!==undefined)fields.push([un(r[4]),blank(un(r[5]))]);
  }
  if(id==='about')fields=fields.flatMap(([l])=>[[l+' name',''],[l+' link','']]); // contacts have a display name and a link
  if(fields.length)groups.push({id,title:un(t),note:/^un-/.test(id)?'Unwind':'',fields});
}
// 2) windows the page builds from the chips (hobbies, favorites, skills, dislikes, people)
const chipRe=/<button class="chip chip-link"([^>]*)>([^<]*)<\/button>/g;let gi=0,pi=0;
while((m=chipRe.exec(html))){
  const a=m[1],title=un(m[2]);const hs=[...html.slice(0,m.index).matchAll(/<h2 class="about-h"[^>]*>([^<]*)<\/h2>/g)];const sec=hs.length?un(hs[hs.length-1][1]).replace(/^[^A-Za-z]+/,''):'';
  if(/data-gen=/.test(a)){
    const id=attr(a,'data-id')||('gen-'+(gi++));
    const rows=attr(a,'data-rows')?attr(a,'data-rows').split('|'):(attr(a,'data-kind')==='dislike'?['Why not','What could change my mind']:['Why I love it','Favorite moment']);
    const pre=attr(a,'data-prefill');
    groups.push({id,title,note:sec,fields:[['Intro','']].concat(rows.map((r,j)=>[r,j===0&&pre?pre:'']))});
  }else if(/data-people=/.test(a)){
    groups.push({id:'ppl-'+(pi++),title,note:'People list',names:true,fields:[]});
  }
}
for(const L of LANGS){
const OLD=oldFor(L);
let out=`/* ==========================================================
   PAGE TEXT
   The words inside every box you can click and edit
   (About Me contacts, Hobbies, Favorites, Skills, Dislikes,
   Unwind, Memories, and the people lists).

   Example:   "Favorite song": "Dynamite",

   Rules
   - Type your text between the 2nd pair of quotes.
   - Keep the comma at the end of the line.
   - New line = \\n        Quote mark = \\"
   - Leave "" (empty) if you have nothing to write yet.
   - Contacts: give a display name and a link, like
        "Instagram name": "@shamira",
        "Instagram link": "instagram.com/shamira",
   - People lists: put names in the brackets, like
        "Names": ["Anna", "Ben", "Carla"],

   Save the file, then refresh the page.

   Note: text typed on the page (as admin) wins over this
   file. Use Admin > "Reset all saved data" to go back to
   this file.
   ========================================================== */
window.CONTENT = {
`;
for(const g of groups){
  const old=OLD[g.id]||{};
  out+=`\n  // ---------- ${g.title.toUpperCase()}${g.note?'  ('+g.note+')':''} ----------\n  ${q(g.id)}: {\n`;
  if(g.names){const n=Array.isArray(old.Names)?old.Names:[];out+=`    "Names": ${JSON.stringify(n)},\n`}
  const seen=new Set();
  for(const [l,d] of g.fields){seen.add(l);const v=old[l]!==undefined&&old[l]!==''?old[l]:d;out+=`    ${q(l)}: ${q(v)},\n`}
  for(const l of Object.keys(old))if(!g.names&&!seen.has(l)&&old[l])out+=`    ${q(l)}: ${q(old[l])},\n`;
  out+='  },\n';
}
out+='};\n';
if(L!=='en')out='// '+L.toUpperCase()+' data - translate by hand (not auto-translated). A blank "" falls back to English.\n'+out;
fs.mkdirSync(path.join(__dirname,'data',L),{recursive:true});
fs.writeFileSync(path.join(__dirname,'data',L,'content.js'),out,'utf8');
console.log('data/'+L+'/content.js updated ('+groups.length+' windows)');
}
