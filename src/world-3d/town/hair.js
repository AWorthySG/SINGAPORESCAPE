// Tapered locks with a rounded cross-section and a soft ridge. Draw
// along the scalp, rather than stacking beads across the forehead.
import {bead,gold,pearl,sides,tau} from '../../preview-3d/models/figure.js';
import {flower} from '../../preview-3d/models/headwear.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import {sheet} from '../../preview-3d/modelling.js';
import {shade} from '../creatures/shapes.js';
import {features} from './features.js';

import {lock} from '../../preview-3d/models/tresses.js';
export {lock};

function crown(m,f,tall,tucked) {
  const {locks:c}=f;
  const h=tall?.371:tucked?.314:.343;
  sheet(m,(u,v)=>{
    const a=u*tau,d=Math.cos(a);
    const front=Math.max(0,d);
    const bottom=-.349+.643*front-.741*Math.max(0,-d);
    const angle=bottom+(1.57-bottom)*v;
    const k=Math.cos(angle);
    const top=Math.max(0,Math.sin(angle));
    const width=k*(tucked?1-.134*top:1);
    return [.436*width*Math.sin(a),1.195+h*Math.sin(angle),-.036+.395*width*d+(tucked?.027*top:0)];
  },m.coarse?14:28,m.coarse?5:11,(u,v)=>shade(c,.814+.224*v+.043*Math.cos(u*tau*13)));
}

function swept(m,f,short,band){
  const {locks:c,hand:d,style}=f;
  const b=style==='bob',arch=b?.078:style==='part'?.059:.033;
  // The strong part and two cascading wings are asymmetric. The shorter
  // locks sit above the temples so the ears, clips and glasses show.
  for(const side of sides) {
    const long=side===-d;
    const x=side;
    for(let j=0;j<(short?2:3);j++) {
      const k=[0,.063,.097][j];
      const h=(short?(band?1.228:1.267):1.351)+k+(long?-.008:.016)*j;
      const q=(long?.066:.013)+.022*Math.sin(3.47*j);
      const width=short?(band?.039:.052):j===1?.098:.076;
      const a=short?(band?-.031:-.037):0;
      lock(m,[
        [d*(.104-k*.52),h+arch+.004,.197+a-k*.307,width*.586],
        [long?-.03*d:.157*d,h+arch+.037-k*.213,.31+a-k*.487,width*.882],
        [x*(.189+q*.519),h-.037+arch*.303+.39*k,.322+a-k*.294,width],
        [x*.338,h-.076-q*.474,.254+a-k*.087,width*.863],
        [x*(.393+k*.406),h-.124-q*.74,.161+a-k*.693,width*.781],
        [x*(.408+k*.446),h-.167+q*.143,.011-k,.002],
      ],shade(c,1+.055*j),[x*.365,.269,1]);
    }
    if(short&&!m.coarse){
      lock(m,[[.042*d,1.321,.235,.02],[.141*x,1.259,.32,.046],
        [.258*x,1.223,.263,.031],[.313*x,1.153,.191,.017],
        [.332*x,1.139,.156,.002]],shade(c,1.126),[x*.399,.039,1],.566);
    }
    if(b){
      // Turn the bob out over the ear, ending in a fine silver lock.
      if(!m.coarse){
        lock(m,[[x*.211,1.454,.212,.017],[x*.316,1.357,.289,.043],
          [x*.354,1.269,.278,.057],[x*.413,1.21,.229,.043],
          [x*.501,1.219,.187,.023],[x*.545,1.268,.17,.002]],shade(c,1.281),[x*.279,.132,1]);
        lock(m,[[x*.347,1.294,.197,.013],[x*.402,1.211,.222,.048],
          [x*.462,1.137,.199,.039],[x*.413,1.056,.188,.021],
          [x*.443,1.019,.186,.002]],shade(c,1.133),[x*.376,.038,1]);
      }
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

function curls(m,f){
  const {locks:c,hand:d}=f;
  // Springy S-shaped forelocks and a longer wave over the crown. Each
  // curl continues into its neighbour, hiding the roots at the hairline.
  const loose=f.style==='wave';
  for(let i=-4;i<=4;i++){
    const a=i*.369,s=Math.sin(a),z=Math.cos(a);
    const lift=Math.sin(4.29*i-.62)*.026;
    const h=1.401+lift-.108*Math.abs(s);
    const r=(loose?.071:.082)+lift*.32;
    m.group(.362*s,h,.293*z,a,()=>{
      const k=1+.22*Math.sin(i*2.418);
      const base=shade(c,1.073+lift*3.65);
      lock(m,[[.025*d,.109,-.148,.025],[-.058*d,.091,-.065,r],
        [-.06*d,.056,.016,r*1.124],[-.009*d,.019,.068,r],
        [.069*d,-.019,.063,r*.884],[.09*d,-.069*k,.038,r*.573],
        [.05*d,-.118*k,.069,.022],[-.014*d,-.106*k,.082,.001]],base,[0,.344,1],.731);
      if(!m.coarse){
        lock(m,[[-.059*d,.138,-.093,.014],[-.083*d,.071,.031,.043],
          [-.041*d,.012,.083,.034],[.01*d,-.021,.102,.02],
          [.037*d,-.055*k,.088,.001]],shade(base,1.154),[0,.156,1],.511);
      }
    });
  }
  for(let i=-2;i<=2;i++) {
    const x=i*.141,h=1.517-.023*i*i+.018*Math.cos(4.58*i);
    lock(m,[[x-.032*d,h-.082,-.171,.041],[x-.069*d,h-.014,-.084,.093],
      [x-.042*d,h+.012,.047,.108],[x+.022*d,h-.019,.152,.09],
      [x+.091*d,h-.068,.212,.061],[x+.1*d,h-.122,.189,.039],
      [x+.064*d,h-.159,.204,.002]],shade(c,1.074+.051*i),[.156,1,.372],.732);
  }
  if(!m.coarse) {
    const length=loose?.959:1.079;
    for(const side of sides)m.group(.116*side,side===d?1.474:1.49,.14,side*.291,()=>{
      const c1=shade(c,side===d?1.344:1.149);
      lock(m,[[.18*side,-.026,-.142,.029],[.109*side,.029,-.071,.082],
        [.027*side,.058,.036,.078],[-.048*side,.041,.058,.048],
        [-.099*side,-.015,.091,.036],[-.18*side,-.067,.094,.023],
        [-.206*side,-.035,.079,.002]],c1,[0,.463,.815]);
      lock(m,[[.038*side,.023,.014,.018],[.089*side,.039,.048,.036],
        [.141*side,.023,.063,.037],[.173*side,-.032,.091,.022],
        [.197*side,-.039,.094,.01],[.222*side,-.026,.101,.001]],shade(c1,1.154),[0,.37,1]);
    },length*(side===d?.94:.823),side*.12,side*.251);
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
    const tuck=high?1:.851;
    lock(m,[[.066*d,h-.033,-.084,.027],[.59*x+.034*d,h-.068,.71*z*tuck,.081],
      [(x+.019*d)*tuck,1.28+v,z*tuck,size*tuck],[x*1.081,1.147+v,z*1.079,size*.889],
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
    const band=s.cap==='band'||s.cap==='braid'||s.cap==='goggles';
    crown(m,f,top,!top&&!band);
    if(style!=='long'&&!m.coarse)nape(m,f,top);
    if(tied)lengths(m,s,f);
    if((style==='curl'||style==='wave')&&top)curls(m,f);
    else swept(m,f,!top,band);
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
