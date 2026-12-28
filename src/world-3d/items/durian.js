import {shade,teak,wood,sides,tau,stroke,seedOf} from './materials.js';
import {finish,surface} from '../../preview-3d/surfaces.js';
import {piping} from '../../preview-3d/modelling.js';

// Husk colour, aril colour, crown radius, length, spike length, spines
// per row on each half, taper, and the number of large arils in a chamber.
const fruit={
  durian:               [0x93a332,0xffdf7c,.321,.371,.075,12,.067,3],
  d13_durian:           [0x7e9932,0xff9a38,.305,.407,.061,13,.103,3],
  d24_durian:           [0x71914a,0xffdf89,.324,.373,.057,14,.081,2],
  red_prawn_durian:     [0x8b8742,0xff7943,.298,.436,.064,11,.132,2],
  golden_phoenix_durian:[0x9e9f42,0xffeda8,.279,.353,.049,14,.137,2],
  mao_shan_wang_durian: [0x789941,0xffc30d,.331,.411,.068,11,.159,2],
  black_thorn_durian:   [0x688456,0xff8729,.364,.377,.073,13,.041,2],
  golden_durian:        [0xe5a526,0xffaf08,.352,.429,.086,10,.046,3],
};

function stalk(m,h,z){
  surface(m,finish.bark,()=>{
    m.curve([[0,h-.035,z,.053,teak],[-.015,h+.051,z,.045,wood],
      [.024,h+.125,z,.036],[.032,h+.176,z,.046,teak],[.033,h+.182,z,.038,0xe0af67]],11);
    if(!m.coarse)for(let j=0;j<8;j++){
      const a=j*tau/8,s=Math.sin(a),c=Math.cos(a);
      m.sweep([[.072*s,h-.021,z+.072*c,.012,teak],[-.011+.049*s,h+.026,z+.049*c,.009,wood],
        [-.015+.044*s,h+.057,z+.044*c,.006,j%2?0xb07632:teak],
        [.022+.037*s,h+.128,z+.037*c,.001,teak]],5);
    }
  });
  surface(m,finish.wood,()=>{
    m.ellipsoid(.034,h+.181,z,.035,.006,.033,0xffd490,12,4);
    if(!m.coarse)piping(m,t=>[.033+.023*Math.sin(t*tau),h+.186,z+.021*Math.cos(t*tau)],12,.0018,0xce803e,4);
  });
}
function navel(m,id,h,r) {
  const king=id==='mao_shan_wang_durian',thorn=id==='black_thorn_durian';
  m.ellipsoid(0,-h,0,r*.326,.018,r*.322,thorn?0xbaa471:0xb88637,13,4);
  if(king||id==='golden_durian'){
    for(let i=0;i<5;i++)m.group(0,-h,0,tau*i/5,()=>{
      m.tri([-.051,-.023,.029],[.051,-.023,.029],[0,.016,r*.692],0x604021);
      m.tri([-.028,-.026,.025],[.028,-.026,.025],[0,.007,r*.569],0xd99b48);
    });
  }
  m.ellipsoid(0,-h-.017,0,.042,.011,.042,thorn?0x463227:0x74442c,9,4);
  if(thorn)m.sweep([[0,-h-.013,0,.032,0x342122],[-.014,-h-.077,.008,.009,0x241d26],
    [-.009,-h-.096,.01,0]],6);
}

// Latitude and longitude define the husk itself. The tips grow away from
// the surface normal. Ridges follow the five natural seams of the fruit.
function husk(m,id,whole) {
  const [c,,r,h,spine,segments,taper]=fruit[id],salt=seedOf(id)%47;
  const n=whole?segments*2:segments;
  const rows=13;
  function skin(x,y,d=0){
    // Stagger the spines along the five lobes. Hold the cut edges still
    // so both halves meet their pith even at the extremes of the husk.
    const lon=x*Math.PI/segments;
    const shift=(whole?1:Math.sin(lon))*(.106*Math.sin(y*2.42)+.043*Math.sin(lon*4+salt));
    const a=lon-Math.PI*.5+shift;
    const b=Math.PI*(y/rows-.5)+.036*Math.sin(lon*3+salt)*Math.sin(y/rows*Math.PI);
    const u=Math.sin(b),v=Math.cos(b);
    const seam=Math.cos(5*a+u*.37);
    const lobe=.077*seam+.037*Math.sin(a*2+salt)+.009*Math.cos(7*a+salt);
    const w=(r*(1-taper*u+lobe*v)+d*(.983+.196*seam))*v;
    return [Math.sin(a)*w+.02*Math.sin(b*2)*v,(h+d)*u,-Math.cos(a)*w*.954];
  }
  for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
    const a=skin(i,j),b=skin(i,j+1),d=skin(i+1,j+1),e=skin(i+1,j);
    const grain=(salt+i*17+j*31+i*j+3*i*i+Math.floor(8*Math.cos(j+salt)))%11;
    const valley=(i*5+2)%segments<2;
    const tint=shade(c,(valley?.783:.934)+.021*grain);
    if(j===0||j===rows-1||j===1&&(id==='mao_shan_wang_durian'||id==='golden_durian')){
      m.quad(a,b,d,e,shade(tint,.841));
      continue;
    }
    const q=.362+.026*grain,v=.438+grain*.024;
    const length=spine*(.638+.051*grain)*(valley?.66:1);
    const tip=skin(i+q,j+v,length);
    if(!m.coarse){
      // Broad leathery foot, darker gap and a smaller, lighter thorn at
      // the end. Curve the shoulders towards the stalk and away from the
      // five grooves. Both halves use the same latitude on a cut fruit.
      const root=[a,b,d,e],pivot=skin(i+q,j+v,.016);
      const rim=root.map(p=>p.map((x,k)=>x*.684+pivot[k]*.316));
      const point=skin(i+q+.033*Math.sin(i*2.47+j),j+v+.057,length);
      const top=shade(tint,.998+.029*grain),base=shade(tint,valley?.531:.677);
      for(let s=0;s<4;s++){
        const next=(s+1)%4;
        m.quad(root[s],root[next],rim[next],rim[s],s===1?tint:base);
        m.tri(rim[s],rim[next],point,s===1?shade(top,1.153):s===3?shade(tint,.793):top);
      }
      continue;
    }
    m.tri(a,b,tip,shade(tint,.941));
    m.tri(b,d,tip,shade(tint,1.182));
    m.tri(d,e,tip,tint);
    m.tri(e,a,tip,shade(tint,.793));
  }
}

function chamber(m,id,side) {
  const [c,flesh,r,h,,,,count]=fruit[id],pith=0xffedbc;
  surface(m,finish.foliage,()=>husk(m,id,false));
  // A pair of bevels around the rim show how thick the woody skin is.
  m.ellipsoid(0,0,-.011,r*.996,h*.984,.024,shade(c,1.171),20,8);
  m.ellipsoid(0,0,0,r*.935,h*.939,.024,pith,20,8);
  m.ellipsoid(0,-.012,.014,r*.797,h*.833,.016,0xcf974b,20,6);
  m.ellipsoid(0,0,.045,.027,h*.854,.041,0xfff3d6,10,6);
  for(const sign of sides){
    const n=sign===side?count:2;
    for(let i=0;i<n;i++){
      const pos=((i+.5)/n-.5)*1.333;
      const x=r*sign*(.409-.117*Math.abs(pos)),y=pos*h;
      const q=h*.68/n,w=r*(n===2?.309:.274)*(i===0?1:.91);
      const hue=shade(flesh,.931+.047*(i+1)+(sign===1?.02:0));
      m.group(x,y,.039,0,()=>{
        const hook=sign*w*(id==='red_prawn_durian'?.78:.397);
        m.lathe([
          [-q,0,0,shade(hue,.849),0,0,-hook*.6],
          [-q*.76,w*.76,w*.825,hue,.014],
          [-q*.29,w,w*1.081,hue,.023,0,hook*.156],
          [q*.17,w*.897,w*1.066,shade(hue,1.068),.032],
          [q*.591,w*.837,w*.815,shade(hue,1.103),.026,0,-.281*hook],
          [q*.868,w*.529,w*.438,shade(hue,1.145),.009,0,-.616*hook],
          [q,0,0,0xffefad,.002,0,-hook],
        ],11,true);
        stroke(m,[[sign*w*.404,-q*.242,w*1.182],[sign*w*.43,q*.074,w*1.255],
          [sign*w*.341,q*.369,w*1.137]],.006,shade(hue,1.199),5);
      },1,-.023,sign*pos*.372);
    }
  }
  if(side===-1)stalk(m,h,-.021);
}
export function durian(m,id,mode='whole'){
  if(id==='rescue_durian')id='mao_shan_wang_durian';
  const [,,r,h]=fruit[id];
  if(mode==='split'){
    for(const d of sides)m.group(d*(r+.072),h+.028,0,-.262*d,()=>chamber(m,id,d),1,-.342,-d*.122);
  }else{
    m.group(0,h+.041,0,.14,()=>{
      surface(m,finish.foliage,()=>husk(m,id,true));
      navel(m,id,h,r);stalk(m,h,0);
    },1,mode==='base'?-1.841:0,mode==='base'?0:.088);
  }
}
