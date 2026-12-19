// Builds / refreshes data/<lang>/descriptions.js (en, tl, zh) from media.js and index.html.
// Existing descriptions are KEPT; new pictures get an empty "" line to fill in.
// Run automatically by update-media.bat (or:  node update-descriptions.js)
const fs=require('fs'),path=require('path'),vm=require('vm');
const read=f=>{try{return fs.readFileSync(path.join(__dirname,f),'utf8')}catch(e){return ''}};
const load=(f,name)=>{const sb={window:{}};try{vm.runInNewContext(read(f),sb)}catch(e){}return sb.window[name]||{}};
const MEDIA=load('media.js','MEDIA');
const LANGS=['en','tl','zh']; // one data folder per language: data/en, data/tl, data/zh
const IMG=/\.(jpe?g|png|gif|webp)$/i;
const nice=s=>s.replace(/[-_]+/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
const q=s=>JSON.stringify(s==null?'':s);
const html=read('index.html');
const winIds=[...html.matchAll(/<section class="window[^"]*" id="([^"]+)"/g)].map(m=>m[1])
  .filter(id=>['welcome','circle','creativehub','unwind'].includes(id)||/^(un-|gen-|ppl-|fav-|skl-)/.test(id));
const titleOf=id=>{const m=html.match(new RegExp('id="'+id+'"[\\s\\S]*?class="window-title"[^>]*>([^<]*)<'));return m?m[1].trim().replace(/&amp;/g,'&'):id};
for(const L of LANGS){
const OLD=load('data/'+L+'/descriptions.js','DESCRIPTIONS');
const oldSp=OLD._special||{};
let out=`/* ==========================================================
   PICTURE DESCRIPTIONS
   Text shown when someone clicks a picture.

   Example:   "sunset.jpg": "Sunset at the beach.",

   Rules
   - Type your text between the 2nd pair of quotes.
   - Keep the comma at the end of the line.
   - New line = \\n        Quote mark = \\"

   Save the file, then refresh the page.

   New pictures? Put them in media/<folder> and run
   update-media.bat - it adds a blank line here for you
   and keeps everything you already wrote.

   Note: text typed on the page (as admin) wins over this
   file. Clear it on the page to use this file again.
   ========================================================== */
window.DESCRIPTIONS = {
`;
const folders=Object.keys(MEDIA).sort();
for(const f of folders){
  const files=(MEDIA[f]||[]).filter(n=>IMG.test(n));
  const old=OLD[f]||{};
  const keys=[...files];
  for(const k of Object.keys(old)) if(!keys.includes(k)&&old[k])keys.push(k); // keep written text of removed files
  out+=`\n  // ---------- ${nice(f).toUpperCase()}  (folder: media/${f}) ----------\n  ${q(f)}: {\n`;
  if(!keys.length)out+=`    // (no pictures yet)\n`;
  for(const k of keys)out+=`    ${q(k)}: ${q(old[k])},\n`;
  out+='  },\n';
}
out+=`\n  // ---------- OTHER PHOTOS  (uploaded on the page, not in a folder) ----------\n  "_special": {\n`;
out+=`    ${q('about')}: ${q(oldSp['about'])},   // About Me - profile photo\n`;
for(let i=1;i<=6;i++)out+=`    ${q('slot-'+i)}: ${q(oldSp['slot-'+i])},   // Photos window - picture ${i}\n`;
for(const id of winIds)out+=`    ${q('window-'+id)}: ${q(oldSp['window-'+id])},   // ${titleOf(id)} window - top photo\n`;
out+='  },\n};\n';
if(L!=='en')out='// '+L.toUpperCase()+' data - translate by hand (not auto-translated). A blank "" falls back to English.\n'+out;
fs.mkdirSync(path.join(__dirname,'data',L),{recursive:true});
fs.writeFileSync(path.join(__dirname,'data',L,'descriptions.js'),out,'utf8');
console.log('data/'+L+'/descriptions.js updated');
}
