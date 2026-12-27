// Print a standalone, offline class and controls reference. The optional last
// argument is a directory of numbered film stills from the 3D art tour.
// Usage: node guide.mjs guide.html [stills]
import { readFileSync,writeFileSync } from 'node:fs';
import { dirname,join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chapters } from '../../src/data/guide3d.js';
import { ROSTER } from '../../src/preview-3d/classes.js';
import { moves,conditions } from '../../src/preview-3d/combos.js';
import { MANUAL_COMBO_MS,prize } from '../../src/data/comboRewards.js';
import { AWAKENINGS,COMBO_TICKS } from '../../src/data/awakenings.js';
import { TICK_MS } from '../../src/config.js';
import { sequenceSkills } from '../../src/preview-3d/awakening/timeline.js';
import { practiceCondition,practiceReward } from '../../src/preview-3d/awakening/practice.js';

const root=join(dirname(fileURLToPath(import.meta.url)),'..','..');
const [output,stills]=process.argv.slice(2);
const data=(path,type='image/webp')=>'data:'+type+';base64,'+readFileSync(path,'base64');
const image=path=>data(join(root,path));
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const names={
  camera:['01','Kampong Glam'],skills:['07','Sniper at the practice target'],world:['03','Mayflower MRT and Sheng Siong'],
  class:['04','Bus Captain'],arena:['08','Samurai'],party:['12','Knight and Sniper against a Mangrove Hydra'],
};
const url='http://127.0.0.1:8273';
const link=(title,path)=>`<a class="go" target="_blank" rel="noopener noreferrer" href="${url}/${esc(path)}">${esc(title)}<span aria-hidden="true"> ↗</span></a>`;
const title=(id,text)=>`<h2 id="${id}">${esc(text)}</h2>`;
const rows=chapters.map(({id,name,title:heading,rows},i)=>{
  const [shot,alt]=names[id];
  const photo=stills?data(join(stills,shot+'.jpg'),'image/jpeg'):i===0?image('preview-3d/opening.webp'):'';
  const place=id==='arena'||id==='party'?'gallery-3d/#match='+id:id==='class'?'preview-3d/':null;
  return `<section id="${id}" class="chapter">
    <div class="intro"><p class="over">0${i+1} &nbsp;·&nbsp; ${esc(name)}</p>
    <h2>${esc(heading)}</h2>
    ${photo?`<img src="${photo}" width="1536" height="864" alt="${alt}" loading="${i?'lazy':'eager'}">`:''}
    ${place?link(id==='class'?'Open practice':id==='arena'?'Play a local match':'Choose a boss',place):''}</div>
    <div class="notes">${rows.map(([label,text])=>`<div><h3>${esc(label)}</h3><p>${esc(text)}</p></div>`).join('')}</div>
  </section>`;
}).join('');

const reward=(kind,rank)=>esc(prize(kind==='special'?'focus':kind,rank).text);
const clean=s=>s.replaceAll('_',' ');
const classes=ROSTER.slice().sort((a,b)=>a.name.localeCompare(b.name,'en')).map(job=>{
  const gallery='gallery-3d/#piece=class/'+job.id;
  const trial='preview-3d/?class='+job.id+'&practice=1';
  const step=s=>`<kbd>${s.slot}</kbd> ${esc(s.name)}`;
  const pick=k=>step(job.skills.find(s=>s.code===k));
  const skills=job.skills.map(s=>{
    const kind=s.kind==='passive'?'Always active':s.costSP+' SP · '+Number(s.cooldown.toFixed(2))+'s cooldown'+(s.cast?' · '+Number(s.cast.toFixed(2))+'s cast':'');
    return `<article><h4>${step(s)}</h4><small>${kind}</small><p>${esc(s.desc)}</p>
    ${link('Watch move',gallery+'&action='+s.id)}</article>`;
  }).join('');
  const combos=moves[job.id].map(r=>`<article><h4>${[...r[0]].map(pick).join(' → ')}</h4>
    <small>${reward(r[1],0)}</small>${[2,6].map(n=>`<p><b>${pick(r[n])} · ${esc(r[n+1])}</b><br>
      ${reward(r[n+2],1)}. Finish ${esc(conditions[r[n+3]])} for ${reward(r[n+2],2)}.</p>`).join('')}</article>`).join('');
  const paths=AWAKENINGS[job.id].map(path=>{
    const route=sequenceSkills(path).map(a=>step(job.skills.find(s=>s.id===a.id)));
    return `<article><h4>${esc(path.name)}</h4><p>${esc(path.talent)}</p>
      <p>${route[0]} → ${route[1]} within ${COMBO_TICKS*TICK_MS/1000}s</p>
      <p><b>${esc(path.finisher)}</b> · ${esc(path.effect)}</p>
      <p>${esc(practiceCondition(path))} · ${esc(practiceReward(path))}</p>
      <p><b>Amplify with ${route[2]}</b> · ${esc(path.enhancedEffect)}</p>
      ${link('Watch sequence',gallery+'&action=path/'+path.path)}
      ${link('Try path',trial+'&path='+path.path)}</article>`;
  }).join('');
  return `<details class="job" id="ref-${job.id}" data-style="${esc(job.style)}">
    <summary><img width="62" height="62" alt="" loading="lazy" src="${image('assets/creatures/hero/'+job.id+'.webp')}">
      <span><b>${esc(job.name)}</b><small>${esc(clean(job.weapon))} · ${esc(job.style)}</small></span></summary>
    <div class="inside">
      <p>${esc(job.desc)}</p>${link('Try '+job.name,trial)}${link('Open gallery',gallery)}
      <h3>Skills in practice</h3><div class="cards">${skills}</div>
      <h3>Combos</h3><p>Play the opening pair, then pick either ending within ${MANUAL_COMBO_MS/1000} seconds.</p>
      <div class="cards">${combos}</div>
      <h3>Awakening paths</h3><div class="cards">${paths}</div>
    </div></details>`;
}).join('');
const styles=[...new Set(ROSTER.map(j=>j.style))].sort();
const html=`<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>A-Worthy Adventure · 3D player guide</title>
<style>
@font-face{font-family:Nunito;font-weight:200 1000;src:url(${data(join(root,'assets/fonts/nunito-latin-wght-normal.woff2'),'font/woff2')})}
*{box-sizing:border-box}html{scroll-padding:18px}body{margin:0;background:#fff7e8;color:#142e38;font:650 18px/1.45 Nunito,sans-serif}
header{background:linear-gradient(110deg,#153940,#1c5b5b);color:#fff7dd}header div,main,footer{max-width:1190px;margin:auto;padding:26px clamp(16px,4vw,52px)}
h1,h2,h3,h4,summary,b{font-weight:1000}h1,h2,h3,h4,p{margin:0}h1{font-size:clamp(2.26rem,5vw,4.5rem);line-height:1.05;letter-spacing:-.037em}
h2{font-size:clamp(1.74rem,3vw,2.56rem);line-height:1.13;letter-spacing:-.025em;margin:0 0 .42em}
h3{font-size:1.23em;color:#155652}h4{font-size:1.07em}
.over{font-size:.86em;letter-spacing:.112em;text-transform:uppercase;font-weight:1000;color:#8b4d1d;margin-bottom:6px}
header .over{color:#f8cf7b}header p:not(.over){max-width:50em;margin:12px 0;color:#e4faed}
a{color:inherit;text-decoration-thickness:2px;text-underline-offset:.19em}
nav{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:24px 0 0}
nav a,.go{display:inline-block;padding:.43em .78em;border:2px solid #143038;background:#fbf1d9;border-radius:15px;line-height:1.25;color:#16313a;text-decoration:none;font-weight:950}
nav a:first-child,nav a:last-child{background:#ffd78c}.go{font-size:1rem;margin:9px 4px 0 0;background:#b4ebd1}a:hover,summary:hover{filter:brightness(.95)}
:focus-visible{outline:4px solid #ea8129;outline-offset:2px}
.chapter{display:grid;grid-template-columns:1fr 1.22fr;gap:clamp(18px,4vw,52px);align-items:start;border-top:2px solid #deceb0;padding:38px 0}
.intro{position:sticky;top:20px}.intro img{display:block;max-width:100%;height:auto;border:2px solid #16313a;border-radius:22px}
.notes div+div{margin-top:1.06em}.intro h2{max-width:19ch}
#start{padding-bottom:29px}#start p{max-width:72ch;margin:.5em 0}
code,kbd{padding:.1em .38em;background:#e6e9da;border-radius:.33em;font-size:.94em}
kbd{background:#204c50;color:#fff0ce;font-family:inherit;font-weight:1000;white-space:nowrap}
#classes{margin:0 0 .42em}
.find{display:flex;gap:10px;align-items:center;padding:14px 0;flex-wrap:wrap;position:sticky;top:0;background:#fff7e8;z-index:1}
input,select,button{padding:.53em .7em;background:#fffdf6;color:#16313a;font:800 .95em Nunito,sans-serif;border:2px solid #204851;border-radius:13px}button{cursor:pointer}
input{min-width:10em;flex:1}output{font-weight:900}
.job{border:2px solid #adbfac;background:#fffdf7;border-radius:18px;overflow:hidden;margin-bottom:10px;scroll-margin-top:74px}
.job[open]{border-color:#204851}summary{cursor:pointer;display:flex;align-items:center;gap:14px;padding:7px 15px;list-style:none;background:#fffdf7}
summary::-webkit-details-marker{display:none}summary img{object-fit:contain}summary b{font-size:1.16em}summary::after{content:'+';margin-left:auto;font-size:1.62em}
.job[open] summary{background:#ecf6e9}.job[open] summary::after{content:'−'}
small{display:block;font-weight:800;color:#426263;font-size:.9rem}
.inside{padding:16px}.inside>h3{margin:19px 0 5px}.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),1fr));gap:12px;margin-top:10px}
article{background:#faf0dc;padding:15px;border-radius:13px}article p{margin-top:.48em}
footer{border-top:2px solid #deceb0;padding-bottom:46px}
[hidden]{display:none!important}
@media(max-width:760px){.chapter{grid-template-columns:1fr}.intro,.find{position:static}.intro h2{max-width:100%}.job{scroll-margin-top:2px}body{font-size:17px}}
@media print{body{font-size:11pt;background:white}header{background:transparent;color:#16313a}header .over,header p:not(.over){color:inherit}
nav,.find,.go,footer,.job:not([open]){display:none}.chapter,.cards{display:block}.intro{position:static}.intro img{width:72mm;margin:0 auto 1em}
article,.notes div,summary{break-inside:avoid}.chapter,.job{break-before:page}}
</style></head>
<body>
<header id="top"><div>
  <p class="over">A-Worthy Adventure &nbsp; / &nbsp; Desktop edition</p>
  <h1>3D player guide</h1>
  <p>Learn the camera, plan a raid or try a new class on the training targets. This guide works offline. The play links open your own desktop copy while the launcher is running.</p>
  <nav aria-label="Guide chapters"><a href="#start">Start here</a>
    ${chapters.map(c=>`<a href="#${c.id}">${esc(c.name)}</a>`).join('')}
    <a href="#classes">All ${ROSTER.length} classes</a>
  </nav>
</div></header>
<main>
<section id="start">
<h2>Start here</h2>
<p>Extract the entire desktop package. Open <b>Play.command</b> on Mac or <b>Play.cmd</b> on Windows. The bundled launchers are unsigned. If you use the portable package, run <code>node Play.mjs</code> with Node.js 22 or newer from the extracted folder.</p>
<p>Keep the launcher open. Your browser connects to <b>127.0.0.1</b> on this computer. Create a local account with a separate password and keep your recovery code safe. These characters stay on this computer. Save before closing the tab, then press <kbd>Ctrl+C</kbd> in the launcher.</p>
<p>Select <b>3D</b> beside the minimap or in Settings → Display. The main view needs WebGL. If it switches to 2.5D, enable graphics acceleration in the browser or use the practice district and gallery with compatibility graphics.</p>
<p>To try the controls first, choose one of the practice modes on the welcome screen without signing in. The links below require your desktop launcher. You can also read the class reference without launching anything.</p>
${link('Adventure','?view=3d')}${link('Practice','preview-3d/')}${link('Gallery','gallery-3d/')}
</section>
${rows}
<p class="over">Field reference</p>
${title('classes','Find your class')}
<p>Search by name, weapon, move, combo or awakening. The numbers are the keys in Kampong Glam practice. Your adventure hotbar shows your equipped shortcuts, stats and cooldowns. Expand the classes you want before printing.</p>
<div class="find" hidden>
<input type="search" aria-label="Search classes and skills" placeholder="Try Sniper, Parry or Merchant" autocomplete="off">
<select aria-label="Class style"><option value="">All styles</option>
${styles.map(style=>`<option value="${esc(style)}">${esc(style[0].toUpperCase()+style.slice(1))}</option>`).join('')}
</select>
<button type="button">Clear</button><output aria-live="polite"></output>
</div>
${classes}
</main>
<footer><a href="#top">Back to the top</a>&nbsp; · &nbsp;<a href="#classes">Find a class</a>
<p>Artwork shows the game models in arranged scenes. Your camera angle, clothing and weather can change what you see.</p></footer>
<script>
const bar=document.querySelector('.find');
const input=bar.querySelector('input'),select=bar.querySelector('select');
const jobs=Array.from(document.querySelectorAll('.job'),node=>({
  node,text:node.textContent.toLowerCase().replace(/\\s+/g,' ')
}));
function find(){
  const words=input.value.trim().toLowerCase().split(/\\s+/);
  let n=0;
  for(const {node,text} of jobs){
    node.hidden=!!select.value&&node.dataset.style!==select.value||!words.every(w=>text.includes(w));
    if(!node.hidden)n++;
  }
  bar.querySelector('output').textContent=n?n+' of '+jobs.length:'No matches';
}
bar.querySelector('button').onclick=()=>{input.value=select.value='';find();input.focus();};
input.oninput=select.onchange=find;
bar.hidden=false;find();
function reveal(){
  const el=document.getElementById(location.hash.slice(1));
  if(el?.classList.contains('job')){el.open=true;el.scrollIntoView();}
}
addEventListener('hashchange',reveal);reveal();
</script></body></html>`;
if(output)writeFileSync(output,html);
else process.stdout.write(html);
