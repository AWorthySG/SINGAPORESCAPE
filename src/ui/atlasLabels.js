import {placeMapLabel} from './mapviewport.js';
import {walkingRoute} from '../render/maproute.js';

const paper='#fff6dd',deep='#173441',gold='#ffe189';
const entryTitle=p=>p?.label||p?.name||p?.title;
const shade={boss:'#813137',monster:'#693858',mrt:'#224f65',ferry:'#2b5568',town:'#164a43',
  village:'#695022',landmark:'#4f456c',event:'#7b421f',quest:'#735108',goal:'#305572'};

export function pinEntry(marker,kind){
  const p=marker.at||marker;
  if(!Number.isFinite(p.x)||!Number.isFinite(p.y))return;
  const type=kind||marker.f||(marker.town?(marker.town.port?'village':'town'):marker.sight?'sight':
    marker.obj?marker.obj.def?.type:p.npcId?(p.def?.boss?'boss':'monster'):marker.questId?'quest':'landmark');
  const dead=!!(marker.dead||marker.waiting||marker.obj?.depleted);
  const important=marker.station?.codes?.length>1;
  const rank=({event:0,quest:0,goal:1,landmark:2,town:3,village:3,ferry:4,mrt:important?4:9,
    boss:6,shop:8,bank:7,monument:7})[type]??5;
  return {marker,x:p.x,y:p.y,kind:type,title:entryTitle(marker)||'Marked tile',dead,rank:rank+(dead?6:0)};
}

function route(ctx,s,game,goal){
  const {player}=game,path=walkingRoute(player,goal),project=s.frame.project;
  if(!path?.length)return;
  ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
  ctx.beginPath();
  const start=s.frame.player;
  ctx.moveTo(start.u,start.v);
  for(const p of path){
    const pt=project(p.x+.5,p.y+.5);
    ctx.lineTo(pt.u,pt.v);
  }
  ctx.strokeStyle=deep;
  ctx.lineWidth=6;
  ctx.stroke();
  ctx.strokeStyle='#8bfbff';ctx.lineWidth=3;ctx.stroke();
  const last=path[path.length-1];
  const end=project(last.x+.5,last.y+.5);
  ctx.fillStyle=goal?.transit?'#bdfdff':gold;ctx.strokeStyle=deep;
  ctx.beginPath();ctx.arc(end.u,end.v,6,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.restore();
}

function compass(ctx,s) {
  ctx.save();
  ctx.translate(28,30);
  ctx.fillStyle=paper;ctx.lineWidth=2;ctx.strokeStyle=deep;
  ctx.beginPath();ctx.arc(0,0,21,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.rotate(-s.yaw);
  ctx.beginPath();ctx.moveTo(-6,1);ctx.lineTo(6,1);ctx.lineTo(0,17);ctx.closePath();ctx.fillStyle='#42848a';ctx.fill();
  ctx.beginPath();ctx.moveTo(-6,1);ctx.lineTo(6,1);ctx.lineTo(0,-17);ctx.closePath();ctx.fillStyle='#cc5643';ctx.fill();
  ctx.fillStyle=deep;ctx.beginPath();ctx.arc(0,0,3,0,Math.PI*2);ctx.fill();
  ctx.restore();
}
function edge(ctx,s,pt,label){
  const {w,h}=s;
  const dx=pt.u-w/2,dy=pt.v-h/2;
  const f=Math.min((w/2-39)/Math.abs(dx),(h/2-23)/Math.abs(dy));
  if(f>1||f<=0)return;
  const x=w/2+dx*f,y=h/2+dy*f;
  ctx.fillStyle=paper;ctx.strokeStyle=deep;ctx.lineWidth=2;
  ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(dy,dx));
  ctx.beginPath();ctx.moveTo(25,-8);ctx.lineTo(35,0);ctx.lineTo(25,8);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
  ctx.beginPath();ctx.roundRect(x-24,y-13,48,26,9);ctx.fill();ctx.stroke();
  ctx.fillStyle=deep;ctx.fillText(label,x,y+1,41);
  return {left:x-29,right:x+29,top:y-17,bottom:y+17,home:true};
}
export function chartInk(ctx,s,game,goal){
  const {pins,player}=s.frame;
  const {w,h}=s;
  const used=[{left:0,right:53,top:0,bottom:56,reset:true}];
  const space={width:w,height:h};
  ctx.save();
  ctx.setTransform(ctx.canvas.width/w,0,0,ctx.canvas.height/h,0,0);
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font='900 14px '+s.font;
  route(ctx,s,game,goal);
  ctx.lineWidth=2;
  if(player.show){
    ctx.strokeStyle='#adf3ff';
    ctx.beginPath();ctx.ellipse(player.u,player.v,25,25*Math.sin(s.tilt),0,0,6.2832);ctx.stroke();
    used.push({left:player.u-21,right:player.u+21,top:player.v-35,bottom:player.v+13,home:true});
  }else if(player.u<0||player.u>w||player.v<0||player.v>h) {
    const b=edge(ctx,s,player,'You');if(b)used.push(b);
  }else{
    ctx.fillStyle='#76dfff';ctx.strokeStyle=deep;ctx.beginPath();ctx.arc(player.u,player.v,5,0,6.284);ctx.fill();ctx.stroke();
  }
  for(const p of pins) {
    const {entry,focused,pixels,u,v}=p;
    if(u<0||u>w||v<0||v>h)continue;
    const r=Math.max(13,pixels*.438);
    const box={left:u-r,right:u+r,top:v-r*1.597,bottom:v+r*.718,entry};
    used.push(box);
    if(focused){
      ctx.strokeStyle='#513722';ctx.lineWidth=5;
      ctx.beginPath();ctx.ellipse(u,v,pixels*.775,pixels*.775*Math.sin(s.tilt),0,0,6.2832);
      ctx.stroke();ctx.lineWidth=2;ctx.strokeStyle=gold;ctx.stroke();
    }
  }
  let count=0;
  const limit=Math.min(16,Math.max(4,Math.floor(w*h/22200)));
  const label=(title,x,y,gap,kind,hot,entry)=>{
    if(!title||count>=limit||x<0||x>w||y<0||y>h)return;
    const budget=Math.min(w-21,hot?236:162);
    let str=title.replace(/ \(level .*$/i,'');
    while(str.length>4&&ctx.measureText(str).width>budget-16)str=str.slice(0,-2).trimEnd()+'…';
    const width=Math.ceil(ctx.measureText(str).width)+16;
    const box=placeMapLabel(used,space,x,y,width,25,gap,hot?'bottom':'top');
    if(!box)return;
    const {left,top}=box;
    ctx.fillStyle=hot?gold:kind==='me'?'#a6f1ff':entry?.dead?'#565e6d':shade[kind]||'#25434a';
    ctx.strokeStyle=deep;ctx.lineWidth=1.6;
    ctx.beginPath();ctx.roundRect(left,top,width,25,8);ctx.fill();ctx.stroke();
    ctx.fillStyle=hot||kind==='me'?deep:paper;
    ctx.fillText(str,left+width/2,top+13,width-10);
    Object.assign(box,entry?{entry}:{home:true});count++;
  };
  const active=pins[0]?.focused?pins[0]:null;
  if(active)label(active.entry.title,active.u,active.v,active.pixels*.723+6,active.entry.kind,true,active.entry);
  if(player.show)label('You',player.u,player.v,39,'me');
  for(const {entry,focused,u,v,pixels} of pins){
    if(!focused)label(entry.title,u,v,pixels*1.022+4,entry.kind,false,entry);
  }
  compass(ctx,s);
  s.keys=used.filter(b=>b.reset||b.home||b.entry);
  ctx.restore();
}
