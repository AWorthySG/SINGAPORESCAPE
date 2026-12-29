import {contour,rosette} from '../creatures/contour.js';
import {vane,vaneTip} from '../creatures/vanes.js';
import {cheek,shade,pearl,dark,rose,iris,sides,gold} from '../creatures/shapes.js';
import {bead} from '../../preview-3d/models/figure.js';
import {leaf} from '../field/details.js';
import {phase} from './smallFolk.js';
import {blossomClip} from './nightSpirits.js';

const jade=0x29838a,water=0x4dd7c6,ocean=0x4667ad,sea=0x12626a,ivory=0xfff4dd;
const shell=0xf9b556,sunset=0xc46134;

function conch(m,col){
  m.group(0,0,0,-.376,()=>{
    m.lathe([[-.168,0,0,sunset],[-.126,.044,.041,col],[-.064,.058,.056,col],
      [-.048,.109,.097,sunset],[.018,.122,.116,col],[.072,.097,.093,col],
      [.082,.064,.058,sunset],[.109,.078,.078,col],[.141,.063,.057,gold],
      [.151,.041,.044,sunset],[.168,.052,.045,col],[.223,0,0,ivory]],14,true,true);
    m.ellipsoid(.051,-.014,.103,.064,.091,.037,0x9c432e,10,6);
    m.curve([[.044,-.123,.014,.016,sunset],[.112,-.053,.071,.02,col],
      [.138,.046,.122,.017,ivory],[.092,.072,.124,.016,ivory],
      [.028,.034,.133,.009,col],[.004,-.067,.121,.003,sunset]],7);
    if(!m.coarse)for(let i=0;i<7;i++){
      const a=1.32+.606*i;
      m.curve([[.046*Math.sin(a),-.094,.046*Math.cos(a),.007,ivory],
        [.119*Math.sin(a),.002,.111*Math.cos(a),.012,col],
        [.103*Math.sin(a+.371),.062,.092*Math.cos(a+.371),.006,ivory]],5);
    }
  },1,.411,-.486);
}

function flukes(m,p,index){
  const reach=[.34,.467,.564,.329,.472,.392][index];
  const lift=[.109,-.193,.581,.287,.127,-.089][index];
  const wave=.321*Math.sin(p.t*3.82-.846)+.238*p.hit;
  const tail=contour(m,[[-.618,0,-.168,-.168],[-.533,.064,-.239,-.112],
    [-.441,.081,-.286,-.097],[-.303,.124,-.341,-.072],[-.139,.173,-.356,.001],
    [.008,.196,-.289,.092],[.136,.181,-.19,.132],[.204,0,-.027,-.027]],
    water,{n:17,belly:ocean,back:jade});
  if(!m.coarse)for(let i=0;i<8;i++){
    const z=-.463+.069*i;
    for(let j=0;j<11;j++){
      const a=j*.571+i*.2855;
      rosette(m,tail,z,a,.038,.298,i%2?0x2a9399:0x3faac3,j%2?0x8dede3:0x96d9ff);
    }
  }
  m.group(0,-.169,-.54,0,()=>{
    for(const d of sides){
      const tip=[d*reach,lift,-.377];
      const at=vane(m,[[[0,.014,.032],[d*.039,.012,.024]],
        [[d*.009,.006,-.113],[d*reach*.42,.057,-.046]],
        [[d*reach*.162,-.016,-.219],[d*reach*.742,lift*.479+.049,-.116]],
        [[d*reach*.56,lift*.37,-.327],[d*reach*.933,lift*.719+.026,-.207]],
        [tip,tip]],water,jade,{axis:[0,1,0],camber:.045,vein:0xa1f3e1});
      if(!m.coarse)for(let j=1;j<=3;j++)m.curve([0,.218,.52,.774,1].map(f=>
        [...at(f,.229*j,.006),.01-.009*f,j%2?jade:pearl]),5);
      if(index===2||index===4) {
        vaneTip(m,[.021*d,0,0],[d*.059,-.037,-.244],[d*.069,-.077,-.444],
          [.042,.013,.008],ocean,water,[0,1,0]);
      }
    }
  },1,wave,.269*Math.cos(p.t*3.778)+index*.144);
}

export function duyung(m,p){
  const index=phase(p),{t,hit}=p;
  const waves=[7,8,9,6,8,9][index];
  const flow=[.39,.57,.478,.316,.42,.603][index];
  const y=.631+.061*Math.sin(t*3.82);
  const yaw=[0,.259,-.264,.144,-.15,.309][index]*(1-hit);
  m.group(0,y,.329*hit,.077*Math.cos(t*3.82)+yaw,()=>{
    flukes(m,p,index);
    contour(m,[[-.065,0,-.091,-.091],[.019,.134,-.201,.039],[.123,.18,-.194,.094],
      [.234,.167,-.121,.152],[.314,0,.033,.033]],ivory,{back:pearl,n:15});
    const z=.341+.151*hit;
    m.group(.042,-.072+.037*hit,z,0,()=>conch(m,index===5?pearl:shell),.92,-.109+.284*hit,.183);
    for(const d of sides){
      m.curve([[.094*d,.023,.11,.073,ivory],[.182*d,-.036,.156,.061,pearl],
        [.18*d+.02,-.118,.217+.078*hit,.059,ivory],
        [.089*d+.024,-.113+.041*hit,z+.046,.036,ivory],[.055*d+.013,-.107+.044*hit,z+.06,0,ivory]],9);
    }
    m.group(0,.139,.158,0,()=>{
      contour(m,[[-.242,0,.087,.087],[-.189,.166,-.066,.219],[-.078,.232,-.116,.268],
        [.042,.244,-.134,.241],[.144,.232,-.102,.2],[.232,.197,-.089,.141],
        [.289,.129,-.067,.071],[.323,0,.003,.003]],ivory,{n:18,back:pearl});
      for(const d of sides){
        m.group(.144*d,.041,.25,d*.627,()=>{
          m.ellipsoid(0,0,0,.043,.051,.023,dark,10,6);
          iris(m,-.004*d,0,.016,.035,ocean,pearl,.9);
        });
        cheek(m,d*.187,-.013,.222,.038);
        m.ellipsoid(d*.044,.029,.316,.011,.008,.006,sea,7,4);
      }
      m.curve([[-.118,-.022,.287,.008,dark],[-.073,-.047,.313,.012,dark],
        [0,-.058,.312,.015,dark],[.073,-.047,.313,.012,dark],[.118,-.022,.287,.008,dark]],7);
      m.ellipsoid(.011,-.056,.309,.048,.022,.011,rose,10,4);
      for(let i=0;i<waves;i++){
        const a=-1.246+2.492*i/(waves-1);
        const x=Math.sin(a),h=.112+.109*Math.cos(a);
        const k=.056*Math.sin(t*3.7+i*1.927),u=i%2;
        const back=flow*(.809+.203*Math.sin(i*4.3)+.042*u);
        const end=h-.056-.077*Math.abs(x)+.123*k+.113*Math.sin(1.93*i)+(index===2?.156:index===1?-.156:0);
        const rows=[[.172*x,h,.123,.058,water],[.218*x,h+.052,.012,.081,jade],
          [.258*x,h-.001,-.125,.083,u?sea:jade],[.274*x,h-.091,-.239,.076,jade],
          [.249*x+.234*k,end-.053,-.215-back*.44,.063,water],
          [.277*x+.711*k,end+.032,-.191-back*.708,.053,jade],
          [.314*x+k,end+.039,-.194-back*.92,.039,sea],
          [.318*x+k,end-.01,-.201-back,.03,jade],
          [.271*x+k,end-.067,-.187-back*.953,.016,water],
          [.248*x+k,end-.051,-.181-back*.838,0,sea]];
        m.curve(rows,9);
        if(!m.coarse)m.curve(rows.slice(0,9).map(([x,y,z,r])=>[x+r*.479,y+r*.791,z-r*.344,r*.08,water]),5);
      }
      if(index===1||index===2||index===5){
        const count=index===2?5:3;
        for(const d of sides)for(let j=0;j<count;j++){
          const h=index===1?.229:index===5?.292:.371;
          vaneTip(m,[.104*d,.173,-.02],[d*(.144+.041*j),.273,-.023],
            [d*(.121+.072*j),.233+h-.056*j,-.054-.051*j],
            [.05,.022,.006],j%2?ocean:water,j%2?jade:gold);
        }
      }
      if(index>=3){
        for(const d of sides){
          const y=index===3?.034:.092;
          for(let j=0;j<3;j++){
            vaneTip(m,[.197*d,.096,0],[.32*d,.134-.066*j,-.012],
              [(.436+.055*(1-j))*d,.181+y-.104*j,-.131-.012*j],
              [.022,.057,.026],j%2?ocean:water,jade);
          }
        }
      }
      const n=[3,5,7,2,4,6][index];
      for(let i=0;i<n;i++){
        const a=-1.128+i*2.256/(n-1),x=.217*Math.sin(a),y=.185+.068*Math.cos(a);
        leaf(m,x,y,.058,a,.149,0x6bb137,.612,.46);
        blossomClip(m,x,y,.146,i%2?pearl:0xffde6b,n>5?.062:.077,1.1*i);
      }
    },1,-.098+.18*hit,-.093+.053*p.step);
  },1,.017+.074*Math.sin(t*3.82)+.137*hit,-.048-.387*yaw);
}
