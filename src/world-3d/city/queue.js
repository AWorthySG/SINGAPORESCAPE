import { overlaps } from '../plates.js';
import { townModel } from '../town/residents.js';
import { elevation } from '../view.js';
import { getItem } from '../../data/items.js';
import { itemIconImage } from '../../render/icons.js';
import { clamp } from '../../preview-3d/camera.js';

// A guest exists only as long as the real order. Visual placements never
// block a walkable tile or create another NPC in the combat simulation.
function spot(world,occupied,x,z,hero) {
  let best=null,dist=Infinity;
  for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){
    const a=Math.floor(x)+i,b=Math.floor(z)+j;
    if(!world.inBounds(a,b)||world.isBlocked(a,b)||world.objectAt(a,b))continue;
    if(Math.hypot(a+.5-hero.x,b+.5-hero.z)<.854)continue;
    if(occupied.some(p=>p.a===a&&p.b===b))continue;
    const d=Math.hypot(x-a-.5,z-b-.5);
    if(d<dist){dist=d;best={a,b};}
  }
  if(best)occupied.push(best);
  return best;
}
export function customers(scene,o,x,y,z) {
  const {game,view,heroPos,calm,clock,figures,shadows,overlay}=scene;
  const h=game.hawker;
  if(!h||game.player.action?.obj!==o||!h.isOpen()||!h.queue.length)return;
  const occupied=[],world=game.world;
  for(let i=0;i<h.queue.length;i++){
    const ticket=h.queue[i];
    const row=Math.floor(i/3),col=i%3-1;
    const loc=spot(world,occupied,x+col*1.373,z+1.317+row*1.209,heroPos);
    const model=townModel(ticket.npcId)||townModel('villager');
    let at;
    if(loc&&model){
      const a=loc.a+.5,b=loc.b+.5,gy=elevation(world,a,b);
      const yaw=Math.atan2(x-a,z-b);
      const low=ticket.patience<=ticket.max*.268;
      const t=calm?0:clock+i*1.412;
      figures.group(a,gy,b,yaw,()=>model.draw(figures,{t,walk:0,step:0,swing:0,
        hit:0,calling:low||ticket.vip,hurt:0}),.762);
      shadows.at(a,b,.388,.296,.34);
      if(ticket.vip)scene.ring(a,b,.415,0xffc933,.034);
      at=view.onScreen(a,gy+model.h*.768,b);
    }
    if(!game.photoMode){
      const anchor=at||view.onScreen(x+col,y+1.598+row*.476,z);
      if(anchor)overlay.orders.push({ticket,at:anchor});
    }
  }
}

function panel(g,x,y,w,h,r,fill) {
  g.beginPath();
  if(g.roundRect)g.roundRect(x,y,w,h,r);
  else g.rect(x,y,w,h);
  g.fillStyle=fill;g.fill();
}

export function drawOrders(g,overlay) {
  if(!overlay.orders.length)return;
  const {view,game}=overlay.scene,h=game.hawker;
  if(!h?.isOpen()||game.ui?.modal)return;
  // Preserve the queue's order, but place each control as near its guest as
  // possible. Make room for a finger and for the two-plate VIP count.
  const tiny=view.width<580||view.height<439;
  const compact=tiny||overlay.orders.length>3;
  const w=compact?82:148,height=46;
  const used=view.tickets;
  const offsets=[[0,0],[0,-1],[0,1],[1,0],[-1,0],[1,-1],[-1,-1],[0,-2],[1,1],[-1,1],[0,2]];
  for(const {at,ticket} of overlay.orders){
    const ratio=clamp(ticket.patience/ticket.max,0,1);
    const has=h.have(ticket.order)>=ticket.qty,ready=h.t>=h.serveReady&&has;
    if(at.x<0||at.x>view.width||at.y<0||at.y>view.height)continue;
    let x,y;
    for(const [dx,dy] of offsets){
      x=clamp(Math.round(at.x+dx*(w+3)),w*.5+4,view.width-w*.5-4);
      y=clamp(Math.round(at.y-height*.5-9+dy*(height+5)),height*.5+6,view.height-height*.5-6);
      if(!overlaps(overlay.safe,x-w*.5,y-height*.5,w,height)&&!used.some(v=>Math.abs(v.x-x)<w+2&&Math.abs(v.y-y)<height+2))break;
      x=null;
    }
    if(x==null){
      // Even on a short phone keep the order actionable if every other
      // placement would put one serve button over a second guest.
      x=clamp(at.x,w*.5+4,view.width-w*.5-4);
      y=clamp(at.y-height*.5-9,height*.5+6,view.height-height*.5-6);
      if(used.some(v=>Math.abs(v.x-x)<w+2&&Math.abs(v.y-y)<height+2))continue;
    }
    const left=x-w*.5,top=y-height*.5;
    g.strokeStyle='#26303b';g.lineWidth=2;
    g.beginPath();g.moveTo(x,y);g.lineTo(at.x,at.y);g.stroke();
    const edge=ticket.vip?'#ffd252':ready?'#91edab':'#ebdbbf';
    panel(g,left-1,top-1,w+2,height+2,13,'#172937');
    panel(g,left+1,top+1,w-2,height-2,11,edge);
    panel(g,left+4,top+4,w-8,height-8,8,ready?'#184846':'#403b49');
    const img=itemIconImage(ticket.order);
    const label=getItem(ticket.order).name,icon=img?.complete&&img.naturalWidth;
    if(icon)g.drawImage(img,left+5,top+5,30,30);
    g.fillStyle=ticket.vip?'#ffda65':'#fff8df';
    const cx=icon?x+14:x;
    g.font='900 13px Nunito, sans-serif';
    g.fillText(icon&&compact?(ticket.vip?'★ ':'')+'×'+ticket.qty:(ticket.vip?'★ ':'')+label,cx,y-10,w-(icon?41:12));
    g.fillStyle=ready?'#a6ffce':'#ffdfb2';
    g.fillText(ready?'Serve'+(compact?'':' ×'+ticket.qty):has?'Wait':'Empty',cx,y+5,w-(icon?41:12));
    panel(g,left+8,top+height-10,(w-16)*ratio,4,2,ratio<.27?'#ff7456':'#ffce63');
    used.push({x,y,w,h:height,ref:ticket});
    overlay.taken.push({left,right:left+w,y:top,end:top+height});
  }
}
