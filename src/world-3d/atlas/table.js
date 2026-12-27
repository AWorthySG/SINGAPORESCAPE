import {links} from './links.js';
import {AtlasLayers} from './relief.js';
import {chartFrame} from './camera.js';
import {explorer,piece} from './pieces.js';

function scatter(s,frame,game){
  const {project,focal,scale}=frame;
  const {player}=game;
  const px=(player.fx??player.x)+.5,pz=(player.fy??player.y)+.5;
  const me=project(px,pz);
  const onscreen=(p,r=26)=>p.u>=-r&&p.v>=-r&&p.u<=s.w+r&&p.v<=s.h+r;
  const budget=s.light?22:Math.min(56,Math.max(16,Math.round(s.w*s.h/5460)));
  const active=s.current;
  const out=[];
  let detailed=0;
  const near=(a,b,min)=>Math.abs(a.u-b.u)<min&&Math.abs(a.v-b.v)<min;
  const place=(entry,focused)=>{
    const u=entry.x+.5,v=entry.y+.5;
    if(u<0||v<0||u>=s.layers.width||v>=s.layers.height)return;
    const p=project(u,v);
    const city=!!entry.marker.town;
    const rail=entry.marker.station?.codes?.length>1;
    const named=!s.light&&(city||rail&&detailed<4);
    const pixels=focused?Math.min(44,s.w*.124):named?Math.min(city?47:29,s.w*.086):Math.min(25,s.w*.069);
    if(!onscreen(p)||!focused&&((!city&&near(p,me,29))||
      out.some(o=>near(p,o,Math.max(29,(pixels+o.pixels)*.632)))))return;
    if(named)detailed++;
    out.push({...p,entry,focused,named,x:u*scale,z:v*scale,scale:pixels/focal,pixels});
  };
  if(active)place(active,true);
  for(const entry of s.entries) {
    if(out.length>=budget)break;
    if(!active||entry.marker!==active.marker)place(entry,false);
  }
  // When standing on the selection leave the full model visible, with
  // the smaller position ring painted around its exact ground point in UI.
  const hidden=out.some(it=>(it.focused||it.named)&&near(me,it,37));
  return {pins:out,player:{...me,show:onscreen(me)&&!hidden,x:px*scale,z:pz*scale,scale:32/focal}};
}
export function table(game,m,s,width,height,source,animal){
  const layers=s.layers??=new AtlasLayers(game.world);
  s.light=!!(game.lowFx||game.desktopEco);
  const grid=layers.layer(s.zoom,s.light);
  const frame=chartFrame(s,grid,layers.scale,width,height);
  layers.draw(m,frame);
  links(m,s,frame,game.world);
  const {pins,player}=scatter(s,frame,game);
  s.floor=m.count;
  s.edge=Math.max(.78,Math.min(1.96,width/s.w*1.066));
  for(const item of pins)piece(game,m,s,item,source,animal);
  if(player.show)explorer(game,m,s,player.x,player.y,player.z,player.scale);
  s.actorsEnd=m.count;
  s.frame={...frame,pins,player};
  return frame.cam;
}
