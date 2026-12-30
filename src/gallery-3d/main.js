import { decodeStudies } from './study-link.js';
import { skipper } from './sailing.js';
import { setupStudy,workIndex } from './fieldnotes.js';
import { waterSetup } from './angling.js';
import { pointAt } from '../ui/bossStudy.js';
import { setupHall } from './hall.js';
import { openPartyPractice } from '../local-3d/party.js';
import { openLocalArena } from '../local-3d/arena.js';
import { greetings } from '../preview-3d/models/greeting.js';
import { selectLot } from './ports.js';
import { assemble,byKey } from './catalogue.js';
import { action,select } from './stage.js';
import { $,library,note,key } from './library.js';
import { classDetails,savedKit } from './classes.js';
import { details } from './details.js';
import { viewer } from './viewer.js';

function openGallery(){
  assemble();
  workIndex();
  const room=viewer(note,row=>selectLot(api,row),index=>{
    pointAt(api.s,index);update();
    const target=body.querySelector('.weak-point');
    if(target)body.scrollTop=Math.max(0,target.getBoundingClientRect().top-body.getBoundingClientRect().top+body.scrollTop-98);
  });
  const api={viewer:room,classId:'pistoler',tab:'skills',slot:'weapon',update,move};
  const tabs=$('tabs'),body=$('body');
  function waypoint(){
    const qs=new URLSearchParams({piece:api.row.key});
    if(api.row.job)qs.set('action',api.s.action);
    try{history.replaceState(null,'','#'+qs);}catch{/* A sandbox can restrict history. */}
  }
  function move(id){
    action(api.row,api.s,id,savedKit);
    room.display(api.row,api.s);
    waypoint();update();
  }
  function switchTo(value){
    api.tab=value;
    if(value==='paths'&&!api.s.path)move('path/0');
    else if(value==='team'&&!api.s.duet)move('team/');
    else if(value!=='paths'&&api.s.path||value!=='team'&&api.s.duet)move('idle');
    else update();
    body.scrollTop=0;
  }
  function update(){
    const {row,tab}=api;
    if(tab!=='outfit'||!api.paintOffer)api.s.trial=null;
    const top=body.scrollTop;
    const old=document.activeElement;
    const focus=body.contains(old)||tabs.contains(old)?old.textContent:null;
    tabs.hidden=!row.job;
    tabs.replaceChildren();body.replaceChildren();
    if(row.job){
      for(const [k,label] of [['skills','Moves'],['paths','Paths'],['team','Team'],['outfit','Outfit']]){
        key(tabs,label,()=>switchTo(k),tab===k);
      }
      classDetails(body,api);
    }else details(body,api);
    if(focus)Array.from(document.querySelectorAll('#guide button')).find(b=>b.textContent===focus)?.focus({preventScroll:true});
    body.scrollTop=top;
    room.request();
  }
  function visit(row,pose) {
    api.row=row;api.tab='skills';api.slot='weapon';
    const s=api.s=select(row,row.job?savedKit(row.id):null);
    if(row.section==='work'&&row.def.type==='fishing')waterSetup(api,savedKit,pose?.fish);
    else if(row.section==='work')setupStudy(api,savedKit,pose?.find);
    const related=!!(row.lineage&&pose?.related);
    if(related){
      s.mode=pose.mode;
      s.compare=!!(pose.compare&&(row.reference||row.portrait));
    }
    if(s.type==='pilot')skipper(api,savedKit);
    if(s.type==='lineup')setupHall(s,Array.isArray(pose)?pose:null,savedKit);
    if(row.job){
      api.classId=row.id;
      const moves=['idle','attack','walk','ride','foot','dodge','path/0','path/1','path/2',...Object.keys(greetings).map(k=>'greet/'+k),...row.job.skills.map(a=>a.id)];
      if(moves.includes(pose)||pose?.startsWith('team/')){
        action(row,s,pose,savedKit);
        if(s.duet)api.tab='team';
        if(s.path)api.tab='paths';
      }
    }
    room.display(row,s,related);
    update();waypoint();
    body.scrollTop=0;
  }
  const choose=api.visit=library(visit);
  api.tryPaint=id=>{
    if(id!==api.row.id)choose(byKey.get('class/'+id));
    api.showPaint=true;
    switchTo('outfit');
    body.querySelector('.fabric')?.scrollIntoView({block:'nearest'});
  };
  $('expand').onclick=()=>{
    const wide=document.body.classList.toggle('wide');
    $('expand').setAttribute('aria-pressed',String(wide));
    $('expand').setAttribute('aria-label',wide?'Restore collection':'Expand viewer');
    room.request();
  };
  const fromHash=()=>{
    const qs=new URLSearchParams(location.hash.slice(1));
    const play=qs.get('match');
    if(play==='arena'||play==='party') {
      choose(byKey.get('hall/party'));
      const host={viewer:room,lookFor:savedKit};
      if(play==='arena')openLocalArena(host);
      else openPartyPractice(host);
      return;
    }
    const offer=qs.get('paint');
    api.paintOffer=null;
    choose(byKey.get(qs.get('piece'))||byKey.get('class/pistoler'),qs.get('action'));
    if(offer&&api.row.job){
      api.paintOffer=decodeStudies(offer);
      api.tryPaint(api.row.id);
      if(offer!=='1'&&!api.paintOffer)note('Could not open these colours. Choose your palette file instead.');
    }
  };
  window.addEventListener('hashchange',fromHash);
  fromHash();
}
try{openGallery();}
catch(error){
  console.error(error);
  $('loading').hidden=false;
  $('loading').textContent='The interactive gallery could not start. Reopen the downloaded page in a browser.';
}
