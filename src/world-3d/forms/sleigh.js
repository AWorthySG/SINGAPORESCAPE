import {contour} from '../creatures/contour.js';
import {vane} from '../creatures/vanes.js';
import {sides,iris,cheek,pearl,dark,gold} from '../creatures/shapes.js';
import {rigid} from '../../preview-3d/models/figure.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import {bow} from './trimmings.js';

const red=0xdc1d37,berry=0x892032,brass=0xad6127,lemon=0xffe684,green=0x195548,blue=0x768cc1;

function rail(m,d){
  const x=.186*d;
  const line=[[-.61,.044],[-.531,-.087],[-.383,-.144],[.241,-.144],[.436,-.099],
    [.511,.023],[.476,.079],[.403,.052],[.416,.011]];
  m.curve(line.map(([z,y])=>[x,y,z,.029,gold]),9);
  for(const z of [-.317,.221])m.rod(x,-.121,z,x,.079,z+.061,.024,brass,7);
  m.group(.214*d,.081,-.104,d*Math.PI/2,()=>{
    for(let j=0;j<6;j++)m.group(0,0,0,0,()=>{
      m.rod(0,0,0,0,.087,0,.008,lemon,5);
      for(const s of sides)m.rod(0,.042,0,.022*s,.069,0,.007,gold,5);
    },1,0,j*1.0472);
  });
}

function body(m){
  contour(m,[[-.598,0,.298,.298],[-.444,.172,.094,.37],[-.297,.208,.023,.286],
    [-.132,.219,-.021,.211],[.103,.219,-.022,.131],[.259,.211,.021,.23],
    [.341,.189,.04,.264],[.421,.121,.084,.219],[.469,0,.143,.143]],red,{n:21,belly:berry});
  for(const d of sides){
    const r=[[-.562,.31,.117],[-.441,.368,.181],[-.323,.317,.197],
      [-.208,.239,.205],[-.072,.18,.217],[.082,.116,.218],
      [.181,.137,.212],[.282,.226,.187],[.317,.273,.155]];
    const rows=r.map(([z,h,w],j)=>[[d*w,h-(j<3?.127:.087),z],[d*w,h,z]]);
    vane(m,rows,red,gold,{axis:[d,0,0],camber:.013,band:.174,vein:red});
    m.curve(r.map(([z,h,w])=>[d*w,h,z,.019,gold]),8);
    m.curve([[d*.112,.171,-.463,.027,brass],[d*.219,.038,-.288,.021,gold],
      [d*.221,.011,.083,.017,gold],[d*.22,.089,.17,.021,gold]],8);
    m.group(.109*d,.172,.407,.416*d,()=>{
      iris(m,0,0,0,.046,berry,pearl,.784);
      cheek(m,.051*d,-.056,-.006,.041);
      m.curve([[-.053*d,.046,.006,.007,dark],[0,.068,.018,.014,dark],
        [.059*d,.054,-.004,.004,dark]],5);
    });
    rail(m,d);
  }
  m.ellipsoid(0,.121,.453,.044,.043,.018,dark,10,6);
  m.ellipsoid(0,.107,.467,.032,.021,.012,0xf58572,9,6);
}

function cargo(m){
  for(const [x,y,z,w,c] of [[.017,.379,-.297,.213,green],[-.084,.264,-.071,.159,berry],[.091,.241,.009,.126,green]]){
    m.block(x,y,z,w,w*.966,w,c,.019);
    m.block(x,y,z,w*.179,w,w+.016,gold,.007);
    m.block(x,y,z,w+.014,w+.01,w*.18,gold,.007);
    bow(m,x,y+w*.494,z,gold,w*2.25);
  }
}

function wing(m,d){
  for(let j=0;j<6;j++){
    const f=j/5,y=.421-.466*f,x=.324+.023*Math.cos(j*.611);
    const z=-.417+.313*f;
    const rows=[[[0,0,-.057],[0,.076,.043]],[[d*.143,y*.417-.061,z*.456],[d*.163,y*.713+.058,z*.34]],
      [[d*x,y-.097,z-.004],[d*(x-.069),y+.061,z*.867]],
      [[d*(x+.048),y-.011,z-.082],[d*(x+.007),y+.117,z-.056]],
      [[d*(x+.044),y+.103,z-.147],[d*(x+.048),y+.121,z-.147]]];
    vane(m,rows,0xfff7fe,blue,{axis:[d*.69,.024,.72],camber:.039,band:.107,vein:pearl});
  }
  for(let j=0;j<4;j++)m.ellipsoid(d*(.089+.034*j),.119-j*.043,-.083,.064,.064,.063,pearl,9,5);
  m.ellipsoid(.091*d,.046,.006,.054,.049,.053,gold,10,6);
}

export function sleigh(m,p){
  const {hit,t,step}=p;
  m.group(0,.356+.086*Math.sin(t*5)-.121*hit,.282*hit,.188*step,()=>{
    surface(m,finish.glaze,()=>rigid(m,'runner scroll',body,m.coarse));
    m.group(0,.018,-.039,.014,()=>rigid(m,'runner presents',cargo,m.coarse),1,-.096*hit,.1*step);
    for(const d of sides)m.group(.179*d,.184,.047,d*.194,()=>{
      surface(m,finish.feather,()=>rigid(m,'runner wing '+d,q=>wing(q,d),m.coarse));
    },1,-.036,d*(.149+.47*Math.sin(8.13*t)-.387*hit));
  },1,.26*hit,.095*step);
}
