import {tuft} from '../creatures/tufts.js';
import {whiskers} from './maneForms.js';
import {contour,marking} from '../creatures/contour.js';
import {predatorFace} from '../creatures/masks.js';
import {lionPaw} from './lionpaw.js';
import {flankMarks} from '../creatures/prowlers.js';
import {lock} from '../creatures/shapes.js';
import {surface,finish,illuminated} from '../../preview-3d/surfaces.js';
import {rig,joint,bead,sides,gold,brass,dark,gleam,loop} from './forms.js';

const stripe=0xffead2,belly=0xffdcac,velvet=0x535fa7,shadow=0x29305f;

function tail(m,p){
  const rows=[];
  for(let i=0;i<=32;i++){
    const u=i/32,t=u*Math.PI;
    const x=.02+.257*(1-Math.cos(t*1.299))+.096*u*Math.sin(p.t*3.1-3*u);
    const y=.279+.384*u*u-.089*Math.sin(t*2.03)+.056*u*Math.sin(p.t*2.72);
    const z=-.287-.336*Math.sin(t*.987)+.092*u;
    const r=(.083-.016*u)*(i===32?.01:i===31?.921:1);
    if(i===32){
      const last=rows.at(-1);
      rows.push([(x+last[0])*.5,(y+last[1])*.5,(z+last[2])*.5,.036,stripe]);
    }
    rows.push([x,y,z,r,((i>>2)%2||i===32)?stripe:p.c]);
  }
  m.sweep(rows,m.coarse?8:13);
}
function lantern(m,p,y){
  m.frustum(0,y,.103,.226,.241,.067,gold,19);
  for(const k of sides)m.frustum(0,y+k*.034,.103,.239,.243,.014,k<0?brass:gleam,19);
  m.group(0,y,.342,0,()=>{
    loop(m,0,-.026,0,.053,.051,.016,brass,14);
    loop(m,0,-.025,.007,.046,.046,.011,gold,14);
    const warm=p.windup?0xff7042:p.rage?0xff9a27:0xffda6e;
    m.group(0,-.073,.013,0,()=>{
      m.lathe([[-.2,0,0,brass],[-.196,.071,.058,brass],[-.184,.092,.076,gold],
        [-.17,.088,.071,gleam],[-.16,.076,.066,brass]],10,true);
      surface(m,illuminated.lamp,()=>m.lathe([[-.164,.073,.064,0xff8c32],[-.11,.078,.067,warm],
        [-.077,.082,.07,0xffee9f],[-.044,.087,.076,warm]],10,true,true));
      m.lathe([[-.053,.089,.077,dark],[-.047,.101,.083,gold],[-.03,.099,.082,gleam],
        [-.023,.067,.062,brass],[.007,.041,.039,gold],[.023,0,0,brass]],10);
      for(let j=0;j<4;j++){
        const a=j*Math.PI/2+.431;
        m.rod(.068*Math.sin(a),-.163,.06*Math.cos(a),.092*Math.sin(a),-.034,.08*Math.cos(a),.009,shadow,6);
      }
      surface(m,illuminated.lamp,()=>m.ellipsoid(0,-.104,.067,.019,.032+.008*p.beat,.009,gleam,7,5));
      bead(m,0,-.204,0,.018,gold);
    },1,-.154-.552*p.drive+.163*p.prep,.158*p.step+.064*p.beat);
  });
}

function seatedLeg(m,p,d,y,chipped){
  const x=.212*d,z=-.251;
  m.group(x,.02,z,d*.103,()=>{
    const skin=contour(m,[[-.223,0,.134,.134],[-.17,.082,.061,.231],[-.092,.12,.022,.308],
      [.005,.132,.009,.328],[.088,.128,.032,.309],[.146,.097,.071,.264],[.184,0,.162,.162]],
      p.c,{back:velvet,n:14});
    if(!chipped)for(let i=0;i<3;i++){
      const z=-.104+.081*i;
      marking(m,skin,[[z,.49*d,.01],[z+.023,1.082*d,.028],[z+.033,1.76*d,.023],
        [z+.054,2.108*d,.001]],stripe,.006);
    }
  },1-.119*p.prep);
  lionPaw(m,x+.029*d,y,-.124+.036*d*p.step,d,.084,velvet);
}

function foreleg(m,p,d,y){
  const attack=d>0?p.drive:0,step=p.step*d;
  const x=.162*d-.087*attack;
  const z=.221+.127*step+.381*attack-.042*p.prep;
  const lift=.067+.085*Math.max(0,step)+.241*attack+(d>0?.129*p.prep:0);
  const elbow=[d*.184,highElbow(y,lift,attack),.071+step*.041+.14*attack];
  const shoulder=[d*.154,y-.027,.107];
  // Follow the forearm axis even on a horizontal sweep. A horizontal
  // stack of wrist sections would flatten as the paw approached the elbow.
  m.curve([[.139*d,y+.052,.087,.056,p.c],[...shoulder,.109,p.c],
    [.183*d,y-.093,.089,.111,p.c],[...elbow,.086,p.c]],11);
  joint(m,p,1,x,lift,z+.082,.105,chipped=>{
    const rows=[];
    for(let i=0;i<=12;i++){
      const t=i/12;
      const u=elbow[0]*(1-t)+x*t+.018*d*Math.sin(Math.PI*t);
      const h=elbow[1]*(1-t)+lift*t;
      const v=elbow[2]*(1-t)+z*t+.027*Math.sin(Math.PI*t);
      const r=.086-.026*t+.007*Math.cos(t*1.92*Math.PI);
      rows.push([u,h,v,r,!chipped&&(i===4||i===8)?stripe:p.c]);
    }
    m.sweep(rows,m.coarse?7:12);
    m.group(x,lift,z,0,()=>{
      lionPaw(m,0,0,0,d,.096,velvet,chipped||attack<.069?null:belly,attack);
    },1,-.224*attack);
  });
}
const highElbow=(y,lift,a)=>lift+(y-lift)*(.531-.291*a);

function tiger(m,p){
  const sway=.017*p.step,lean=.097*p.drive-.064*p.prep;
  const high=.572+.024*Math.abs(p.step)-.032*p.prep+.011*p.beat;
  tail(m,p);
  joint(m,p,0,.196,.371,-.119,.174,chipped=>{
    const skin=contour(m,[[-.472,0,.25,.25],[-.42,.154,.099,.389],
      [-.333,.232,.041,.481],[-.214,.241,.05,.529],[-.088,.216,.094,high+.032],
      [.021,.222,.126,high+.092],[.118,.214,.157,high+.126],
      [.217,.168,.201,high+.114],[.289,.117,.349,high+.073],[.327,0,high-.01,high-.01]],
      p.c,{n:22,belly,back:velvet});
    if(!chipped)flankMarks(m,skin,p.c,p.k,true,false);
    for(const d of sides)seatedLeg(m,p,d,.059+.03*Math.max(0,-d*p.step),chipped);
  });
  // A pale throat under the collar, narrowing to a point above the keel.
  m.group(0,high,.164,0,()=>{
    m.lathe([[-.353,0,0,belly,-.052],[-.277,.113,.085,belly,-.033],
      [-.128,.139,.131,belly,.014],[.017,.149,.123,stripe,.014],
      [.101,.138,.111,stripe],[.137,0,0,stripe]],15,true,true);
  });
  for(const d of sides){
    foreleg(m,p,d,high);
    if(!m.coarse&&!p.arm)for(let i=0;i<4;i++)
      lock(m,.169*d,high+.063-i*.043,.099,.084*d,-.093,.007-i*.014,.042,
        i===2?stripe:p.c,i%2?velvet:stripe);
  }
  m.curve([[0,high-.071,.059,.174,p.c],[0,high+.037,.107,.212,p.c],
    [sway,high+.122,.123+lean*.53,.202,p.c],[sway,high+.209,.156+lean,.171,p.c]],16);
  surface(m,finish.metal,()=>lantern(m,p,high+.009*p.beat));
  m.group(sway,high+.252-.043*p.prep,.182+lean,.096*p.step+.044*p.beat+.097*p.drive+.212*(1-p.drive),()=>{
    whiskers(m,p);
    predatorFace(m,p,p.c,stripe,p.k,{boss:true,stripes:true});
    for(const d of sides){
      for(let j=0;j<(m.coarse===2?2:4);j++){
        tuft(m,.143*d,.024-.039*j,.068,.063*d,-.057,-.041+j*.009,.036,
          j===2?stripe:shadow,j===1?stripe:velvet,[d,0,.684],.573);
        if(!m.coarse)tuft(m,.092*d,-.017-.033*j,-.068,.059*d,-.084,
          -.061,.049,j%2?stripe:p.c,j%2?stripe:velvet,[d,0,-.714],.679);
      }
    }
  },1.546,.127*p.prep-.061*p.drive-.098,.041*p.step-.067*(1-p.drive));
}

export const safariTiger=rig(tiger,1.098,1.141,0x464c91,stripe,gold);
