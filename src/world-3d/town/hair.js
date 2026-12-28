// Tapered locks with a rounded cross-section and a soft ridge. Draw
// along the scalp, rather than stacking beads across the forehead.
import {bead,gold,pearl,sides,tau} from '../../preview-3d/models/figure.js';
import {flower} from '../../preview-3d/models/headwear.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import {sheet} from '../../preview-3d/modelling.js';
import {shade} from '../creatures/shapes.js';
import {features} from './features.js';

export function lock(m,path,colour,normal=[0,0,1],height=.67) {
  if(m.coarse){
    const rows=path.map(([x,y,z,w])=>[x,y,z,w*.825,colour]);
    m.sweep(rows,6,true);
    return;
  }
  const normalise=([a,b,c])=>{
    const n=Math.hypot(a,b,c)||1;
    return [a/n,b/n,c/n];
  };
  const cross=([a,b,c],[x,y,z])=>normalise([b*z-c*y,c*x-a*z,a*y-b*x]);
  const rows=[],last=path.length-1;
  for(let i=0;i<last;i++){
    const a=path[Math.max(0,i-1)],b=path[i],c=path[i+1],d=path[Math.min(last,i+2)];
    rows.push(b,b.map((v,k)=>(9*(v+c[k])-a[k]-d[k])/16));
  }
  rows.push(path[last]);
  const n=rows.length-1;
  const frame=rows.map((row,j)=>{
    const a=rows[Math.max(0,j-1)],b=rows[Math.min(n,j+1)];
    const tangent=normalise([b[0]-a[0],b[1]-a[1],b[2]-a[2]]);
    const left=cross(normal,tangent);
    return [row,left,cross(tangent,left)];
  });
  sheet(m,(u,v)=>{
    const [p,width,out]=frame[Math.round(v*n)];
    const angle=tau*u+1.19;
    const x=Math.cos(angle)*p[3],h=Math.sin(angle)*p[3]*height;
    return [0,1,2].map(k=>p[k]+width[k]*x+out[k]*h);
  },10,n,(u,v)=>shade(colour,.88+.11*Math.sin(v*Math.PI)+.183*Math.max(0,Math.cos(tau*(u-.091)))+.034*Math.cos(u*tau*3)));
}

function crown(m,f,tall) {
  const {locks:c}=f;
  const h=tall?.371:.343;
  sheet(m,(u,v)=>{
    const a=u*tau,d=Math.cos(a);
    const front=Math.max(0,d);
    const bottom=-.349+.643*front-.741*Math.max(0,-d);
    const angle=bottom+(1.57-bottom)*v;
    const k=Math.cos(angle);
    return [.436*k*Math.sin(a),1.195+h*Math.sin(angle),-.036+.395*k*d];
  },m.coarse?14:28,m.coarse?5:11,(u,v)=>shade(c,.814+.224*v+.043*Math.cos(u*tau*13)));
}

function swept(m,f,short){
  const {locks:c,hand:d,style}=f;
  const b=style==='bob',arch=b?.078:style==='part'?.059:.033;
  // The strong part and two cascading wings are asymmetric. The shorter
  // locks sit above the temples so the ears, clips and glasses show.
  for(const side of sides) {
    const long=side===-d;
    const x=side;
    for(let j=0;j<(short?2:3);j++) {
      const k=[0,.063,.097][j];
      const h=(short?1.267:1.351)+k+(long?-.008:.016)*j;
      const q=(long?.066:.013)+.022*Math.sin(3.47*j);
      const width=short?.052:j===1?.098:.076;
      const a=short?-.037:0;
      lock(m,[
        [d*(.104-k*.52),h+arch+.004,.197+a-k*.307,width*.586],
        [long?-.03*d:.157*d,h+arch+.037-k*.213,.31+a-k*.487,width*.882],
        [x*(.189+q*.519),h-.037+arch*.303+.39*k,.322+a-k*.294,width],
        [x*.338,h-.076-q*.474,.254+a-k*.087,width*.863],
        [x*(.393+k*.406),h-.124-q*.74,.161+a-k*.693,width*.781],
        [x*(.408+k*.446),h-.167+q*.143,.011-k,.002],
      ],shade(c,1+.055*j),[x*.365,.269,1]);
    }
    if(b){
      for(let j=0;j<3;j++){
        const q=j*.079;
        lock(m,[[x*.291,1.442,.156-q,.032],[x*(.398+q*.239),1.258,.139-q,.105],
          [x*(.392+q*.46),1.183,.147-q,.109],[x*(.466+.116*q),1.063,.087-q,.082],
          [x*.486,1.024,-.037-q,.036],[x*.391,1.003,-.092-q,.002]],
          shade(c,.962+j*.114),[x,.07,.61]);
      }
    }else{
      lock(m,[[x*.311,1.315,.185,.036],[x*.373,1.241,.18,.061],
        [x*.396,1.17,.156,.038],[x*.394,1.094,.095,.002]],c,[x,.1,.6]);
    }
  }
}

function curls(m,f) {
  const {locks:c,hand:d}=f;
  const quiet=f.style==='wave';
  for(let i=-4;i<=4;i++){
    const a=i*.367;const s=Math.sin(a),z=Math.cos(a);
    const offset=Math.sin(i*3.92)*.041;
    const h=1.396+offset-.092*Math.abs(s);
    const r=(quiet?.088:.109)+offset*.29;
    m.group(.36*s,h,.284*z,a,()=>{
      lock(m,[[-.08*d,.056,-.114,r*.612],[-.102*d,.079,-.007,r*.969],
        [-.036*d,.017,.044,r],[.064*d,-.012,.012,r*.831],
        [.088*d,-.086,.019,r*.47],[.029*d,-.117,.071,.002]],shade(c,1.064+offset),[0,.179,1],.867);
    });
  }
  for(let i=-2;i<=2;i++) {
    const x=i*.169;
    const h=1.594-.031*i*i;
    lock(m,[[x-.092,h-.029,-.135,.07],[x-.083,h-.027,.037,.126],
      [x-.031,h,.145,.119],[x+.074,h-.053,.165,.076],[x+.135,h-.087,.136,.005]],
      shade(c,1.041+i*.027),[.131,1,.569],.794);
  }
}

function nape(m,f,high){
  const n=high?11:9;
  const {locks,hand:d,style}=f;
  const full=style==='bob'||style==='curl'||style==='wave';
  const k=style==='bob'?.035:0;
  for(let i=0;i<n;i++){
    const a=-1.247+i*2.494/(n-1);
    const cx=Math.sin(a),cz=-Math.cos(a),v=.021*Math.cos(i*2.55);
    const size=full?.097:.067;
    const x=.399*cx,z=-.031+.376*cz,h=high?1.555:1.426;
    // A staggered nape, a small swirl at the crown and a softer edge
    // under hats. The part carries over from the forehead to the back.
    lock(m,[[.066*d,h-.033,-.084,.027],[.59*x+.034*d,h-.068,.71*z,.089],
      [x+.025*d,1.281+v,z,size],[x*1.081,1.152+v,z*1.079,size*.889],
      [x*1.047-.014*d,1.064+v,z*.986,size*.81],
      [x*.918-.047*d,.942+v+.143*Math.abs(cx)-k,z*.876,.043],
      [x*.861-.038*d,.882+v+.166*Math.abs(cx)-k,z*.713,.001]],
      shade(locks,.911+.032*(i%4)),[cx,.033,cz],full?.694:.591);
  }
}

function lengths(m,s,f){
  const {hand:d,locks:c,style}=f;
  const side=style==='longtail'||style==='highpony',up=style==='pony'||style==='highpony';
  if(style==='long'){
    m.lathe([[.648,.266,.14,c,-.219],[.728,.387,.167,c,-.207],[.946,.434,.236,c,-.201],
      [1.158,.437,.259,c,-.137],[1.329,.412,.304,c,-.085],[1.455,.192,.193,c,-.01]],19,true);
    for(let j=-4;j<=4;j++){
      const x=.089*j,a=x*x;
      lock(m,[[x*.81,1.363,-.304+a,.051],[x,1.124,-.475+1.07*a,.082],[x+.019*d,.882,-.449+.901*a,.08],
        [x+.025*d,.689,-.375+.84*a,.07],[x+.006*d,.612+.037*Math.cos(j),-.287+a,.002]],
        shade(c,1.034+.109*Math.sin(2.491*j)),[x,.133,-1],.64);
    }
    return;
  }
  const x=side?d*.324:d*.113,y=up?1.382:1.205,z=-.324;
  const arc=up?.271:.177;
  m.group(x,y,z,.2*d,()=>{
    m.ellipsoid(0,0,0,.172,.138,.165,c,14,7);
    m.rod(0,-.031,0,.081*d,.008,-.126,.117,s.trim,12);
    for(let j=-2;j<=2;j++) {
      const a=.053*j;
      lock(m,[[.052*d,0,-.091,.023],[(.175+a)*d,.053,-.231+a,.117],
        [d*(arc+a),-.099,-.251+a,.108],[d*(arc*1.08+a),-.278,-.203+a,.074],
        [d*(arc*1.32+a),-.356,-.267+a,.049],[d*(arc*1.517+a),-.383,-.364,.003]],
        shade(c,1.042+.043*j),[d*.614,.118,-1],.823);
    }
  });
}

export function hair(m,s) {
  const f=features(s.id);
  const {locks:c,style,hand:d}=f;
  const top=['grey','curl','bun'].includes(s.cap);
  const tied=['long','tail','longtail','pony','highpony'].includes(style);
  surface(m,finish.hair,()=>{
    crown(m,f,top);
    if(style!=='long'&&!m.coarse)nape(m,f,top);
    if(tied)lengths(m,s,f);
    if(style==='curl'||style==='wave'&&top)curls(m,f);
    else swept(m,f,!top);
    if(style==='knot'){
      m.group(-.192*d,1.369,-.311,0,()=>{
        m.ellipsoid(0,0,0,.222,.213,.218,c,17,10);
        for(let j=0;j<7;j++) {
          const a=j*.897;
          m.group(0,0,0,a,()=>lock(m,[[0,-.189,.053,.057],[0,-.093,.178,.097],
            [0,.065,.21,.092],[.021,.18,.093,.064],[.114,.192,.017,.009]],shade(c,1.07),[0,.159,1]));
        }
      });
    }
  });
  if(style==='knot'){
    m.group(-.364*d,1.361,-.153,0,()=>{
      m.rod(-.13*d,.1,.133,.218*d,-.084,-.281,.017,gold,8);
      flower(m,-.061*d,.038,.128,.103,s.trim);
      for(let j=0;j<3;j++){
        const x=-d*(.08+.035*j);
        m.rod(x,.021,.07,x,-.146+.021*j,.086,.009,s.trim);
        bead(m,x,-.155+.021*j,.086,.017,j===1?pearl:gold);
      }
    });
  }
}
