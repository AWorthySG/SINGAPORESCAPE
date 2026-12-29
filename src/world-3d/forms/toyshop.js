import {iris,cheek,sides,gold,pearl,dark} from '../creatures/shapes.js';
import {bead,badge,rigid} from '../../preview-3d/models/figure.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import {vane} from '../creatures/vanes.js';
import {bow} from './trimmings.js';

const cranberry=0x98243b,red=0xeb2638,cream=0xfff2d6,pine=0x16605c,lemon=0xffeb83,
  toffee=0xc77b28;

function eyes(m,angry=false){
  for(const d of sides){
    m.ellipsoid(.112*d,.008,.009,.051,.067,.029,dark,12,6);
    iris(m,.112*d,.013,.023,.044,cranberry,pearl,.844);
    cheek(m,.159*d,-.061,.011,.041);
    if(angry)m.curve([[.039*d,.041,.031,.008,dark],[.121*d,.072,.034,.017,dark],
      [.191*d,.081,.007,.003,dark]],6);
  }
  m.ellipsoid(0,-.059,.019,.051,.06,.016,dark,12,6);
  m.ellipsoid(0,-.083,.033,.036,.033,.008,0xff7291,10,5);
}

// Every star point shares its valley with the next pair of ribs. Both
// layers of fabric and the bridle are attached to the same moving frame.
function sail(m){
  const r=.241,s=.559,a=Math.PI/5;
  for(let i=0;i<5;i++)m.group(0,0,0,0,()=>{
    const tip=[0,s,0];
    for(const d of sides){
      const v=[r*d*Math.sin(a),r*Math.cos(a),0];
      m.tri([0,0,.133],v,tip,d===1?gold:lemon);
      m.tri([0,0,-.116],tip,v,d>0?red:cranberry);
      m.rod(...v,...tip,.014,red,6);
      m.rod(...tip,0,0,-.116,.012,toffee,6);
      for(let j=0;j<3;j++){
        const point=(u,b)=>[b*v[0],u*s+b*r*Math.cos(a),.133*(1-u-b)+.005];
        const u=.321+.176*j,f=.451-.147*j;
        m.tri(point(u,.049),point(u,f),point(u+.122,.034),j===1?red:cranberry);
      }
    }
    m.rod(0,.159,.103,0,.453,.032,.009,cream,5);
    badge(m,0,.174,-.104,.048,gold,4);
  },1,0,i*Math.PI*.4);
  m.ellipsoid(0,0,.093,.205,.18,.054,gold,14,7);
  m.group(0,.031,.131,0,()=>eyes(m,true),.879);
}

export function starKite(m,p){
  const {hit,t}=p,h=.743+.074*Math.sin(t*4.327)-hit*.109;
  m.group(0,h,.156+.294*hit,.139*p.step,()=>{
    surface(m,finish.paper,()=>rigid(m,'festival kite',sail,m.coarse));
    const strip=[];
    for(let j=0;j<=16;j++){
      const f=j/16;
      const x=-.41*f+.076*f*Math.sin(f*9.337-t*5.163);
      const y=-.059-.613*f+f*f*(.183-.061*hit+.107*Math.cos(9.41*f+t*4.647));
      const z=-.066-(.48+.363*hit)*f-.114*f*f;
      const w=.043+.009*Math.sin(t*4.33+j);
      strip.push([[x-w,y,z+.016],[x+w,y-.011,z-.016]]);
      if(j===9||j===14)m.group(x,y,z,.29*Math.cos(4.4*t+f),()=>{
        bow(m,0,0,0,pine,.594);
      },1,-.07,.31*Math.sin(4.198*t+f));
    }
    vane(m,strip,red,cranberry,{camber:.017,band:.119,vein:0xfa6933});
    m.sweep(strip.map(([a,b])=>[(a[0]+b[0])/2,a[1]+.002,a[2]-.026,.008,toffee]),5);
  },1,-.189+.414*hit,.193*Math.cos(3.414*t));
}

function parcelBox(m){
  m.block(0,0,0,.621,.461,.506,red,.067);
  m.block(0,.194,0,.677,.127,.549,cranberry,.033);
  for(const d of sides){
    m.block(0,-.014,d*.247,.102,.449,.029,gold,.013);
    m.block(.308*d,-.013,0,.028,.45,.091,gold,.012);
    m.block(0,.194,d*.278,.107,.126,.017,gold,.008);
    m.block(.338*d,.194,0,.017,.119,.092,gold,.008);
    for(let j=-1;j<=1;j++){
      badge(m,d*.226,-.034+.096*j,.256,.027,j?0xffae4c:cream,4);
      m.group(-.14*d,-.049+.101*j,-.257,Math.PI,()=>badge(m,0,0,0,.033,gold));
    }
    m.group(d*.313,-.031,.116,d*1.571,()=>badge(m,0,0,0,.06,lemon,6));
  }
  m.block(0,.255,0,.101,.029,.562,gold,.006);
  m.block(0,.255,0,.669,.027,.087,gold,.006);
  m.group(0,-.029,.262,0,()=>eyes(m,true));
}

export function parcel(m,p){
  const {t,hit,step}=p;
  for(const d of sides){
    const stride=d*step,up=Math.max(0,stride);
    m.group(.186*d,.094+.131*up,.027+.137*stride,d*.193,()=>{
      m.rod(0,.007,0,0,.19,-.043,.046,red,8);
      m.lathe([[-.071,0,0,cranberry],[-.069,.091,.137,cranberry,.037],
        [-.034,.107,.147,gold,.043],[.033,.099,.132,red,.032],
        [.061,.091,.091,cranberry],[.103,.089,.091,cream],[.121,0,0,cream]],12,true,true);
      m.curve([[0,.008,.099,.051,red],[0,.023,.173,.037,cranberry],
        [0,.099,.186,.018,red],[0,.076,.137,.003,cranberry]],7);
      bead(m,0,.093,.177,.028,gold);
    },1,-.166*stride);
  }
  m.group(0,.444+.086*Math.abs(step),.143*hit,.097*step,()=>{
    rigid(m,'parcel body',parcelBox,m.coarse);
    for(const d of sides){
      const path=[];
      for(let j=0;j<=13;j++){
        const a=j*Math.PI/6.5,f=(1-Math.cos(a))*.5,s=Math.sin(a);
        const x=.269*f*d,y=.292+.135*f+.099*s+.034*f*Math.sin(t*5+step*d);
        path.push([[x,y,-.054-.083*f],[x+.036*d,y-.037,.044+.118*f]]);
      }
      vane(m,path,gold,toffee,{axis:[0,1,0],camber:.025,vein:lemon});
      const end=.124+.036*d*step;
      vane(m,[[[0,.309,-.044],[0,.309,.066]],[[.218*d,.299,-.018],[.238*d,.321,.076]],
        [[.358*d,.274,0],[.369*d,.29,.097]],[[.41*d,end,-.01],[.397*d,end-.043,.084]]],
        gold,lemon,{axis:[0,1,0],camber:.013});
    }
    m.block(0,.331,0,.124,.116,.157,gold,.031);
  },1,.279*hit,.127*step);
}
