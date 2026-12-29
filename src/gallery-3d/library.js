import { classPortrait } from '../data/classRoster.js';
import { book,collections,byKey } from './catalogue.js';

export const $=id=>document.getElementById(id);
export function el(root,tag,cls,text) {
  const node=document.createElement(tag);
  if(cls)node.className=cls;
  if(text!=null)node.textContent=text;
  root.appendChild(node);
  return node;
}
export function key(root,text,fn,pressed,cls){
  const b=el(root,'button',cls,text);
  b.type='button';b.onclick=fn;
  if(typeof pressed==='boolean')b.setAttribute('aria-pressed',String(pressed));
  return b;
}
export function option(root,title,choices,value,fn){
  const label=el(root,'label','',title);
  const pick=el(label,'select');
  for(const [k,name] of choices)pick.add(new Option(name,k));
  pick.value=String(value);
  pick.onchange=()=>fn(pick.value);
  return pick;
}
export function read(key,fallback){
  try{return JSON.parse(localStorage.getItem('aw-gallery/'+key))??fallback;}catch{return fallback;}
}
export function save(key,value){
  try{localStorage.setItem('aw-gallery/'+key,JSON.stringify(value));return true;}catch{return false;}
}
let art;
export function image(root,path){
  art??=JSON.parse($('album-art')?.textContent||'{}');
  const img=el(root,'img');
  img.alt='';img.decoding='async';
  img.onerror=()=>img.remove();
  img.src=art[path.split('?')[0]]||'../assets/'+path;
  return img;
}
export function note(text){
  const box=$('status');
  clearTimeout(box.expire);
  box.hidden=false;box.textContent=text;
  box.expire=setTimeout(()=>box.hidden=true,2700);
}
export function library(visit){
  const section=$('shelf'),filter=$('group'),search=$('find'),list=$('sheets');
  const liked=read('favourites',[]);
  const favourites=new Set(Array.isArray(liked)?liked.filter(k=>byKey.has(k)):[]);
  const all=[...byKey.values()];
  let index=0,results=[],active,page=0;
  const chunk=48;
  const drawer=on=>{
    $('veil').hidden=!on;$('library').classList.toggle('open',on);
    $('browse').setAttribute('aria-expanded',String(on));
    if(on){document.body.classList.remove('wide');$('expand').setAttribute('aria-pressed','false');section.focus();}
  };
  $('browse').onclick=()=>drawer(!$('library').classList.contains('open'));
  $('close-library').onclick=$('veil').onclick=()=>{drawer(false);$('browse').focus();};
  const cats={...book,liked:'Favourites',all:'Search everything'};
  section.replaceChildren();
  for(const [value,name] of Object.entries(cats))section.add(new Option(name,value));
  const rows=()=>section.value==='all'?all:section.value==='liked'?[...favourites].map(k=>byKey.get(k)):collections.get(section.value);
  function filters(){
    const mixed=['all','liked'].includes(section.value);
    const set=new Set(rows().map(r=>mixed?book[r.section]:r.group));
    filter.replaceChildren(new Option(mixed?'All collections':'All groups',''));
    for(const value of [...set].sort())filter.add(new Option(value,value));
    search.placeholder=({class:'Class or skill',rail:'Station or code',all:'Search everything',armour:'Gear or weapon type'})[section.value]||'Search '+cats[section.value].toLowerCase();
  }
  function visitPage(n){
    page=n;render();list.scrollTop=0;
  }
  function pager(){
    const bar=el(list,'div','page');
    key(bar,'‹',()=>visitPage(page-1)).disabled=page===0;
    bar.firstChild.setAttribute('aria-label','Previous page');
    el(bar,'small','',page+1+' / '+Math.ceil(results.length/chunk));
    const right=key(bar,'›',()=>visitPage(page+1));
    right.setAttribute('aria-label','Next page');right.disabled=(page+1)*chunk>=results.length;
  }
  function render(){
    $('count').value=results.length.toLocaleString('en-SG');
    list.replaceChildren();
    if(!results.length){
      el(list,'p','',section.value==='liked'&&!favourites.size?'Tap the heart to keep an entry here.':'No matches in this collection.');
      if(search.value||filter.value)key(list,'Clear filters',()=>{filter.value=search.value='';searchRows();});
    }
    if(results.length>chunk)pager();
    for(const r of results.slice(page*chunk,(page+1)*chunk)){
      const b=key(list,null,()=>choose(r),undefined,'entry');
      b.setAttribute('aria-current',String(active===r));
      if(r.job)image(b,classPortrait(r.id));
      else if(r.portrait)image(b,r.portrait);
      else{
        const letter=r.stop?.codes[0]||r.name.split(/[\s-]+/).map(w=>w[0]).join('').slice(0,2).toUpperCase();
        el(b,'span','sigil',letter);
      }
      const details=el(b,'span','',r.name);
      el(details,'small','',r.group+(r.level?' · Lv '+r.level.toLocaleString('en-SG'):''));
      if(favourites.has(r.key))el(b,'span','fav','♥');
    }
    if(results.length>chunk)pager();
    $('prev').disabled=$('next').disabled=!results.length;
  }
  function searchRows(centre=false){
    const parts=search.value.trim().toLowerCase().split(/\s+/);
    const mix=['all','liked'].includes(section.value);
    results=rows().filter(r=>(!filter.value||(mix?book[r.section]:r.group)===filter.value)&&parts.every(t=>r.search.includes(t)));
    index=results.indexOf(active);
    page=centre&&index>=0?Math.floor(index/chunk):0;
    render();
    if(centre)list.querySelector('[aria-current=true]')?.scrollIntoView({block:'nearest'});
    else list.scrollTop=0;
  }
  function star(){
    const yes=favourites.has(active.key);
    const label=yes?'Remove from favourites':'Add to favourites';
    $('favourite').setAttribute('aria-pressed',String(yes));
    $('favourite').setAttribute('aria-label',label);$('favourite').title=label;
  }
  function choose(r,pose=null){
    if(!r)return;
    if(!results.includes(r)){
      section.value=r.section;search.value='';filters();
    }
    active=r;drawer(false);
    $('name').textContent=r.name;
    $('detail').textContent=book[r.section]+'  ·  '+(r.stop?r.stop.codes.join(' · '):r.group);
    searchRows(true);star();
    visit(r,pose);
  }
  section.onchange=()=>{
    search.value='';filters();searchRows();
    if(results[0]&&section.value!=='all'){
      const opened=$('library').classList.contains('open');
      choose(results.includes(active)?active:results[0]);
      if(opened)drawer(true);
    }
  };
  $('favourite').onclick=()=>{
    if(!active)return;
    const like=!favourites.has(active.key);
    if(like)favourites.add(active.key);else favourites.delete(active.key);
    const kept=save('favourites',[...favourites]);
    note((like?'Added to favourites':'Removed from favourites')+(kept?'':' · This session only'));
    star();searchRows(true);
  };
  filter.onchange=()=>searchRows();
  search.oninput=()=>searchRows();
  search.onkeydown=e=>{if(e.key==='Enter'&&results[0])choose(results[0]);};
  function step(dir){
    const n=results.length;
    if(n)choose(results[index<0?dir>0?0:n-1:(index+n+dir)%n]);
  }
  $('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);
  document.addEventListener('keydown',e=>{
    if(e.target.closest?.('dialog.camp-room'))return;
    if(e.key==='Escape'){if(!$('veil').hidden)drawer(false);else if(document.body.classList.contains('wide'))$('expand').click();}
    else if(!e.target.closest('input,select,textarea,canvas')&&!e.ctrlKey&&!e.altKey&&!e.metaKey){
      if(e.key==='ArrowRight')step(1);
      if(e.key==='ArrowLeft')step(-1);
    }
  });
  window.addEventListener('resize',()=>{if(getComputedStyle($('browse')).display==='none')drawer(false);});
  return choose;
}
