import {contour,marking} from '../creatures/contour.js';
import {sides,shade,iris,pearl,gold,cheek} from '../creatures/shapes.js';
import {vane,vaneTip} from '../creatures/vanes.js';
import {bead,loop} from '../../preview-3d/models/figure.js';
import {phase} from './smallFolk.js';

const copper=0xdb813d,amber=0xac521c,bronze=0x8e421e,ink=0x572835,glass=0x65edef,water=0x2a99ae;
const stock=[
  // abdomen depth, antenna length, flask height, flask radius, wing flare, leg spread
  [.161,.394,.266,.158,.138,.327],[.198,.529,.205,.196,.262,.367],
  [.216,.378,.367,.144,.354,.348],[.153,.261,.18,.131,.331,.313],
  [.161,.303,.396,.211,.103,.384],[.203,.436,.32,.18,.47,.411]
];
function flask(m,p,h,r,mode){
  const tall=mode===2||mode===4;
  const c=mode%2?0x3eb3d3:water;
  const neck=tall?.144:.107;
  m.lathe([[-.06,.117,.106,bronze],[-.014,r*.819,r*.786,amber],
    [.011,r,r,pearl],[.033,r,r,c],[h*.438,r*1.06,r*1.06,glass],
    [h*.767,r*.91,r*.91,c],[h,r*.514,r*.514,0xbbfafa],
    [h+.041,r*.421,r*.421,glass],[h+.046,r*.497,r*.497,pearl],
    [h+.076,r*.499,r*.499,c],[h+.079,.051,.051,glass],[h+.079,0,0,glass]],16,true,true);
  m.lathe([[h+.057,.047,.047,bronze],[h+.106,.061,.06,amber],
    [h+neck+.037,.067,.067,copper],[h+.052+neck,.057,.056,amber],[h+.052+neck,0,0,copper]],10,true);
  for(const d of sides){
    m.curve([[d*r*.511,.011,.122,.021,amber],[d*r*.846,.013,r*.421,.021,bronze],
      [d*r,.026,0,.019,gold],[d*r*.853,.024,-r*.612,.013,bronze]],7);
    if(!m.coarse){
      for(let i=0;i<5;i++){
        const t=.224+i*.124,u=.319*Math.sin(i*2.419+p.t*2.044);
        const x=r*Math.sqrt(1-u*u);
        bead(m,d*x,t*h,r*u,.01+.01*(i%3),i%2?glass:pearl);
      }
      m.curve([[d*r*.731,h*.877,.067,.012,pearl],[d*r*.849,h*.717,r*.47,.009,0xa1f9fb],
        [d*r*.868,h*.434,r*.638,.003,pearl]],5);
    }
  }
  if(mode===1||mode===5){
    for(let j=0;j<5;j++)m.group(0,0,0,6.283*j/5,()=>{
      m.curve([[0,.009,r,.016,bronze],[.031,h*.499,r*1.058,.009,gold],
        [0,h*.739,r*.963,.016,bronze],[0,h*.986,r*.503,.012,gold]],6);
    });
    loop(m,0,h+.041,.042,.08,.04,.015,amber,10);
  }
}
export function pelesit(m,p){
  const mode=phase(p);
  const [r,len,h,w,fan,span]=stock[mode];
  const beat=p.t*6.074+1.89*mode;
  const y=.264+.036*Math.sin(beat)+.049*Math.abs(p.step);
  const z=.149*p.hit;
  const skin=contour(m,[[-.516,0,y+.077,y+.077],[-.461,.133,y-.036,y+.097],
    [-.36,.196,y-r*.784,y+r],[-.257,.219,y-r,y+r],
    [-.116,.172,y-r*.831,y+r*.796],[-.021,.152,y-.097,y+.109],
    [.109,.181,y-.119,y+.168],[.178,.174,y-.089,y+.128],[.257,0,y,y]],copper,
    {belly:ink,back:amber,n:18});
  for(const d of sides){
    for(let j=0;j<4;j++){
      const z=-.444+j*.086;
      marking(m,skin,[[z,0,.011],[z+.014,d*1.151,.021],[z+.009,d*1.873,.012],
        [z-.011,d*3.14,.007]],bronze);
    }
    for(let i=0;i<3;i++){
      const s=d*(i%2?-1:1)*p.step;
      const reach=(1-i)*.417+.087*s+z;
      const lift=.039+Math.max(0,s)*.112;
      const x=(span+.057*(i%2))*d;
      const base=[.076*d,y-.014,.137-.143*i+z];
      const knee=[x*.846,y+(i===2?.103:.032),reach*.647];
      const heel=[x,lift,reach];
      m.curve([[...base,.031,bronze],[...knee,.047,copper],
        [x*.973,lift+.081,reach-.034,.027,amber],[...heel,.021,ink],
        [x*1.041,lift-.012,reach+.077,.009,glass]],7);
      bead(m,...knee,.046,bronze);
      if(i===2||mode>3)vaneTip(m,base,knee,[x*.963,knee[1]+.091,reach-.132],[0,.049,.022],amber,gold,[d,0,0]);
    }
    m.group(d*.128,y+.082,-.056,d*(-.476+.052*Math.sin(beat)),()=>{
      const wings=mode===3||mode===5?2:1;
      for(let j=0;j<wings;j++){
        const u=fan+.167*j;
        const v=.119+j*.086+.039*Math.sin(beat*2.46);
        const rows=[[0,0,0,.016],[u*.418,v*.083,-.094,.064],
          [u*.781,v*.092,-.228,.113],[u,v*.162,-.37,.089],[u*.891,v*.172,-.482,.021]]
          .map(([x,y,z,a])=>[[d*x,y-a,z],[d*x,y+a,z]]);
        const at=vane(m,rows,j?0xffdb87:amber,ink,{camber:.039,axis:[d,0,0],vein:copper});
        m.curve(rows.map((_,i)=>[...at(i/4,.487,.003),.008,gold]),5);
      }
    },1,-.143-.229*p.hit,d*(.093+.334*Math.cos(beat*2)));
  }
  m.curve([[0,y,.103,.113,amber],[0,y+.021,.197+.54*z,.097,bronze],
    [0,y+.044,.282+z,.077,amber]],9);
  for(const d of sides){
    m.curve([[d*.139,y-.079,-.231,.022,ink],[d*.216,y+.021,-.198,.023,bronze],
      [d*w*.916,y+r*.914,-.236,.018,gold],[d*w*.766,y+r+.068,-.289,.013,bronze]],7);
  }
  m.group(0,y+r*.864,-.224,-.106,()=>flask(m,p,h,w,mode),1,-.181+.053*Math.sin(beat));
  m.group(0,y+.057,.282+z,.173*Math.sin(beat*.491),()=>{
    contour(m,[[-.194,0,.037,.037],[-.124,.151,-.094,.136],[-.014,.216,-.158,.176],
      [.107,.184,-.129,.163],[.176,.114,-.098,.083],[.194,0,-.029,-.029]],copper,
      {n:18,belly:bronze,back:shade(copper,1.181)});
    for(const d of sides){
      const q=.051*d*Math.sin(beat+d*2.617);
      m.curve([[.074*d,.111,.036,.034,bronze],[.109*d,.174+len*.221,.061,.028,ink],
        [.151*d+q,.176+len*.661,.013,.022,amber],[.226*d+q,.123+len*.856,-.072,.016,ink],
        [.27*d+q,.123+len*.793,-.16,.005,ink]],7);
      if(mode===2||mode===3||mode===5)bead(m,.27*d+q,.123+len*.793,-.16,.031,glass);
      m.group(.123*d,.016,.137,d*.451,()=>{
        iris(m,0,0,0,.057,0xf75327,pearl,.831);
        m.curve([[-.076*d,.04,.018,.004,ink],[.017*d,.069,.019,.023,bronze],
          [.082*d,.102,-.009,.006,ink]],6);
        cheek(m,.044*d,-.069,-.017,.041);
      });
      m.curve([[.051*d,-.067,.142,.034,amber],[.081*d,-.123,.211,.022,ink],
        [.034*d,-.133,.241,.002,gold]],6);
    }
  },1,.164*p.hit);
}
