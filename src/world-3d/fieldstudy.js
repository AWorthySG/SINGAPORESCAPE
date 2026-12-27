// A miniature field journal driven by the same clips, tools, finds and
// break-up motion as a live node. The specimen here is detached from the
// world, so seeking back and forth cannot gather anything or roll a drop.
import {fieldMoves,fieldPeriod,recovers} from '../data/fieldStudy.js';
import {OBJECTS} from '../data/objects.js';
import {HERO_CLIPS,sampleHeroClip} from '../render/heroanim.js';
import {hero} from '../preview-3d/actors.js';
import {rigid,brass,gold} from '../preview-3d/models/figure.js';
import {ease} from '../preview-3d/models/joints.js';
import {falling,regrow} from '../preview-3d/models/groves/harvest.js';
import {paintSite} from './paint/field.js';
import {growth,growthKey} from './groves.js';
import {fracture,exposed} from './field/minerals/mining.js';
import {gatherArc} from './gathered.js';
import {workingGear} from './items/working.js';
import {gearFor} from './kit.js';
import {contactPose} from './beats.js';


const colours={
  woodcut:[0x77443d,0x4d803e,0x86b845,0xb0ce4f],mine:[0x523d50,0x80747f,0xc19d7d,0xdfb97a],
  dive:[0x193d65,0x207fa1,0x4db6ba,0xa2e5db],excavate:[0x6b4833,0xb47241,0xe8b970,0xf5df8b],
  reclaim:[0x34354b,0x676780,0x9fa3ae,0xe3dbce],forage:[0x63443a,0x5d864e,0x92c36b,0xcad959],
};
function terrain(m,kind){
  const [base,border,soil,trim]=colours[kind]||colours.forage;
  m.frustum(0,-.206,0,1.601,1.697,.145,base,36);
  m.frustum(0,-.144,0,1.691,1.718,.049,brass,36);
  m.frustum(0,-.117,0,1.725,1.731,.023,gold,36);
  m.frustum(0,-.067,0,1.731,1.742,.084,border,36);
  m.frustum(0,-.019,0,1.745,1.674,.053,soil,36);
  for(let i=0;i<22;i++){
    const a=i*2.396,r=1.487+.129*Math.cos(i*5.813);
    m.group(r*Math.sin(a),.005,r*Math.cos(a),a,()=>{
      const s=.053+.023*(i%3);
      if(kind==='dive')m.ellipsoid(0,.022,0,.115,.004,.015,trim,6,3);
      else if(kind==='reclaim')m.box(0,0,0,.279,.017,.083,trim);
      else if(kind==='mine'||kind==='excavate')m.ellipsoid(0,.015,0,s,s*.68,s*.77,i%3?border:trim,6,4);
      else if(i%3){
        for(const d of [-1,1]){
          m.sweep([[0,0,0,.012,border],[.031*d,.068,0,.03,i%2?trim:border],[.076*d,.167-.02*d,.033,.003]],5);
        }
      }else m.ellipsoid(0,.009,0,.073,.018,.059,trim,6,3);
    });
  }
}
function reef(m){
  for(let i=0;i<11;i++){
    const a=i*.399+1.463,x=Math.sin(a)*1.393,z=Math.cos(a)*1.393;
    const h=.225+.127*(i%4);
    m.group(x,.012,z,a,()=>{
      m.ellipsoid(0,.068,0,.189,.116,.186,i%2?0x43759e:0x326586,7,4);
      for(const d of [-1,0,1]){
        const j=.118*d,high=h*(d?.73:1),c=i%3===1?0xff8670:i%3?0x79cc90:0xffbf6b;
        if(i%3===1){
          m.frustum(j,high/2+.087,0,.054,.071,high,c,8);
          m.frustum(j,.092+high,0,.056,.051,.015,0xa64351,8);
        }else{
          m.curve([[0,.105,0,.051,0x188998],[j*.64,high*.63+.072,.048,.058,c],
            [j*1.187,high+.127,-.021,.009,i%3?0xc2e453:0xffee97]],6);
        }
      }
    });
  }
}
function swimmer(m,a,yaw,actor,t,dip){
  // Hinge at the waist. The feet rise into a slow flutter as the face
  // comes down to the reef. Keep both mask and fins above the sand.
  const h=1.467-.654*dip+.052*Math.cos(t*3.968);
  const angle=1.069+.772*dip;
  m.group(a[0]+.197,h,a[2]+.083,yaw,()=>{
    m.group(0,-.691,0,0,()=>hero(m,{...actor,walk:.42,pace:8.63*t}));
  },.794,angle,.141*Math.sin(t*3.983));
  for(let j=0;j<7;j++){
    const f=(t*.737+j/7)%1,r=.046*(1-f*.571);
    m.ellipsoid(a[0]+.44+f*.122+.073*Math.sin(j),h-.159+.989*f,a[2]+.151+.192*Math.sin(j*4.59),r,r,r,0xbcfff4,7,4);
  }
}
function dirt(m,t,kind){
  if(t<0||t>.52)return;
  const wood=kind==='woodcut',gravel=kind==='excavate',wet=kind==='dive';
  for(let i=0;i<9;i++){
    const a=i*2.398,s=(i%3+1)*.23;
    const h=wood?.481:gravel?.234:.279;
    const y=h+t*(2.244+.91*s-7.807*t);
    if(y<0)continue;
    const r=.073+t*(.55+s);
    const colour=wet?0x9bedef:wood?i%2?0xe8ae61:0xffdd8c:gravel?i%2?0xb65629:0xd5a24c:i%2?0x73ad3c:0xbbdc4c;
    m.group(Math.sin(a)*r,y,Math.cos(a)*r-.284,a+t*5.538,()=>{
      m.ellipsoid(0,0,0,.023,.027,.046+.05*s,colour,5,3);
    },Math.min(1,(.52-t)*7),a-6*t);
  }
}
export function fieldStudy(game,m,s,clock,yaw,tilt,width,height,source) {
  const def=OBJECTS[s.id],kind=def.type,clip=fieldMoves[kind][0];
  const tree=kind==='tree',rock=kind==='rock',dive=kind==='dive';
  const node={objId:s.id,def,art:s.art};
  const id=tree?growthKey(node):s.id;
  const phase=clock%fieldPeriod;
  const beat=HERO_CLIPS[clip]?.beat??.7;
  const time=phase-1.224*beat;
  const u=Math.min(1,phase/1.224);
  const spent=time>0&&time<3.251&&recovers(def);
  const strength=tree||rock?1:dive?.856:.95;
  const yawTool=1.145,sn=Math.sin(yawTool),cs=Math.cos(yawTool);
  const gap=tree?1.222:rock?1.255:kind==='reclaim'?1.199:1.097;
  const [h,r]=tree?growth(id):[1.854,.617];
  const a=[-.5*gap*sn,0,-.5*gap*cs],b=[-a[0],0,-a[2]];
  const kit=s.anglerKit??(game.equipment?gearFor(game,game.jobClass):null);
  const lead=s.angler||game.jobClass||'merchant';
  const {ch}=sampleHeroClip(clip,u,{kind:'skill'});
  const motion=dive?ease(phase,0,.853)-ease(phase,.901,2.331):0;
  const tool=s.implement??(game.equipment?workingGear(game,clip):null);
  const actor={classId:lead,kit,phase:u,reach:gap/.873,gather:clip,channels:ch,
    time:clock,implement:tool,prop:s.product,diving:dive?{depth:motion}:null,...contactPose(u,[beat])};
  const palette=kind==='reclaim'?kind:clip;
  s.animated=true;
  rigid(m,'journal/ground/'+palette,surface=>{terrain(surface,palette);if(dive)reef(surface);});
  m.ellipsoid(a[0],.014,a[2],.426,.006,.317,dive?0x3b8fa0:0x606243,18,3);
  m.ellipsoid(b[0],.015,b[2],r*.872,.008,r*.634,rock?0x765f4e:dive?0x408486:0x647034,18,3);
  s.floor=m.count;
  m.group(b[0],.013,b[2],0,()=>{
    const face=spent?'empty':'full';
    const show=()=>source(game,m,{id:s.id,art:s.art,mode:face,kind:s.kind,crop:s.crop},clock);
    // The character works on the player-facing side of the node.
    const shake=rock||tree?Math.sin(45*time)*.036*(1-ease(time,0,.327))*(time>=0):0;
    m.group(shake,0,0,0,show);
    if(spent&&tree) {
      paintSite(m,node,()=>falling(m,id,time,yawTool,0,1));
      if(time>2.19)regrow(m,id,(time-2.19)/1.061);
    }
    if(spent&&rock&&time>2.19)exposed(m,id,(time-2.19)/1.061);
    m.group(0,0,0,yawTool,()=>{
      if(rock)fracture(m,id,time,spent,0,false);
      else if(!(tree&&spent)&&kind!=='reclaim')dirt(m,time,clip);
    });
  },strength);
  if(dive)swimmer(m,a,yawTool,actor,phase,motion);
  else m.group(a[0],.019,a[2],yawTool,()=>hero(m,actor),.873);
  if(s.product)gatherArc(m,s.product,time/.914,[b[0],kind==='reclaim'?.953:.533,b[2]],
    [a[0],dive?.966:.482,a[2]],1,1,yawTool,false);
  s.actorsEnd=m.count;
  const c=Math.cos(yaw),j=Math.sin(yaw),k=Math.cos(tilt),l=Math.sin(tilt);
  const right=[c,0,j],up=[l*j,k,-l*c],forward=[j*k,-l,-c*k];
  const sceneH=Math.max(2.045,h),mid=sceneH*.427;
  const focal=Math.min(width/(tree?5.014:4.008),height/(sceneH+.59+2.348*Math.abs(l)));
  return {parallelView:true,width,height,focal,right,up,forward,eye:[-forward[0]*8,mid-forward[1]*8,-forward[2]*8]};
}
