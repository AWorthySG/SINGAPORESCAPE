import { heritageService } from '../../render/heritagewalk.js';
import { servingPose, ticketPresence } from '../../render/streetlife.js';
import { isEssential } from '../../game/townlife.js';
import { human } from '../town/heads.js';
import { expression } from '../town/likeness.js';
import { actorSurface,finish,tailoring } from '../../preview-3d/surfaces.js';
import { rigid } from '../../preview-3d/models/figure.js';
import { elevation } from '../view.js';
import { gold, cream, teak, glass, sea, navy, sides, white, lantern, bead } from '../ports/masonry.js';

const arrivals=new WeakMap();
const uniform={id:'ferry_attendant',cap:'cap',skin:0xd89362,trim:gold,cloth:sea};
export function ticketWindow(scene,o,x,y,z) {
  if(o.art!=='obj-ferry_landing'&&o.objId!=='ferry_landing')return;
  const {game,now,heroPos,calm,mesh:m}=scene;
  const near=game.player.alive&&Math.max(Math.abs(game.player.x-o.x),Math.abs(game.player.y-o.y))<=3;
  const last=arrivals.get(o);
  const presence=ticketPresence(last?.presence||0,near,Math.min(60,now-(last?.at??now-16)),calm);
  if(!presence){arrivals.delete(o);return;}
  arrivals.set(o,{presence,at:now});
  const k=1-(1-presence)**2;
  const yaw=Math.max(-.713,Math.min(.713,Math.atan2(heroPos.x-x+.441,heroPos.z-z)));
  scene.figures.group(x-.442,y+.338+k*.374,z-.093,yaw,()=>{
    const fig=scene.figures;
    actorSurface(fig,finish.cloth,()=>{
      rigid(fig,'town/head/'+uniform.id,b=>human(b,uniform),1);
      expression(fig,uniform,false,{t:calm?0:scene.clock,gesture:near&&!calm});
      fig.lathe([[.287,.356,.299,navy],[.591,.371,.351,sea],[.701,.356,.335,sea],
        [.79,.328,.303,navy],[.843,.261,.244,white],[.874,.177,.167,white]],16,true);
      for(const d of sides){
        fig.tri([0,.66,.352],[d*.193,.812,.251],[d*.129,.711,.332],white);
      }
      for(const h of [.542,.637])bead(fig,0,h,.358,.021,gold);
    },tailoring);
    for(const d of sides){
      const raised=d>0&&near;
      const wave=raised&&!calm?.076*Math.sin(scene.clock*4.31):0;
      const u=raised?1.007+wave:.686;
      fig.rod(d*.244,.759,.073,d*.559,u,.405,.085,sea,6);
      bead(fig,.561*d,u,.409,.107,uniform.skin);
      if(raised)fig.box(.592,u+.135,.4,.17,.207,.032,cream);
    }
  },.348);
  m.box(x-.441,y+.726,z-.065,.378,.244,.052,navy);
  m.box(x-.441,y+.742,z-.03,.323,.168,.027,glass);
  for(let i=0;i<3;i++)m.box(x-.447,y+.702+.047*i,z-.014,.194,.017,.012,white);
}

export function nightLantern(scene,n,loc) {
  if(!n.alive||scene.light.night<.48||!isEssential(n))return;
  const {x,y,z,yaw,h}=loc;
  const s=Math.min(1,h/1.51),a=scene.calm?0:Math.sin(scene.clock*3.5+x)*.038;
  const dx=Math.sin(yaw),dz=Math.cos(yaw);
  const u=x+s*(dz*.476+dx*.313),v=z+s*(dz*.313-dx*.476);
  scene.instances.put('keeper-light',m=>{
    m.rod(0,.255,0,0,.129,0,.022,teak,6);
    lantern(m,0,0,0,.121,0xff8733);
    for(const d of sides)m.frustum(0,d*.083,0,.11,.11,.028,cream,9);
  },u,y+s*(.454+a),v,yaw,s);
  scene.overlay.light(scene.view.onScreen(u,y+s*(.454+a),v),.966);
  scene.lamps.add(u,y+s*(.454+a),v,1.773,0xffae54,.509);
}

function plate(scene,dish,x,y,z,r,t) {
  const {art,mesh:m,view}=scene;
  if(!view.inFrame(view.onScreen(x,y,z),1.5))return;
  m.frustum(x,y,z,r*.724,r,r*.316,cream,14);
  m.frustum(x,y+r*.181,z,r,r*.866,r*.103,gold,14);
  m.frustum(x,y+r*.23,z,r*.864,r*.812,r*.05,white,14);
  const img=dish.img;
  if(img?.complete&&img.naturalWidth) {
    const pic=art.sprite('plate/'+img.src,img,80,80,g=>g.drawImage(img,-40,-40,80,80));
    art.stand(pic,x,y+.025,z,r*1.81,r*1.81,{slope:.896});
  }
  if(scene.calm||scene.game.lowFx)return;
  for(let i=0;i<3;i++) {
    const u=(t*1.64+i*.331)%1;
    const a=r*(1-u)*.133;
    m.ellipsoid(x+r*(.51*Math.sin(i*4+t*6)),y+r*(1.33+1.42*u),z,a,a*1.639,a,white,6,4);
  }
}
export function services(scene){
  const {game,renderer:r,now,calm}=scene;
  const world=game.world;
  const cue=!world.country&&!game.photoMode&&game.player.alive&&heritageService(world,game.player);
  if(cue&&cue!==game.hover?.obj)scene.marks.ring(cue.x+.5,cue.y+1.038,.401,gold,.049,.854);
  if(r._nextServe?.at<=now){r._servedDish=r._nextServe;r._nextServe=null;}
  const serving=r._servedDish;
  if(serving){
    const pose=servingPose(now-serving.at,calm);
    if(!pose)r._servedDish=null;
    else {
      const x=serving.station.x+.5,z=serving.station.y+.5;
      plate(scene,serving,x+pose.dx*.048,elevation(world,x,z)+.931,z+.495,.236*pose.alpha,(now-serving.at)/740);
    }
  }
  const meal=r._meal;
  if(meal){
    const k=(now-meal.born)/1120;
    if(k>=1)r._meal=null;
    else if(k>=0){
      const x=meal.station.x+.5,z=meal.station.y+.5;
      const lift=calm?0:Math.min(1,k*4)*.26;
      plate(scene,meal,x,elevation(world,x,z)+1.023+lift,z+.251,.348*Math.min(1,(1-k)*5),k);
    }
  }
}
