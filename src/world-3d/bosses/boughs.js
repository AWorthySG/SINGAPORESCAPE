import {daylight} from './buttress.js';
import {rainCrown,honeyTree} from './raincrowns.js';
import {canopyLife} from './rainwood.js';
import {boughTips} from '../../preview-3d/models/groves/boughTips.js';
import {spray} from '../../preview-3d/models/groves/newGrowth.js';
import {vane} from '../creatures/vanes.js';
import {blade} from '../creatures/foliage.js';
import {forks} from './crooks.js';
import {joint,shade,gem,bead,sides,gold,brass,gleam,cream,red,pink,teal,ice,blossom} from './forms.js';
import {crown,lance,frill} from '../../preview-3d/models/groves/foliage.js';
import {tau,sculpture,ink} from './finish.js';
const lime=[0x334814,0x426617,0x6d9220,0xaac926,0xe6ee4a];
const summer=[0x1a4622,0x287033,0x528929,0x8db929,0xd6d936];
const fall=[0x374126,0x537622,0x93b337,0xcbd64c,0xfbd644];

function clump(m,p,s,x,y,z,w,j){
  const g=s.hive||s.fig?lime:s.banyan?fall:summer;
  m.group(x,y,z,0,()=>{
    const flat=s.hive?.426:s.banyan?.364:s.fig?.459:.468;
    crown(m,g,w*.653,flat*w*.773,j,true);
    if(!m.coarse&&s.tembusu){
      boughTips(m,{p:g,shape:'fork'},w*.905,.673*w,j+.572,true,true);
    }
    const count=m.coarse===2?3:m.coarse||s.tembusu?4:s.banyan?8:6;
    for(let i=0;i<count;i++){
      const a=i*tau/count+j*.78;
      const r=w*(.351+.114*Math.sin(i*4.671));
      m.group(r*Math.sin(a),.181*w,r*Math.cos(a),a,()=>{
        if(s.fig){
          blade(m,w*.796,w*.276,.349,g[2+i%2],.034*Math.sin(i*2),true);
        }else if(!m.coarse&&i%2===0){
          spray(m,g,w*(s.banyan?.847:.738),j+.329*i,false);
        }else{
          lance(m,w*.226,w*.289,w*.767,-w*(s.hive?.183:.223),g[i%2+1],g[i%2+3]);
        }
      },1,.137*Math.cos(2.49*i),.257*Math.sin(3.37*j+i));
    }
    if(!m.coarse)m.group(0,w*(s.banyan?.204:.341),0,0,()=>{
      frill(m,g,.854*w,8,s.hive?.123:-.083,j*.374,false);
    });
    if(s.tembusu){
      const flower=(x,y,z,r)=>{
        m.rod(x*.42,y*.21,z*.46,x,y,z,.008,g[1],5);
        if(!m.coarse)m.group(x*.927,y*.836,z*.847,x>0?1.031:-1.147,
          ()=>lance(m,w*.17,w*.121,w*.461,-.029,g[1],g[3]));
        blossom(m,x,y,z,r,cream,gold);
      };
      flower(-w*.283,.348*w,w*.946,.371*w);
      if(j%2===0)flower(.48*w,.541*w,.807*w,.316*w);
    }
    if(s.fig)for(let i=-1;i<=1;i++) {
      const Y=-.112+.024*i*i,X=i*.051,Z=w*.723;
      m.rod(.016,.019,Z*.648,X,Y,Z,.007,0x834e23,5);
      m.ellipsoid(X,Y,Z,.031,.046,.036,i===0?0xe92736:0xb31a44,9,5);
      if(!m.coarse)bead(m,X-.005,Y+.014,Z+.032,.009,pink);
    }
  });
}
function lattice(m,chip){
  const plum=0x942f68;
  m.lathe([[-.073,.161,.161,plum],[.065,.212,.212,0xc53b7c],[.158,.283,.283,pink],[.231,.379,.379,0xf69ac1],
    [.33,.489,.489,plum],[.344,.481,.481,0xf281aa],[.208,.267,.267,plum],[.156,0,0]],20,true);
  for(let j=0;j<18;j++){
    const a=j*tau/18;
    if(chip&&j%3===1)continue;
    m.group(0,0,0,a,()=>{
      m.curve([[0,-.036,.153,.019,plum],[0,.117,.26,.022,plum],[0,.231,.397,.014,plum],[0,.327,.482,.011,plum]],6);
      m.curve([[-.081,.316,.47,.022,plum],[0,.366,.497,.024,0xd93a89],[.081,.316,.47,.018,plum]],7);
      for(let tier=0;tier<2;tier++){
        const h=tier?.168:.241,z=tier?.313:.406,w=tier?.061:.085;
        const rows=[[0,.45],[.041,.91],[.079,1],[.113,.721],[.141,.066]].map(([t,b])=>
          sides.map(d=>[d*w*b,h+t,z+t*.67]));
        vane(m,rows,tier?0xcf457c:j%2?pink:0xf494ca,plum,{camber:.02,vein:tier?pink:0xffc0e0});
        if(!m.coarse)m.curve(rows.map(r=>[...r[1],.006,plum]),5);
      }
      if(j%2===0)m.curve([[0,.171,.156,.022,plum],[0,.317,.262,.021,pink],[0,.394,.308,.019,0xd03579]],6);
    });
  }
  m.frustum(0,.247,0,.218,.198,.021,0x783a79,14);
  if(!chip)daylight(m);
  else gem(m,0,.251,.067,.048,ice);
}
function woodland(m,p,s){
  if(s.ghost){
    for(const d of sides){
      // The empty crown formed by stripped roots leans out of the mist.
      for(let i=0;i<3;i++){
        const x=(.166+i*.091)*d,h=.448-i*.059;
        m.curve([[.079*d,-.096,-.092,.073,p.c],[x,.118,-.101,.051,ink],
          [x*1.176,.228,-.248,.033,p.c],[x*1.173,h,-.136,.024,p.k],
          [x*1.421,h+.058,-.061,.001,ice]],7);
        if(!m.coarse)m.sweep([[x,.245,-.221,.024,p.c],[x*.841,.266,-.227,.016,p.k],
          [x*.816,.339,-.21,.002,ice]],5);
      }
    }
  }else if(s.bell){
    for(const d of sides){
      m.curve([[0,0,0,.097,p.c],[.163*d,.174,-.043,.041,p.c],
        [.329*d,.353,-.061,.027,brass],[.489*d,.313,.091,.014,brass]],7);
      m.group(.489*d,.313,.091,0,()=>{
        m.lathe([[-.161,.086,.086,gold],[-.136,.096,.096,brass],[-.09,.056,.056,gold],
          [-.03,.052,.052,brass],[.004,0,0,p.c]],10,true);
        bead(m,0,-.184,0,.035,gleam);
      });
    }
  }else if(s.tembusu){
    // The broad horizontal limb is the old tembusu's dominant gesture.
    m.curve([[-.079,-.128,0,.073,p.c],[-.278,.077,-.014,.06,p.c],
      [-.517,.021,.087,.058,p.c],[-.673,.138,.144,.04,p.c],[-.716,.221,.169,.011,p.k]],8);
    clump(m,p,s,-.71,.238,.158,.19,9);
    clump(m,p,s,-.593,.184,.126,.131,8);
  }else if(s.banyan){
    for(const d of sides)for(let i=0;i<3;i++){
      const x=(.349+.044*i)*d,z=-.181+.19*i;
      m.curve([[.086*d,.067,0,.057,p.c],[x*.741,.187,z,.037,p.c],
        [x,.17,z,.036,p.c],[x+.011*d,-.11,z+.047,.03,p.k],
        [x-.068*d,-.338+.041*i,z,.016,p.c],[x-.004*d,-.513+.041*i,z-.056,.003,p.k]],7);
      if(!m.coarse)blossom(m,x,.051,z+.051,.057,ice,gold,5);
    }
  }else if(s.fig){
    for(const d of sides){
      m.curve([[.11*d,.069,-.057,.086,p.c],[.189*d,.215,-.1,.055,p.c],
        [.158*d,.462,-.123,.033,p.c],[.267*d,.522,-.078,.011,p.k]],7);
      clump(m,p,s,.209*d,.517,-.08,.196,d+2);
    }
  }
}
function canopy(m,p,s,chip){
  const {c}=p;
  if(s.hive)return honeyTree(m,p,s,chip,clump);
  if(p.form?.lair)return rainCrown(m,p,s,chip,clump);
  if(s.pink){
    lattice(m,chip);
    if(!chip)for(let j=0;j<10;j++){
      m.group(0,.268,.009,j*tau/10,()=>{
        const r=.492+.039*(j%2);
        m.sweep([[0,-.032,.17,.016,ice],[0,.009,.381,.018,pink],[0,.105,r,.008,teal]],6);
        m.group(0,.11,r,0,()=>gem(m,0,0,0,.04,j%2?ice:gleam));
      });
    }
    return;
  }
  if(!chip)woodland(m,p,s);
  if(s.ghost||s.bell)return forks(m,p,s);
  const big=s.banyan, n=big?9:6;
  for(let i=0;i<n;i++){
    if(chip&&i%3===0)continue;
    const a=tau*(i+.5)/n, r=big?.453:s.tembusu&&i===1?.491:s.fig?.357:.272;
    const x=r*Math.sin(a),z=r*Math.cos(a)-.054,y=.149+(s.tembusu?.146:s.fig?.091:.061)*Math.sin(i*5.021);
    m.curve([[0,-.111,0,.064,c],[x*.466,-.034,z*.39,.076,c],[x*.797,.046,z*.71,.049,shade(c,1.321)],
      [x,y,z,.029,c]],7);
    clump(m,p,s,x,y,z,s.tembusu&&i===1?.129:big?.227:s.fig?.194:s.hive?.202:.183,i);
  }
  if(!chip)for(let i=0;i<4;i++){
    const x=i%2?.124:-.139,z=i>1?.121:-.119,h=.267+.025*i+(s.tembusu?.046*Math.cos(8*i):0);
    m.curve([[.021,-.003,.024,.069,c],[x*.372,.113,z*.459,.049,shade(c,1.112)],
      [x*.594,h-.066,z*.918,.033,c],[x,h,z,.02,c]],7);
    clump(m,p,s,x,h,z,big?.233:.179,i+1);
  }
}

export function crownOfTree(m,p,s,y) {
  m.group(0,y,.018,.049*p.beat,()=>{
    canopyLife(m,p,s);
    const grow=chip=>sculpture(m,'crown/'+(p.form?.id||p.key)+'/'+p.c+'/'+chip,q=>canopy(q,p,s,chip));
    if(s.pink)joint(m,p,2,.066,.213,.178,.197,grow);else grow(!!p.form?.lair&&p.arm);
  },1,.143*p.drive,.048*p.beat);
}
