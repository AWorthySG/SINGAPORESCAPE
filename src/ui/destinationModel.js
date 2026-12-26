import { showModel } from './modelViewer.js';
import { RAIL_LANDMARKS } from '../render/rail/landmarks.js';

function stopCard(stop,shopping) {
  const landmark=!stop.localLink&&RAIL_LANDMARKS[stop.id];
  const shop=stop.supermarket;
  const street=['station'];
  const captions={station:stop.name+(stop.localLink?'':' MRT')};
  const modes=[['station','Station']];
  if(landmark) {
    street.push('landmark');modes.push(['landmark','Landmark']);
    captions.landmark=landmark.label;
  }
  if(shop) {
    street.push('shop');modes.push(['shop','Grocer']);
    captions.shop=shop.name+' · '+shop.site;
  }
  if(street.length>1){
    modes.unshift(['street','Street']);
    captions.street=street.map(k=>captions[k]).join(' · ');
  }
  return {name:stop.name,stop,landmark,street,type:'address',captions,
    modes,mode:shopping&&shop?'shop':modes[0][0]};
}
function villageCard(game,town) {
  const places={},captions={},street=town.port?['hall','street','feature']:['centre','hall','street'];
  for(const o of game.world.objects){
    if(o.portTown!==town.id||!o.art)continue;
    const key=o.art.split('/')[2];
    if(street.includes(key)) {
      places[key]=o;
      captions[key]=o.def.name;
    }
  }
  // 'street' is also the local row of shophouses.
  if(places.street) {
    places.row=places.street;captions.row=captions.street;
    street[street.indexOf('street')]='row';
  }
  const available=street.filter(k=>places[k]);
  if(!available.length)return;
  const names={centre:'Centre',hall:'Hall',row:'Shophouses',feature:'Local trade'};
  const modes=available.map(key=>[key,names[key]]);
  if(available.length>1)modes.unshift(['street','Street']);
  captions.street=town.name+' · '+(town.port?'Village':'Town');
  return {name:town.name,places,street:available,type:'address',modes,captions,mode:modes[0][0]};
}
function atlasCard(game,p) {
  if(p.town)return villageCard(game,p.town);
  if(p.sight)return {name:p.name,places:{sight:p.sight},type:'address',mode:'sight'};
  if(p.obj) {
    const {objId:id,art,kind,crop}=p.obj;
    return {type:'source',name:p.name,id,art,kind,crop,mode:p.obj.depleted?'empty':'full',
      modes:['tree','rock','forage','garden','farm','hunt','fishing','reclaim','dig'].includes(p.obj.def.type)?
        [['full','Available'],['empty','Gathered']]:null};
  }
  if(p.at?.npcId)return {type:'animal',name:p.name,id:p.at.npcId,def:p.at.def,artId:p.at.artId,mode:'rest',
    modes:[['rest','Rest'],['walk','Move'],['attack','Attack']]};
}

// Keep fares, teleport decisions and attack targets entirely separate from
// rotating a destination. One active card per list bounds GPU and DOM work.
function viewer(after,game,make,label) {
  const b=document.createElement('button');
  b.type='button'; b.className='open-destination';
  b.textContent='3D';
  b.title='Look around '+label;
  b.setAttribute('aria-label',b.title);
  b.setAttribute('aria-expanded','false');
  after.after(b);
  let card;
  function close(){
    card?.root.remove();card=null;
    b.setAttribute('aria-expanded','false');
    b.textContent='3D';
  }
  b.onclick=()=>{
    if(card)return close();
    const list=b.closest('.mrt-list');
    list?.querySelector('.open-destination[aria-expanded=true]')?.click();
    const s=make();
    if(s)card=showModel(b,game,s,{angle:.173,tilt:.286,animate:true,interval:83,
      caption:s.captions?.[s.mode]||s.name});
    if(!card) {
      b.textContent='Illustration only';
      b.disabled=true;
      return;
    }
    b.textContent='Hide';
    b.setAttribute('aria-expanded','true');
    card.root.scrollIntoView?.({block:'nearest'});
  };
  return {button:b,close};
}

export function stopView(game,row,st,shopping) {
  if(!game.camera?.view3d?.portrait)return row;
  const box=document.createElement('div');
  box.className='stop-card';
  box.appendChild(row);
  viewer(row,game,()=>stopCard(st,shopping),st.name);
  return box;
}

export function selectedView(detail,game) {
  if(!game.camera?.view3d?.portrait)return;
  const area=document.createElement('div');
  area.className='atlas-card';
  detail.after(area);
  let current;
  return p=>{
    current?.close();
    area.replaceChildren();
    area.hidden=!(p?.town||p?.obj||p?.sight||p?.at?.npcId);
    if(area.hidden)return;
    const text=document.createElement('span');
    text.textContent='Inspect '+p.name;
    area.appendChild(text);
    current=viewer(text,game,()=>atlasCard(game,p),p.name);
  };
}
