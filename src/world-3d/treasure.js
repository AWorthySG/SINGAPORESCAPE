// Use the engine's contact, bounce and rarity clocks. Closing a 3D menu
// or changing view during a fight must not play the same landing twice.
import { TILE } from '../config.js';
import { qualityName, RARITY } from '../game/loot.js';
import { dropArc, dropFx } from '../render/combatfx.js';
import { strikeClock } from '../render/heroanim.js';
import { lootGlow, lootLook } from '../render/juice.js';
import { catchModel, hasCatchModel } from '../preview-3d/models/catches.js';
import { canDisplayItem, replica } from './replica.js';
import { pigment } from './groves.js';
import { elevation } from './view.js';

// Split the shaft into a white centre and two coloured, tapering wings.
// These triangles share the depth test of the world, so a wall or hero
// can actually stand between the viewer and a drop.
function gleam(scene,g,x,y,z,age) {
  const {view,game,marks,clock,calm}=scene;
  const light=lootGlow(g.rarity);
  if(!light)return;
  const look=lootLook(g.rarity,game.lowFx||game.fxTrim,calm);
  const c=pigment(light.col),phase=clock*4+x+z,step=look.pulse?Math.sin(phase):0;
  const grow=calm?1:Math.min(1,Math.max(0,(age-300)/260));
  const r=light.glow/TILE;
  marks.ring(x,z,r*.77,c,.043,.86);
  if(grow<=0)return;
  scene.lamps.add(x,y+.31,z,1.04+r,c,(.233+.048*step)*grow,false);
  if(!look.beam)return;
  const mesh=marks.glass;
  const w=r*.447,h=(.601+light.beam/TILE)*grow;
  const dx=view.right[0],dz=view.right[2];
  const emit=(d,v,a,col)=>mesh.vertex(x+d*dx,y+.042+h*v,z+d*dz,a,0,0,col);
  const alpha=(.53+.062*step)*grow;
  for(const side of [-1,1]){
    const edge=w*side;
    emit(0,0,alpha,0xfff8ec);emit(edge,0,.042,c);emit(edge*.35,.66,0,c);
    emit(0,0,alpha,0xfff8ec);emit(edge*.35,.66,0,c);emit(0,1,0,c);
    emit(0,.02,alpha,0xffffff);emit(edge*.211,.052,.59,c);emit(0,.882,0,c);
  }
  if(!look.sparkle)return;
  for(let i=0;i<3;i++){
    const wave=(look.pulse?clock*.65:0)+i/3+.075;
    const t=wave-Math.floor(wave),offset=Math.cos(i*4.1+step*.47)*r*.555;
    const a=Math.sin(t*Math.PI),size=.057*(.58+a*.86);
    const glint=(u,v,f)=>emit(offset+u*size,.15+.56*t+v*size/h,a*f,0xfff8d3);
    for(const s of [-1,1])for(const k of [-1,1]){
      glint(0,0,1);glint(s,0,0);glint(0,k*1.67,0);
    }
  }
}

export function groundLoot(scene) {
  const {game,view,art,bounds,clock,now,mesh,shadows}=scene;
  const {world}=game, [l,t,r,b]=bounds;
  for (const g of world.groundItems) {
    if (g.x<l||g.x>r||g.y<t||g.y>b) continue;
    if(g.born!=null&&!g._fx){
      g._fx=true;
      const clk=strikeClock(game);
      if(clk&&Math.abs(g.born-clk.blowAt)<80&&clk.hitTimes[0]>g.born)g.born=clk.hitTimes[0];
      dropFx(game,g,g.x*TILE+TILE/2+(g.ox||0),g.y*TILE+TILE*.62+(g.oy||0)-TILE*elevation(world,g.x+.5,g.y+.62),g.born-now);
    }
    const age=g.born==null?1e6:now-g.born;
    if (age<0) continue;
    const arc=dropArc(scene.calm?1e6:age,scene.lootArc??={});
    const x=g.x+.5+(g.ox||0)*arc.k/TILE,z=g.y+.62+(g.oy||0)*arc.k/TILE;
    if(view.sectors?.outside(x,z,1.3))continue;
    const floor=elevation(world,x,z);
    const pt=view.onScreen(x,floor,z);
    if (!view.inFrame(pt,1.3)) continue;
    const h=floor+arc.h/TILE+.047;
    const nearby=Math.max(Math.abs(game.player.x-g.x),Math.abs(game.player.y-g.y))<=6;
    if(nearby&&game.peekLabels&&!game.photoMode&&!game.ui?.modal){
      const count=g.qty>1?' ×'+g.qty.toLocaleString('en-GB'):'';
      const rank=RARITY[g.rarity]?.rank||0;
      const style=g.q==='mythic'?'mythic':rank?g.rarity:'quest';
      scene.overlay.tag(view.onScreen(x,h+.654,z),qualityName(g.id,g.q)+count,5+rank*.589,style);
    }
    // Only build or fetch geometry on a GPU cache miss. A large pile can
    // easily contain more items than the turntable's small CPU cache.
    const yaw=view.angle-.483+(scene.calm?0:.396*Math.sin(clock*2.06));
    const shape=g.id!=='coins'&&canDisplayItem(g.id)&&
      scene.instances.put('drop/'+g.id,m=>replica(m,g.id),x,h+.285,z,yaw,.515*(1-arc.land*.115));
    if(g.id==='coins'){
      const coins=1+Math.min(4,Math.floor(Math.log10(Math.max(1,g.qty||1))));
      scene.instances.put('coin/'+coins,m=>{
        for(let j=0;j<coins;j++){
          m.frustum(0,.033+j*.048,0,.144,.144,.052,0xffb72d,11);
          m.frustum(0,.056+j*.048,0,.122,.127,.014,0xffed73,11);
        }
        m.box(0,.037+coins*.048,0,.082,.031,.066,0xe18a1e);
      },x,h,z);
    }else if(!shape&&hasCatchModel(g.id)){
      scene.instances.put('catch/'+g.id,m=>catchModel(m,g.id,.16,true),x,h+.132,z,view.angle-1.196,.431);
    }else if(!shape){
      const item=art.loot(g.id);
      if (item&&!item.blank) art.stand(item,x,h,z,.49,Math.min(.66,.49*item.h/item.w));
      else mesh.frustum(x,h+.092,z,.135,.126,.165,0xffc132,8);
    }
    shadows.at(x,z,.241,.121,.32);
    gleam(scene,g,x,floor,z,age);
  }
}
