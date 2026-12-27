import { PROPERTIES } from '../../game/personal.js';
import { pigment } from '../groves.js';
import { white, cream, teak, wood, cedar, red, jade, sea, glass, brass, gold, navy, indigo, stone,
  sides, tau, badge, bead, loop, plank, plantPot, rosette, blossom, shade, lantern } from '../ports/masonry.js';
import { replica } from '../replica.js';
import { roomPiece } from './decor.js';

// The same 0..100 floor plan is shared with the flat editor and with friends.
// A wider margin than the furniture centres keeps tables off the walls.
function layout(p){
  const w=6+p*.496,d=4.4+p*.238;
  return {w,d,dx:w-1.52,dz:d-1.24};
}
function windowBay(m,p,x,y,z,w,trim) {
  const classic=p===5||p===0;
  const h=classic?1.526:1.377;
  const n=classic?4:p>=4?6:5;
  m.group(x,y,z,0,()=>{
    m.box(0,0,0,w+.136,h+.158,.121,trim);
    m.box(0,0,.069,w,h,.07,p===4?0x3297bc:0x88dde4);
    // Reflections, city and water seen through the panes.
    for(let i=0;i<11;i++){
      const f=i/11-.4545,k=.212+((i*7+p*17)%11)*.031;
      m.box(w*f,-h*.5+k*.5,.112,w*.081,k,.032,(i+p)%2?glass:0x70acc6);
      if(i%2)m.box(w*f,-h*.5+k-.116,.135,w*.051,.065,.019,0xdff7f3);
    }
    if(p===4) {
      for (let j=-1;j<=1;j++)m.box(.36*j,-.043,.146,.17,.754,.042,0x256182);
      m.block(0,.336,.153,1.353,.126,.068,0xffe592,.052);
    }
    if(p===6||p===5)for(let i=-1;i<=1;i++){
      m.ellipsoid(.438*i,-.378,.156,.317,.404,.082,i===0?jade:0x7fbc5c,9,5);
    }
    if(classic){
      for(const a of sides){
        m.box(a*(w*.5+.162),0,.14,.326,h+.05,.088,trim);
        for(let i=-4;i<=4;i++)m.box(a*(w*.5+.162),i*.137,.203,.278,.075,.052,sea);
      }
    }
    for(let i=0;i<=n;i++)m.box((i/n-.5)*w,0,.211,.039,h+.021,.049,white);
    for(const k of [-.5,.184,.5])m.box(0,k*h,.214,w+.042,.041,.065,white);
    m.block(0,-h*.5-.056,.186,w+.343,.127,.363,trim,.021);
    if(!classic) {
      m.rod(-w*.6,.853,.198,w*.6,.853,.198,.034,brass,7);
      for(const a of sides) {
        for(let i=0;i<4;i++){
          const x=a*(w*.472+.068*i);
          m.ellipsoid(x,.022,.292,.091,.882,.091,i%2?cream:0xffe0b2,7,5);
          m.frustum(x,-.056,.294,.093,.09,.069,gold,7);
        }
      }
    }
  });
}
function poster(m,p,x,y,z,w) {
  m.group(x,y,z,0,()=>{
    m.block(0,0,0,w,w*1.236,.095,teak,.039);
    m.box(0,0,.056,w*.911,w*1.143,.049,gold);
    m.box(0,0,.091,w*.871,w*1.101,.046,cream);
    m.box(0,0,.137,w*.746,w*.938,.023,p%2?0x198275:0x496ca9);
    for(let i=0;i<6;i++){
      const a=i*tau/6;
      blossom(m,Math.sin(a)*w*.239,Math.cos(a)*w*.294,.173,w*.097,i%2?0xff95a2:gold);
    }
    blossom(m,0,0,.174,w*.177,white,gold,6);
  });
}
function pine(m,x,z,k) {
  plantPot(m,x,.019,z,.267,0xe27148);
  rosette(m,x,.298,z,.437,jade,8,1.052);
  rosette(m,x,.396,z,.36,0x428c47,7,1.398);
  for(const a of sides)blossom(m,x+a*.11,.833-.095*a,z+.051,.119,k);
}
function shell(m,p,yaw){
  const {w,d}=layout(p),x=w/2,z=d/2;
  const colour=pigment(PROPERTIES[p][3]);
  const classic=p===5||p===0,glossy=p===4||p===3;
  const trim=classic?0x903f30:p>3?navy:0x307069;
  const floor=classic?0xd39058:glossy?0xf5f5ee:p===6?0xe8bc8e:0xffdda9;
  m.block(0,-.227,0,w+.33,.376,d+.33,trim,.129);
  m.block(0,-.106,0,w+.278,.078,d+.274,gold,.036);
  m.block(0,-.081,0,w+.164,.142,d+.16,shade(floor,.742),.032);
  const tile=classic?5:10,rows=classic?13:8;
  for(let i=0;i<rows;i++)for(let j=0;j<tile;j++){
    const v=(i+.5)*d/rows-z,u=(j+.5)*w/tile-x;
    const c=(i*7+j*5)%3;
    m.box(u,-.016,v,w/tile-.013,.052,d/rows-.012,c===0?shade(floor,.94):c===1?floor:shade(floor,1.081));
    if(p===5&&(i===1||i===rows-2)) {
      m.box(u,.016,v,.461,.016,.265,sea);
      m.group(u,.032,v,.785,()=>m.box(0,0,0,.146,.019,.146,cream));
    }
  }
  const length=Math.min(w*.51,3.93),rug=p===5?sea:p===3?0x8b5994:p===0?red:0x398b9b;
  m.block(0,.024,.081,length,.029,d*.414,shade(rug,.614),.011);
  m.box(0,.039,.081,length-.153,.018,d*.414-.121,cream);
  m.box(0,.052,.081,length-.281,.02,d*.414-.249,rug);
  for(let j=-2;j<=2;j++) {
    m.group(j*length*.148,.065,.081,.785,()=>{
      m.box(0,0,0,.298,.018,.298,j%2?gold:white);
      m.box(0,.007,0,.179,.016,.179,j%2?rug:0xff9165);
    });
  }
  // Cut away the wall nearest the viewer. No camera angle buries the
  // editable area behind the room's own walls.
  const q=Math.cos(yaw),a=Math.sin(yaw);
  if(q>-.143) {
    m.box(0,1.309,-z,w+.181,2.632,.129,colour);
    m.box(0,2.687,-z,w+.286,.123,.219,trim);
    m.box(0,2.556,-z+.076,w,.075,.069,cream);
    m.box(0,.149,-z+.071,w,.278,.131,trim);
    for(let i=0;i<11;i++)m.box((i/10-.5)*(w-.223),.451,-z+.084,.052,.518,.063,cream);
    m.box(0,.696,-z+.103,w,.092,.131,trim);
    windowBay(m,p,0,1.571,-z+.089,w*(p===4?.604:.45),trim);
    for(const d of sides){
      poster(m,p,d*w*.399,1.62,-z+.133,.642);
      m.box(d*x,1.311,-z,.191,2.662,.19,trim);
    }
    if(p===3) {
      // Upper landing and timber stair stringer on the maisonette.
      for(let i=0;i<7;i++)m.box(x-.427,1.19+.18*i,-z+1.96-i*.26,.831,.145,.302,wood);
      plank(m,x-.84,1.55,-z+2.057,x-.84,2.661,-z+.341,.069,.062,teak);
      for(let i=0;i<7;i++)m.box(x-.84,1.413+.18*i,-z+1.96-i*.26,.036,.418,.036,teak);
    }
    if(p===5||p===6)for(const s of sides)lantern(m,x*.647*s,2.085,-z+.409,.182,p===5?red:gold);
  }
  const side=a>0?1:-1;
  if(Math.abs(a)>.08){
    m.group(x*side,0,0,-side*1.571,()=>{
      m.box(0,1.11,0,d,2.224,.139,shade(colour,.854));
      m.box(0,2.243,0,d+.08,.103,.201,trim);
      m.box(0,.136,.06,d,.272,.122,trim);
      const u=d*.177*side;
      m.box(-u,1.04,.067,1.061,2.047,.091,trim);
      m.box(-u,1.029,.124,.874,1.919,.066,classic?cedar:cream);
      for(const y of [.623,1.483])m.block(-u,y,.159,.728,.601,.061,classic?wood:colour,.024);
      bead(m,-u+.32,.981,.233,.061,gold);
      if(p===1||p===2) {
        m.block(u,1.716,.136,1.368,.494,.341,white,.106);
        m.box(u,1.611,.296,1.174,.097,.046,navy);
        bead(m,u+.433,1.847,.284,.029,jade);
      }else poster(m,p,u,1.319,.111,.874);
    });
  }
  for(const s of sides) {
    pine(m,(x-.357)*s,-z+.479,p===5?red:gold);
    m.box(x*s,.11,z,.139,.181,.138,trim);
  }
}
export function dollhouse(m,subject,time,yaw) {
  const {room,pick}=subject;
  const {p,t}=room;
  const {dx,dz}=layout(p);
  shell(m,p,yaw);
  subject.footprint={dx,dz};
  subject.nodes=t.map(([id,u,v],i)=>{
    const x=(u/100-.5)*dx,z=(v/100-.5)*dz;
    const selected=pick===i;
    m.ellipsoid(x,.072,z,.43,.018,.247,selected?gold:0xa4876c,14,4);
    if(selected)m.group(x,.103,z,0,()=>loop(m,0,0,0,.529,.449,.033,0xffcc36,18),1,1.571);
    m.group(x,.083,z,0,()=>roomPiece(m,id,time,replica),.971);
    return {x,z,i};
  });
}
