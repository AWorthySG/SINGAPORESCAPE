// A station directory card shares the street's actual entrance, train,
// local landmark and branch. Limit rendering to the one open destination.
import { neighbourhood } from './city/neighbourhood.js';
import { shopModel } from './city/shops.js';
import { stationModel } from './rail/index.js';
import { collapse } from './ports/fall.js';
import { portModel } from './ports/index.js';
import { fallen } from './places.js';
import { fieldModel } from './field/index.js';
import { Mesh } from '../preview-3d/mesh.js';

function frontage(game,s,mode){
  if(s.stop) {
    if(mode==='road')return neighbourhood({streetName:s.stop.approach},false);
    if(mode==='shop')return shopModel({objId:s.stop.supermarket.chain,def:s.stop.supermarket},false);
    if(mode==='landmark')return neighbourhood({design:s.landmark},false);
    return stationModel({objId:'mrt_station',stationId:s.stop.id},false,game.world);
  }
  const object=s.places[mode];
  if(!object)return;
  const model=portModel(object,false,fieldModel(object,game,false));
  if(model)return model;
  if(object.siege?.hp===0) {
    const [w,d]=object.def.footprint||[1,1];
    return [m=>fallen(m,w,d,object.siege.rebuilding),w,1.05];
  }
}

function kit(game,s,key) {
  const plan=frontage(game,s,key);
  if(!plan)return;
  const [draw,w,h,scale=1,,motion]=plan;
  const built=new Mesh();
  draw(built);
  return {w,h,scale,model:built.buffer,motion};
}

function town(m,buildings,t) {
  // A street view groups the main sight with its neighbours. It isn't a
  // travel map, so the map's real positions stay on the chart behind it.
  const [centre,...nearby]=buildings;
  const floors=[0x659e80,0x29616b,0xe9ab55];
  for(let i=0;i<3;i++)m.block(0,-.187+i*.077,0,8.641-i*.107,.092,3.342-i*.087,floors[i],.043);
  m.box(0,.015,1.114,8.319,.047,.779,0x686178);
  for(let i=-7;i<=7;i++)m.box(i*.552,.041,1.114,.26,.015,.056,0xffefc1);
  for(const d of [-1,1]) {
    for(let j=0;j<5;j++)m.box(d*1.773,.042,.836+.134*j,.329,.017,.078,0xffe8b5);
    m.box(d*2.08,.077,.597,.064,.132,.077,0xffba48);
  }
  const one=(b,x,yaw,w)=>{
    const factor=Math.min(1,w/b.w,2.847/b.h);
    m.group(x,.025,-.313,yaw,()=>{
      m.append(b.model);
      b.motion?.(m,t);
    },b.scale*factor);
  };
  one(centre,0,0,3.014);
  for(const [i,b] of nearby.entries())one(b,(i?1:-1)*2.779,i?-.094:.094,2.286);
}

export function travelModel(game,m,s,t) {
  if(s.replay)return rebuildSequence(game,m,s,t);
  const mode=s.mode||'station';
  if(s.selected!==mode) {
    s.selected=mode;
    s.bounds=null;
    const keys=mode==='street'?s.street:[mode];
    s.models=keys.map(key=>kit(game,s,key)).filter(Boolean);
  }
  if(!s.models.length)return;
  if(mode==='street')return town(m,s.models,t);
  m.append(s.models[0].model);
  s.models[0].motion?.(m,t);
}

// Use detached copies of the selected address. Scrubbing the timeline
// cannot burn a real building, consume supplies or move the repair clock.
function rebuildSequence(game,m,s,t){
  const index=t<.79?0:t<1.26?1:t<1.794?2:t<2.4?3:t<3.813?4:t<4.964?5:0;
  const address=s.places.spot;
  const cache=s.sequence??=[];
  if(!cache[index]){
    const site={...address,siege:{hp:[100,76,49,18,0,0][index],rebuilding:index===5}};
    const plan=kit(game,{places:{spot:site}},'spot');
    if(!plan)return;
    cache[index]={...plan,site};
  }
  const {model,site,w,h,scale,motion}=cache[index];
  const d=address.def.footprint?.[1]||1;
  if(!s.bounds){
    const intact=frontage(game,{places:{spot:{...address,siege:null}}},'spot');
    const a=intact?.[1]||w,b=Math.max(intact?.[2]||h,w>2?2:1.287);
    s.bounds={r:Math.hypot(a,d)*.52,mid:b*.432,h:b*1.117+d*.384};
  }
  const hit=[0,.79,1.26,1.794,2.4,3.813][index];
  const u=Math.min(1,(t-hit)*3.4);
  const shake=index&&index<4?.064*(1-u)*Math.sin(u*18.8):0;
  m.group(shake,0,0,0,()=>{m.append(model);motion?.(m,t);},scale);
  if(index===4)collapse(m,site,game,t-hit);
}
