import { sides, navy, slate, steel, glass, cream, white, gold, brick, jade, red, plaster, stone,
  base, pillar, archWindow, panes, badge, shade, blossom, loop } from '../ports/masonry.js';
import { canopy } from './roof.js';
import { approach } from './approach.js';

import { courses, facing, windowLight, mix } from '../../preview-3d/carpentry.js';
import { rosette } from '../field/details.js';

const sky=0x98dfe4;
function lightbox(m,x,y,z,line,code) {
  m.group(x,y,z,0,()=>{
    m.block(0,0,0,.319,.365,.112,navy,.052);
    m.block(0,.041,.049,.284,.261,.084,red,.038);
    for(const s of sides) {
      m.curve([[.107*s,-.024,.095,.023,white],[.073*s,.063,.095,.021],
        [.009*s,.127,.095,.014],[-.066*s,-.014,.095,.021]],5);
    }
    facing(m,0,-.131,.061,.291,.058,line);
    if(code)facing(m,.059,-.131,.065,.161,.058,code);
  });
}

function doors(m,p) {
  const x=1.07;
  courses(m,x,.092,[[.15,.516,.78,.06,navy],[.219,.497,.736,.047,p.top],
    [1.829,.491,.714,.055,steel],[1.893,.538,.758,.063,slate],[1.959,.442,.684,.046,sky]],2);
  for(const s of sides){
    m.group(x,0,.092,s*1.571,()=>windowLight(m,0,1.209,.252,.57,1.133,glass));
    windowLight(m,x+.107*s,1.304,.459,.187,.971,0x57a6ba);
    m.box(x+.109*s,.451,.456,.199,.561,.047,steel);
    m.box(x+.184*s,.447,.489,.013,.491,.018,0xd7e1de);
    if(!p.lod)for(let j=0;j<2;j++)m.rod(x+s*(.028+j*.026),.779-j*.012,.474,x+s*.061,.736,.474,.011,0xffcf71,4);
  }
  for(const j of [0,1,2])m.box(x,.801+.344*j,.47,.472,.023,.032,navy);
}

function stationWall(m,p,w,y){
  const glazed=p.has('glass')||p.kind==='pavilion'||p.kind==='portal';
  const curving=p.has('curve')||p.roof==='arch'||p.roof==='barrel';
  const hue=glazed?mix(p.top,glass,.72):p.wall;
  const radius=curving?.264:.109;
  courses(m,0,0,[[.107,w-.217,1.051,.076,slate],[.294,w-.214,1.033,.086,p.wall],
    [.351,w-.269,.953,radius,hue],[y-.183,w-.167,1.034,radius,navy],
    [y-.078,w-.106,1.073,radius,p.wall]],curving?4:2);
  for(const s of sides){
    const span=w-.283-radius;
    const n=p.lod?4:Math.ceil(span/.276);
    m.group(0,0,0,s===1?0:Math.PI,()=>{
      for(let j=0;j<n;j++) {
        const x=((j+.5)/n-.5)*span,glassWall=glazed||s<0;
        if(glassWall)windowLight(m,x,(y+.161)*.5,.529,span/n-.017,y-.541,
          (j%3===0)?mix(glass,p.top,.45):glass,j%3===0);
        if(!p.lod&&(glassWall||p.has('grid'))){
          m.box(x-span/(2*n),y*.567,.537,.024,y-.46,.044,navy);
        }
      }
      if(!p.lod) {
        m.box(0,.349,.518,span+.092,.048,.077,steel);
        m.box(0,y-.307,.547,span,.035,.035,p.wall);
        m.box(0,y-.143,.556,span+.041,.031,.043,s===1?0xffdf95:steel);
      }
    });
    // Keep both the approach face and the reverse readable in orbit.
    if(!p.lod)for(const k of [-1,1]){
      m.rod(s*(w*.5-.161),.244,.45*k,s*(w*.5-.093),y-.089,.536*k,.034,p.top,6);
    }
  }
}

export function street(m,p) {
  const {has,lod,wall,line,kind}=p;
  const up=kind==='viaduct',cut=kind==='cutting';
  const x=has('lift')?-.191:has('twin')?.103:0;
  base(m,up?3.457:3.227,1.809,stone);
  if(up) {
    m.box(0,.55,-.293,2.091,.939,.691,wall);
    for(const d of sides){
      const x=1.058*d;
      courses(m,x,-.009,[[.131,.423,1.044,.096,steel],[.249,.337,1,.088,wall],
        [.821,.289,1.014,.103,wall],[1.019,.502,1.143,.062,steel]],2);
      windowLight(m,.769*d,.585,.092,.367,.613,glass);
      if(!lod){
        windowLight(m,x,.533,.514,.187,.454,glass);
        m.box(x,.774,.541,.193,.026,.042,white);
        m.rod(.944*d,.606,.523,1.239*d,1.082,.604,.031,steel,6);
      }
    }
  }
  m.group(x,0,cut?.061:0,0,()=>approach(m,p));
  const light=has('lift')?-1.042:1.013;
  m.frustum(light,.57,.862,.061,.043,.833,navy,7);
  lightbox(m,light,.99,.867,line,p.lines[1]);
  if(has('signs')){
    m.frustum(-light,.506,.737,.048,.033,.771,navy,6);
    lightbox(m,-light,.941,.738,line);
  }
  if(has('lift'))doors(m,p);
  if(has('garden')||has('trees')||has('palms')||cut){
    for(const d of sides) {
      m.block(d*1.277,.236,.707,.513,.228,.407,0xaa7952);
      for(let i=-1;i<=1;i++) {
        const r=has('garden')?.213:.142;
        m.ellipsoid(d*(1.256+.145*i),.418,.717,r,r*(1.166-.164*i*i),r,jade,7,4);
        if(!lod){
          rosette(m,d*(1.256+.145*i),.46,.746,.178,jade,5,.83,.23);
          blossom(m,d*(1.26+.153*i),.516,.853,.061,i%2?0xfe7192:gold);
        }
      }
    }
  }
}

function wallDetails(m,p,w,y,d) {
  const {wall,top,has,lod,id}=p;
  const brand=p.lines[0]||navy;
  if(has('beams')||has('grid'))for(let i=-3;i<=3;i++) {
    const x=i*w/7;
    for(const a of sides)m.rod(x-w/14,y-.332,d,x+w/14,y-.332+.277*(a>0?1:0),d,.028,a===1?wall:top,6);
  }
  for(const s of sides) {
    const x=s*.917;
    if(has('arches'))archWindow(m,x,.223,d,.451,.876,glass,cream,false,lod);
    if(has('canopy')||has('linkway')) {
      m.group(.925*s,0,.669,0,()=>canopy(m,p,1.221,1.512,.516,'flat',top));
      m.rod(1.503*s,.153,.802,1.48*s,1.171,.806,.041,wall,7);
      m.rod(1.47*s,.836,.807,1.163*s,1.13,.824,.022,steel,5);
    }
    if(has('louvers')||has('vents')||has('screen')||has('stripes')||has('fins')){
      for(let i=-3;i<=3;i++){
        const louver=has('louvers')||has('vents')||has('stripes'),y1=.733+i*.114;
        if(louver)m.box(x,y1,d+.013,.532,.071,.066,i%2?top:has('stripes')?brand:navy);
        else m.box(x+i*.089,.74,d+.017,.046,.847-(i%2)*.118,.098,i%2?top:wall);
      }
    }
    if(has('brick')||has('stone')||has('ceramic')||has('mosaic'))for(let i=0;i<4;i++)for(let j=0;j<3;j++){
      const hue=has('brick')?brick:has('stone')?stone:j%2?brand:glass;
      m.box(x+(j-1)*.16+.036*(i%2),.363+.146*i,d+.012,.145,.129,.046,(i+j)%3?hue:shade(hue,1.328));
    }
    if(has('honeycomb')){
      // Exit 2's perforated metal raises each cell around a dark reveal.
      // A lift serves the right-hand bays in front of the patterned wall.
      const edge=s<0?-1.196:.412;
      for(let j=0;j<7;j++)for(let i=0;i<4;i++){
        const x=edge+.148*i+.074*(j%2),h=.337+.131*j;
        m.group(x,h,d+.031,0,()=>{
          m.frustum(0,0,0,.087,.082,.056,top,6);
          m.frustum(0,.03,0,.074,.073,.017,(i+j)%5?wall:0xdec881,6);
          if(!lod&&(i+j)%3)m.frustum(0,.041,0,.026,.023,.008,slate,6);
        },1,1.571);
      }
    }
  }
  if(id==='mayflower') {
    m.box(-.241,1.739,-.247,1.792,.431,.496,navy);
    if(lod)for(let i=-2;i<=2;i++) {
      loop(m,-.237+.332*i,1.787,.023,.117,.131,.019,plaster,7);
      badge(m,-.24+.332*i,1.795,.041,.06,gold,6);
    }
  }
}

export function pavilion(m,p) {
  const {kind,roof,top,wall,has,lod,id}=p;
  const wide=kind==='integrated',arched=roof==='arch'||has('curve')||roof==='barrel';
  const w=kind==='portal'?2.164:wide?3.119:2.738;
  const y=kind==='building'?1.584:kind==='portal'?1.308:1.47;
  const d=.317;
  m.group(0,0,-.188,0,()=>{
    stationWall(m,p,w,y);
    for(const a of sides) {
      if(arched) {
        m.box(a*(w*.5-.063),.699,0,.166,1.123,1.169,top);
        m.curve([[a*(w*.5-.055),.862,.584,.061,top],[a*(w*.5-.113),1.174,.584,.061,top],
          [a*(w*.5-.344),1.329,.584,.058,top],[a*(w*.5-.583),1.339,.584,.056,top]]);
      } else pillar(m,a*(w*.5-.116),.496,.169,y-.286,has('columns')?.091:.067,wall,top,has('columns'));
      m.group(a*(w*.5-.108),.748,0,a*1.571,()=>{
        // Keep the side windows outside the return of an arched portal.
        const z=arched?.149:.058;
        panes(m,0,0,z,.732,.831,has('glass')||arched?glass:shade(wall,.751),top,lod);
        if(!lod){
          m.box(0,-.52,z,.874,.109,.112,steel);
          for(let j=0;j<3;j++)m.box(0,.262+.057*j,z+.075,.695,.022,.066,cream);
          m.rod(-.434,-.54,z+.089,-.434,.599,z+.071,.026,steel,5);
        }
      });
    }
    canopy(m,p,y,w+.139,1.311);
  });
  wallDetails(m,p,w,y,d+.063);
  if(has('wing'))m.group(0,.03,.373,0,()=>canopy(m,p,1.31,w+.107,.449,'wing'));
  if(has('twin'))m.group(-.798,0,-.398,0,()=>{
    m.box(0,y+.151,0,1.154,.371,.838,steel);
    windowLight(m,0,y+.152,.426,1.034,.241,glass);
    canopy(m,p,y+.409,1.35,.953);
  });
  if(id==='stadium') {
    for(let j=-2;j<=2;j++)m.curve([[1.404,.16,.426+j*.184,.043,cream],
      [1.284,1.152,.426+j*.184,.052,steel],[.66,1.838,.426+j*.184,.061,sky],
      [-.166,1.959,.426+j*.184,.051,sky],[-1.26,1.611,.42+j*.184,.041,steel]],6);
  }
}
