import {sides,shade,gold,pearl} from '../creatures/shapes.js';
import {vane} from '../creatures/vanes.js';
import {bead} from '../../preview-3d/models/figure.js';

const wood=0x6f3f27,brass=0xb26a2b,iron=0x595477,ink=0x332843,red=0xab2837;
function roll(m,c,level){
  m.group(0,level,-.229,0,()=>{
    m.lathe([[-.309,.037,.04,wood],[-.274,.109,.104,c],[-.186,.116,.099,c],
      [.209,.113,.101,c],[.261,.104,.099,c],[.289,.058,.056,wood]],12,true);
    for(const d of sides)m.frustum(0,.142*d,0,.121,.121,.059,wood,10);
  },1,0,1.571);
}

function pauldron(m,p,c,d,mail){
  const {rays,stage,habitat,fan}=p.form;
  const colour=habitat?shade(c,.738):c;
  const f=mail?gold:stage==='elder'?pearl:brass;
  m.group(.22*d,.126,-.017,.164*d,()=>{
    m.lathe([[-.039,.14,.149,colour],[-.021,.164,.163,f],[-.004,.166,.168,f],
      [.036,.132,.142,colour],[.074,.063,.064,colour],[.082,0,0,f]],11,true);
    const fringe=Math.min(rays+1,m.coarse?4:8);
    for(let i=0;i<fringe;i++){
      const u=i/(fringe-1),a=.234+2.678*u;
      const x=d*Math.sin(a),z=Math.cos(a);
      if(mail||stage==='dire'||stage==='feral'){
        m.sweep([[x*.081,.027,z*.095,.031,colour],[x*.122,.077,z*.127,.024,f],
          [x*.196*fan,.154+.049*(i%2),z*.186,.002,pearl]],6);
      }else{
        m.curve([[x*.124,.014,z*.154,.016,wood],[x*.161,-.033,z*.148,.019,f],
          [x*.193,-.102,z*.164,.009,gold]],6);
      }
    }
  },1,.174,-d*.223);
}
function trailing(m,p,d,c,r,cloth){
  const {t,step,hit}=p;
  const row=[];
  for(let i=0;i<=7;i++){
    const u=i/7;
    const x=d*(.144+.116*u+.167*u*u*r);
    const y=.164+.018*Math.sin(u*4)-.391*u+.094*u*u*hit;
    const z=-.15-(.263+.113*hit)*u+.082*u*Math.sin(u*3+t*5.8+step);
    const w=.045+.073*Math.sin(u*3);
    row.push([[x-w,y+.043*d,z],[x+w,y-.038*d,z-.018]]);
  }
  vane(m,row,c,cloth,{camber:.018,vein:shade(c,1.34)});
}

// Kept below the jaw and clear of the hand sockets. The upper edge of
// a tabard, pack, rope, quiver or rank insignia sits under the collar.
export function uniform(m,p,c){
  const {stage,habitat,rays,reach,rank}=p.form||{};
  if(!stage&&!habitat)return;
  const {key}=p;
  const bright=stage==='celestial'||stage==='divine',old=stage==='elder'||stage==='ancient';
  const band=key==='bandit'||key==='outlaw';
  if(!stage||stage==='young'||stage==='wild')roll(m,band?red:shade(c,1.384),.129);
  if(habitat&&band){
    for(let i=0;i<3;i++){
      const u=.25-.069*i;
      m.curve([[-.174,.119,-.057,.019,wood],[-.197,.088,.122,.018,brass],
        [-.111,.014-.041*i,.177,.019,wood],[.076,.017-.039*i,.201,.018,brass],
        [.191,.119,.134,.018,wood],[.183,u*.63,-.009,.011,wood]],7);
    }
  }
  if(band){
    const n=stage==='young'?2:Math.min(rays,7);
    for(let i=0;i<n;i++){
      const t=i/(n-1),x=t*.361-.171;
      m.group(x,.038+.119*t,.19-.032*Math.abs(t-.5),0,()=>{
        m.frustum(0,.002,0,.031,.031,.106,wood,6);
        m.frustum(0,.059,0,.031,.027,.029,brass,6);
        bead(m,0,.077,0,.023,gold);
      },1,.056,.441);
    }
  }
  for(const d of sides){
    if(old||rank>=5||stage==='feral')pauldron(m,p,key==='skeleton'?iron:c,d,bright);
    if(habitat||bright||stage==='mythic')trailing(m,p,d,
      bright?0x365f9f:red,reach,bright?gold:shade(c,1.448));
  }
}

export function helm(m,p){
  const {stage,habitat,rays}=p.form||{};
  if(!stage&&!habitat)return;
  const high=stage==='elder'||stage==='dire';
  if(stage==='young'&&!habitat)return;
  m.lathe([[.113,.256,.24,wood],[.151,.26,.253,high?gold:ink],[.177,.256,.241,brass],
    [.224,.214,.212,iron],[.282,.119,.107,iron],[.305,0,0,brass]],12,true);
  for(const d of sides){
    m.block(.218*d,.088,.072,.06,.187,.134,iron,.018);
    bead(m,.237*d,.079,.14,.026,gold);
    if(stage==='feral'||stage==='wild')m.curve([[.179*d,.181,0,.053,brass],[.296*d,.236,.027,.048,pearl],
      [.328*d,.351,-.031,.029,pearl],[.292*d,.419,-.102,.002,wood]],7);
  }
  if(high)for(let i=0;i<rays;i++){
    const z=-.167+.062*i;
    m.curve([[0,.192,z,.04,wood],[0,.293,z-.044,.048,red],
      [0,.482-.009*(i-3)**2,z-.107,.021,gold]],8);
  }
}
