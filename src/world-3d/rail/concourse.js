import { sides, navy, slate, steel, glass, cream, white, gold, brick, jade, red, plaster, ink, stone,
  base, stairs, pillar, archWindow, panes, badge, shade, blossom, loop, plank } from '../ports/masonry.js';
import { canopy } from './roof.js';

const sky=0x98dfe4,amber=0xffb944;
function lightbox(m,x,y,z,line,code) {
  m.box(x,y,z,.271,.322,.098,navy);
  m.block(x,y+.05,z+.057,.257,.251,.059,red,.029);
  for(const d of sides) {
    m.rod(x+.093*d,y+.004,z+.099,x,y+.118,z+.099,.026,white,6);
    m.box(x+.061*d,y-.076,z+.107,.049,.029,.031,white);
  }
  m.box(x,y-.077,z+.064,.286,.067,.099,line);
  if(code)m.box(x,y-.141,z,.18,.023,.078,code);
}

export function street(m,p) {
  const {has,lod,wall,line,top,preview,kind}=p;
  const up=kind==='viaduct',cut=kind==='cutting';
  const x=has('lift')?-.191:has('twin')?.103:0;
  base(m,up?3.457:3.227,1.809,stone);
  if(up) {
    m.box(0,.55,-.293,2.091,.939,.691,wall);
    for(const d of sides) m.box(1.058*d,.672,-.009,.319,1.107,1.131,wall);
  }
  m.group(x,0,cut?.061:0,0,()=>{
    m.box(0,.627,.195,1.092,1.059,.354,navy);
    m.box(0,.591,.383,.947,.641,.056,ink);
    for(let j=-1;j<=1;j++)m.box(.239*j,.621,.424,.193,.412,.036,preview?slate:j?0xffce75:amber);
    m.box(0,.717,.447,.807,.022,.029,white);
    m.box(0,.43,.49,.979,.079,.196,stone);
    for(const d of sides){
      const tone=has('steel')?steel:wall;
      m.box(.483*d,.699,.422,.087,.698,.143,tone);
      const rail=has('escalator')||has('stair');
      plank(m,d*.504,.77,.484,d*.504,.367,1.139,.073,rail?.101:.062,navy);
      m.rod(.504*d,.768,.491,.504*d,.371,1.139,.018,white,5);
      if(rail)plank(m,d*.504,.596,.484,d*.504,.206,1.139,.094,.299,steel);
      else m.box(.504*d,.286,1.082,.046,.226,.062,steel);
    }
    stairs(m,0,.604,.849,.399,has('stair')?slate:stone,5,.107);
    if(has('escalator'))plank(m,0,.541,.529,0,.155,1.117,.068,.182,navy);
    m.box(0,1.024,.497,1.293,.123,.447,top);
    m.box(0,.957,.724,1.244,.041,.023,0xffce75);
    for(const d of sides) m.box(d*.549,.766,.516,.036,.316,.062,gold);
    m.box(0,1.079,.734,.743,.178,.073,navy);
    const count=Math.max(1,p.lines.length);
    for(let j=0;j<count;j++) {
      m.box((j-(count-1)/2)*.643/count,1.083,.785,.623/count,.091,.031,p.lines[j]||line);
      if(!lod)m.box((j-(count-1)/2)*.643/count,1.086,.804,.289/count,.024,.011,white);
    }
  });
  const light=has('lift')?-1.042:1.013;
  m.frustum(light,.57,.862,.061,.043,.833,navy,7);
  lightbox(m,light,.99,.867,line,p.lines[1]);
  if(has('signs')) lightbox(m,-light,.941,.738,line);
  if(has('lift')) {
    m.box(1.067,1.006,-.055,.493,1.713,.718,top);
    m.box(1.067,1.914,-.055,.559,.11,.814,slate);
    panes(m,1.062,1.242,.319,.427,1.078,glass,navy,lod);
    m.box(1.067,.451,.337,.327,.564,.051,steel);
    m.box(1.067,.451,.376,.026,.556,.039,navy);
    for(const d of sides)m.rod(1.064+d*.051,.848,.382,1.064,.918,.382,.018,white,5);
  }
  if(has('garden')||has('trees')||has('palms')||cut){
    for(const d of sides) {
      m.block(d*1.277,.236,.707,.513,.228,.407,0xaa7952);
      for(let i=-1;i<=1;i++) {
        const r=has('garden')?.213:.142;
        m.ellipsoid(d*(1.256+.145*i),.418,.717,r,r*(1.166-.164*i*i),r,jade,7,4);
        if(!lod)blossom(m,d*(1.26+.153*i),.516,.853,.061,i%2?0xfe7192:gold);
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
      m.box(1.503*s,.637,.801,.061,.921,.089,wall);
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
    if(has('honeycomb')) {
      for(let j=0;j<4;j++)for(let i=0;i<4;i++){
        const a=s*(.619+.175*i+.079*(j%2)),u=.43+.181*j;
        m.group(a,u,d+.026,0,()=>{
          m.frustum(0,0,0,.108,.104,.066,top,6);
          m.frustum(0,.039,0,.091,.085,.024,(i+j)%4?wall:0xe5cd7d,6);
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
  const tint=has('glass')||kind==='pavilion'?glass:wall;
  const d=.317;
  m.group(0,0,-.188,0,()=>{
    m.box(0,y*.5,0,w-.216,y,1.003,wall);
    for(const a of sides) {
      m.box(0,y*.572,.506*a,w-.294,y*.704,.061,tint);
      if(tint===glass)for(let i=-4;i<=4;i++) m.box((w-.316)*i/8,.751,.543*a,.044,1.06,.033,navy);
      if(arched) {
        m.box(a*(w*.5-.063),.699,0,.166,1.123,1.169,top);
        m.curve([[a*(w*.5-.055),.862,.584,.061,top],[a*(w*.5-.113),1.174,.584,.061,top],
          [a*(w*.5-.344),1.329,.584,.058,top],[a*(w*.5-.583),1.339,.584,.056,top]]);
      } else pillar(m,a*(w*.5-.116),.496,.169,y-.286,has('columns')?.091:.067,wall,top,has('columns'));
      m.group(a*(w*.5-.108),.748,0,a*1.571,()=>{
        panes(m,0,0,.029,.742,.812,has('glass')?glass:shade(wall,.751),top,lod);
      });
    }
    canopy(m,p,y,w+.139,1.311);
  });
  wallDetails(m,p,w,y,d+.063);
  if(has('wing'))m.group(0,.03,.373,0,()=>canopy(m,p,1.31,w+.107,.449,'wing'));
  if(has('twin'))m.group(-.798,0,-.398,0,()=>canopy(m,p,y+.409,1.35,.953));
  if(id==='stadium') {
    for(let j=-2;j<=2;j++)m.curve([[1.404,.16,.426+j*.184,.043,cream],
      [1.284,1.152,.426+j*.184,.052,steel],[.66,1.838,.426+j*.184,.061,sky],
      [-.166,1.959,.426+j*.184,.051,sky],[-1.26,1.611,.42+j*.184,.041,steel]],6);
  }
}
