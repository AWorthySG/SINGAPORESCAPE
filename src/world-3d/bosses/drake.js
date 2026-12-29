import {turnTail,spines} from './streamers.js';
import {riftMantle,gardenBack,flare} from './rift.js';
import {joint,bead,gem,badge,shade,flame,sides,brass,gold,cream,pink,ice} from './forms.js';
import {tuft,snow,sculpture} from './finish.js';
import {fin} from './fins.js';
import {dragonKind,dragonHead} from './whiskers.js';
import {crownSeat} from './sinuous.js';
import {coils} from './coils.js';
import {kiln} from './kiln.js';
import {trunk,talonLeg} from '../creatures/hide.js';
import {mantleScales} from '../creatures/dragons.js';
import {vane,vaneTip} from '../creatures/vanes.js';
import {plate} from '../creatures/contour.js';

// The inner membrane stretches from the shoulder to the body. Each
// outer panel spans two wing fingers and bows between their pointed tips.
function membrane(m,p,d){
  const kiln=p.form?.lair;
  const lift=(kiln?.536:.132)+.117*Math.sin(p.t*5.92)+.354*p.prep-.563*p.drive;
  const hot=p.arm?0x782937:0xc22918,ember=p.arm?0xb75b4a:0xff9025;
  m.group(.157*d,.491,-.077,-.156*d,()=>{
    const wrist=[.329*d,.565,-.173];
    const fingers=[[.816,.421,-.388],[.79,.163,-.454],[.671,-.019,-.511],
      [.452,-.103,-.463],[.209,-.103,-.339],[.018,-.182,-.272]];
    m.curve([[0,-.011,0,.074,p.c],[.122*d,.172,-.126,.052,p.c],
      [.235*d,.486,-.149,.046,0xba1c20],[...wrist,.049,ember],
      [.538*d,.582,-.231,.033,0xc44220],[.773*d,.515,-.321,.019,ember],
      [.827*d,.416,-.388,.002,cream]],9);
    m.sweep([[...wrist,.043,brass],[.341*d,.643,-.188,.034,gold],
      [.431*d,.72,-.226,.001,cream]],8,true);
    if(kiln){
      fingers[1]=[.972,.114,-.443];
      fingers[2]=[.814,-.217,-.534];
      fingers[3]=[.572,-.198,-.53];
      if(!p.arm)flare(m,d,wrist);
    }
    const edge=fingers.map(([x,y,z],i)=>[x*d,y+Math.sin(6.21*p.t-.362*i)*.039,z]);
    const point=edge[0];
    const tendon=[[.537*d,.577,-.232],[.768*d,.511,-.321]];
    const chord=t=>wrist.map((v,k)=>v+(point[k]-v)*t);
    vane(m,[[chord(.013),wrist],[chord(.372),tendon[0]],
      [chord(.828),tendon[1]],[chord(.994),point]],hot,ember,{camber:.011});
    const panels=[];
    for(let i=0;i<edge.length;i++){
      const to=edge[i],from=edge[i-1];
      if(i){
        const strip=[];
        for(let j=0;j<=4;j++){
          const t=j/4,dip=Math.sin(Math.PI*t);
          const end=to.map((v,k)=>(v*t+from[k]*(1-t))*(1-.173*dip)+wrist[k]*.173*dip);
          strip.push([end.map((v,k)=>v*.018+wrist[k]*.982),end]);
        }
        const skin=vane(m,strip,hot,ember,{vein:p.arm?0xbc5547:0xfc5537,camber:.027});
        if(!m.coarse&&!p.arm){
          for(let j=0;j<3;j++){
            const t=.292+.218*j;
            vaneTip(m,skin(t,.97,.008),skin(t+.076,.814,.016),
              skin(t-.102,j===1?.477:.62,.009),[.012*d,.013,.006],gleaming[j],ember);
          }
        }
        panels.push(...strip.slice(1).map(r=>[...r[1],.007,ember]));
      }else panels.push([...to,.012,gold]);
      m.sweep([[...wrist,.026,p.c],to.map((v,k)=>v*.674+wrist[k]*.326).concat(.015,ember),
        [...to,.004,cream]],7,true);
    }
    m.sweep(panels,5,true);
    // Tension at the leading edge follows the wrist through a downstroke.
    vane(m,[[[0,-.052,0],[0,.014,0]],[edge.at(-1),[.127*d,.18,-.121]],
      [edge.at(-2),[.227*d,.455,-.174]],[chord(.015),wrist]],hot,ember,{camber:.022});
  },kiln?1.037:.924,-.121,d*lift);
}
const gleaming=[0xffc339,0xfff49e,0xffcb47];

function plates(m,p,s,chip){
  const {c,k}=p;
  const r=s.glass?.212:s.round?.246:.222;
  const h=s.glass?.152:s.round?.211:.202;
  const flank=trunk(m,c,s.pale,r,h,chip);
  if(!chip&&!p.form?.lair)spines(m,p,s);
  if(chip)return;
  if(s.stone||s.jade||s.round||s.fire)mantleScales(m,{key:p.key},flank,c,k);
  for(let i=-2;i<=2;i++){
    const z=i*.137-.103;
    const hue=s.glass?0xe45387:s.round?0x983499:s.jade?0x128464:k;
    const light=s.glass?pink:s.round?pink:s.jade?0xadf5a5:s.fire?0xffd643:cream;
    const [,v]=flank(z,0);
    m.curve([[0,v-.037,z,.051,hue],[0,v+.028,z-.026,.049,hue],
      [0,v+.092,z-.086,.023,light],[0,v+.126,z-.149,.001,light]],8);
    for(const d of sides){
      const paint=s.glass?p.k:s.stone?0xc39953:shade(c,1.283);
      const [x,y]=flank(z,d*.957,.012);
      plate(m,flank,z,d*.957,.082,.371,paint,.034);
      if(s.round){
        const line=[.417,.758,1.142,1.479,1.872].map((a,j)=>{
          const [u,v,w]=flank(z-.04+j*.019,d*a,.025);
          return [u,v,w,[.002,.008,.01,.008,.001][j],j===2?ice:0x879aff];
        });
        m.sweep(line,6,true);
      }
      if(s.stone||s.jade)m.sweep([[x,y-.014,z,.039,c],[x+.059*d,y+.035,z-.033,.036,paint],
        [x+.097*d,y+.094,z-.109,.001,cream]],8);
      if(s.glass)m.group(x,y,z,d*1.449,()=>gem(m,0,0,0,.044,ice));
    }
  }
}
function forepaw(m,p,s,d,b,y){
  const leader=b>0&&d<0,reach=leader?p.drive:0;
  const {c,step,prep}=p;
  const x=d*(s.glass?.231:s.round?.246:.224),h=.054+.087*Math.max(0,d*step*b)+.114*reach+(leader?.064*prep:0);
  const z=b*.234+d*b*step*.069+reach*.264-.046;
  const limb=chip=>{
    talonLeg(m,d,b>0,x,h,z,y,c,s.glass?0xfff4be:s.stone?0x624438:cream,chip);
    if((s.fire||s.stone)&&!chip){
      m.ellipsoid(x,h+.079,z-.038,.066,.022,.067,s.stone?0x947557:brass,8,5);
      gem(m,x,h+.093,z+.035,.036,gold);
    }
    if(s.round&&!chip)m.sweep([[x,h+.039,z+.018,.018,0x672698],
      [x+.046*d,h+.036,z-.004,.016,ice],[x+.083*d,h+.067,z-.051,.001,pink]],6,true);
  };
  if(leader&&!s.glass)joint(m,p,1,x,h,z+.095,.121,limb);
  else limb(false);
}

// Re-sample the same throat line for the ventral scales and their
// edges. The collar then flexes with the neck while the jaws lunge.
function forestThroat(m,head,y,pale) {
  const [x,h,z]=head;
  const rows=[];
  for(let i=0;i<=5;i++){
    const t=i/5,b=(1-t)*(1-t),v=t*t;
    const width=.119-.038*t,part=2*t*(1-t);
    const cx=x*t,cy=(y-.083)*b+(y+.142)*part+(h-.046)*v;
    const cz=.191*b+.296*part+(z+.039)*v;
    rows.push([cx,cy,cz,width,pale]);
    if(i!==5){
      const c=i%2?0xffe3a4:cream;
      m.curve([[-1,0],[-.748,.599],[0,.962],[.748,.599],[1,0]].map(([a,t])=>
        [cx+width*a,cy-.024*t,cz+width*t,.006+.008*t,c]),6);
    }
  }
  m.sweep(rows,14);
}
function lowDrake(m,p,s,head){
  const {key,c,k,drive,prep,beat,step}=p;
  const [x,h,z]=head;
  const y=(s.glass?.249:s.round?.322:.371)+.057*Math.abs(step)+.016*beat;
  const wag=.081*Math.sin(p.t*3.387),swipe=.13*drive;
  const tail=[.538+wag,.426+.106*beat+.086*prep,-.512-swipe];
  const path=[[0,y-.059,-.285,.109,c],[.047,.211,-.474,.119,c],[.183,.147,-.628,.096,c],
    [.349+.24*wag,.127,-.724,.077,c],[.527+.59*wag,.206,-.701-.61*swipe,.058,c],
    [.586+.891*wag,.309+.046*beat,-.612-.806*swipe,.046,c],[...tail,.031,c],
    [tail[0]-.041,tail[1]+.071,tail[2]+.037,.003,k]];
  turnTail(p,path,tail,wag,swipe);
  m.curve(path,11);
  if(p.form?.lair&&!p.arm)gardenBack(m,p,s,y,tail);
  for(let i=2;i<6;i++){
    const [x,h,a,r]=path[i];
    const hue=s.glass?0xec5699:s.round?0xa038a7:s.jade?0x198248:s.fire?0xf77a1c:0xc39545;
    m.sweep([[x,h+r*.432,a,r*.537,hue],[x+.057,h+r*.912,a-.026,r*.433,hue],
      [x+.109,h+.107,a-.044,.001,shade(hue,1.326)]],8,true);
  }
  if(s.glass){
    m.curve([[...tail,.059,c],[tail[0]-.068,tail[1]+.146,tail[2],.061,0x2aaca9],
      [tail[0]-.227,tail[1]+.113,tail[2]+.021,.049,0x117e7a],
      [tail[0]-.217,tail[1]-.002,tail[2]+.039,.039,0x61dcc2],[tail[0]-.139,tail[1]+.022,tail[2]+.046,.003,cream]],9);
  }
  if(s.stone)for(let j=-2;j<=2;j++){
    const [a,b,z]=tail,dx=.073*j,dy=.213-.027*j*j;
    vaneTip(m,[a,b-.041,z-.022],[a+dx*.817,b+.39*dy,z+.055],
      [a+1.433*dx-.091,b+dy,z+.172],[.056,-.022*j,.021],
      j%2?0x418536:0x9cae28,0x1f663b,[0,-.123,1]);
  }
  if(s.jade||s.round)for(let j=-2;j<=2;j++){
    const [a,b,z]=tail;
    const tip=s.round?0x9853eb:0x18a969;
    vaneTip(m,[a,b-.059,z-.018],[a+.045*j,b+.073,z+.019],
      [a+.103*j,b+.211-.022*j*j,z+.058],[.054,-.011*j,.014],tip,s.round?ice:k);
  }
  if(s.stone||s.round)for(let j=1;j<6;j++) {
    const [u,h,z,r]=path[j];
    const ridge=s.stone?0xbaa753:0x9b399f;
    for(const d of sides)vaneTip(m,[u,h,z],[u+.038*d,h+r,z-.033],
      [u+.116*d,h+r+.128-j*.011,z-.13],[.047,.016,.017],ridge,s.stone?0xf4cf77:pink);
  }
  if(s.fire)flame(m,...tail,.173,gold,p.t);
  else if(s.jade)for(let i=-1;i<=1;i++)tuft(m,...tail,.64,i,k,0x9fed6e,i*.778);
  if(s.fire)for(const d of sides) {
    membrane(m,p,d);
    if(!p.arm)for(let j=0;j<3;j++)flame(m,d*(.211+.046*j),.449-.011*j,-.128*j,.281+.054*j,0xf47312,p.t+j);
  }
  joint(m,p,0,.133,y+.182,-.132,.169,chip=>{
    m.group(0,y,0,0,()=>sculpture(m,key+'/flank/'+c+'/'+chip,q=>plates(q,p,s,chip)));
    m.curve([[0,y,.093,.156,c],[.027,y+.066,.169,.149,c],
      [x,h-.072,z-.046,.119,c],[x,h,z,.098,c]],10);
    if((s.stone||s.jade)&&!chip)for(let i=0;i<6;i++){
      const u=i/6,back=.103*(1-u)+z*u-.101;
      const level=y+(h-y)*u;
      for(const d of sides)vaneTip(m,[0,level,back],[.096*d,level+.031,back-.076],
        [d*(.149-.007*i),level+.058,back-.196],[.017,.044,-.021],
        s.jade?0x139066:0x6f9626,i%2?k:cream,[d*.816,.311,.079]);
    }
    if(s.stone)forestThroat(m,head,y,s.pale);
    else if(!s.round&&!s.glass)m.curve([[0,y-.031,.236,.111,s.pale],[0,y+.058,.272,.088,s.pale],
      [x,h-.119,z+.054,.083,s.pale],[x,h,z+.023,.081,s.pale]],9);
  });
  for(const d of sides)for(const b of sides)forepaw(m,p,s,d,b,y);
  if(s.glass)return;
  const throat=s.stone?[x*.14,y-.015,.345+.014*drive]:[0,y-.014,.383+.118*drive];
  joint(m,p,2,...throat,.114,chip=>{
    if(chip)return;
    if(s.jade){
      m.group(...throat,0,()=>{
        m.ellipsoid(0,0,-.038,.094,.097,.059,brass,13,7);
        m.ellipsoid(0,0,.002,.078,.078,.078,cream,13,8);
        bead(m,-.021,.026,.069,.016,snow);
      });
    }else if(s.stone){
      m.group(...throat,0,()=>{
        for(const d of sides){
          m.curve([[d*.154,.07,-.154,.019,brass],[d*.128,.034,-.083,.023,gold],
            [d*.086,.021,-.021,.021,cream],[0,.015,-.019,.017,brass]],7);
          vaneTip(m,[0,-.012,-.018],[d*.08,-.021,-.013],[d*.136,.014,-.049],
            [.007,.035,0],0xb6b841,0x476c25);
        }
        gem(m,0,0,0,.069,0xe28429);
      });
    }else if(s.round){
      badge(m,0,y-.023,.353,.087,ice,5);
      gem(m,0,y-.023,.365,.043,0xdf5ebd);
    }else{
      gem(m,...throat,.101,gold);
      flame(m,0,y+.062,throat[2]+.087,.126+.106*prep,p.light,p.t);
    }
  });
}

export function dragon(m,p) {
  const s=dragonKind(p.key);
  const seat=s.long&&crownSeat(p);
  const x=(seat?seat[0]:0)+.041*p.beat;
  const height=seat?seat[1]:s.brick?.753:s.glass?.369:s.round?.519:s.fire?.713:s.jade?.65:s.stone?.721:.629;
  const y=height+.027*p.beat+.083*p.prep-(s.glass?.069:.158)*p.drive;
  const z=(seat?seat[2]:s.brick?.111:s.glass?.339:.264)-.087*p.prep+.316*p.drive;
  const head=[x,y,z];
  if(s.long)coils(m,p,s,head);
  else if(s.brick)kiln(m,p,s,head);
  else lowDrake(m,p,s,head);
  const yaw=.119*p.beat+.212*p.drive+(seat?seat[3]*(1-p.drive):s.brick?.213:s.jade?-.164:0);
  const scale=s.night?.872:s.jade?.883:s.stone?.858:s.glass?1.101:s.round?1.071:1;
  m.group(x,y,z,yaw,()=>{dragonHead(m,p,s);riftMantle(m,p,s);},scale,.331*p.drive-.16*p.prep);
}
