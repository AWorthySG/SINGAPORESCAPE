import {surface,finish as F,illuminated} from '../../preview-3d/surfaces.js';
import {mix,facing,courses,windowLight} from '../../preview-3d/carpentry.js';
import {sheet} from '../../preview-3d/modelling.js';
import {cream,teak,navy,stone,red,steel,glass,slate,jade,gold,white,brass,sides,shade} from '../ports/masonry.js';
import {letters} from './letters.js';
import {border} from './borders.js';

// A projecting canopy over an entrance or a row of kitchen windows.
// The rounded edge catches skylight even in the reduced view.
function visor(m,x,y,z,w,d,c,lod){
  const edge=mix(c,navy,.415);
  const seam=mix(c,cream,.614);
  surface(m,F.zinc,()=>{
    m.group(x,y,z,0,()=>courses(m,0,0,[
      [-.072,w-.072,d-.053,.046,edge],[-.031,w,d,.067,c],
      [.012,w,d,.073,seam],[.027,w-.03,d-.015,.06,c],
    ],lod?1:2));
    if(!lod)for(const s of sides){
      const a=x+s*w*.346;
      m.rod(a,y-.196,z-d*.38,a,y-.069,z+d*.34,.018,edge,5);
    }
  });
}

function shutter(m,s,x,y,z,w,h,lod,c){
  surface(m,F.timber,()=>{
    const base=shade(c,.643);
    facing(m,x,y,z,w,h,base);
    const count=lod?4:8;
    for(let j=0;j<count;j++){
      const v=y+h*((j+.5)/count-.5);
      const lo=v-h*.456/count,hi=v+h*.426/count;
      m.quad([x-w*.452,lo,z+.031],[x+w*.452,lo,z+.031],
        [x+w*.452,hi,z+.004],[x-w*.452,hi,z+.004],j%2?c:shade(c,1.156));
    }
    if(!lod){
      for(const a of sides)m.box(x+a*w*.446,y,z+.022,w*.101,h+.006,.042,c);
      m.rod(x+s*w*.283,y-.071,z+.043,x+s*w*.283,y+.016,z+.043,.012,brass,5);
    }
  });
}

// At the back of the lot, delivery shutters and a staff entrance for
// markets, louvred windows and a small service door for coffee shops.
function service(m,p){
  const {lod,grocery,frame,sign}=p;
  const paint=mix(frame,teak,.349),tint=mix(sign,cream,.173);
  m.group(0,0,-.766,Math.PI,()=>{
    const x=grocery?.673:0;
    facing(m,0,.294,.013,2.644,.264,paint);
    facing(m,0,.389,.018,2.644,.035,cream);
    facing(m,x,.781,.022,.676,1.184,paint);
    facing(m,x,.754,.028,.549,1.127,grocery?steel:teak);
    windowLight(m,x,1.013,.036,.401,.381,glass,false,false);
    facing(m,x,.544,.042,.398,.044,brass);
    if(grocery){
      const l=-.494;
      facing(m,l,.739,.021,1.313,1.112,navy);
      const n=lod?6:13;
      for(let j=0;j<n;j++)facing(m,l,.239+1.049*(j+.5)/n,.032,
        1.276,.967/n,j===1?paint:j===2?tint:j%2?0x9ba4ab:0xbbbfae);
      if(!lod){
        m.box(l,.183,.138,1.388,.101,.301,stone);
        for(const a of sides){
          m.box(l+a*.672,.783,.042,.041,1.146,.071,frame);
          m.rod(l+a*.629,.223,.246,l+a*.629,.46,.246,.034,gold,6);
        }
      }
    }else for(const d of sides){
      const x=d*.793;
      windowLight(m,x,.97,.022,.528,.727,glass,true);
      facing(m,x,1.096,.037,.53,.044,cream);
      facing(m,x,.978,.04,.027,.741,cream);
      for(const s of sides)shutter(m,s,x+s*.338,.971,.033,.142,.754,lod,frame);
      if(!lod){
        m.box(x,.548,.074,.774,.129,.207,paint);
        border(m,x,.611,.097,.669,.172,lod,d===1?gold:red);
      }
    }
    if(lod){
      facing(m,0,1.435,.079,2.621,.099,tint);
      return;
    }
    m.box(x,.184,.151,.746,.084,.32,stone);
    m.rod(x+.184,.617,.051,x+.184,.785,.051,.016,gold,6);
    visor(m,0,1.412,.135,2.676,.314,frame,false);
    for(const s of sides){
      m.rod(s*1.298,.177,.051,s*1.298,1.641,.051,.031,steel,6);
      m.box(1.301*s,.506,.058,.081,.051,.074,cream);
    }
    surface(m,illuminated.strip,()=>m.box(x,1.327,.151,.369,.047,.083,0xffdf78));
  });
}

export function shopSides(m,p){
  const {lod,sign,frame,grocery,chain,label,text}=p;
  const traditional=chain==='yakun'||chain==='toastbox';
  service(m,p);
  for(const d of sides)m.group(d*1.371,0,-.053,d*Math.PI/2,()=>{
    facing(m,0,.288,.011,1.266,.241,shade(frame,.699));
    facing(m,0,.377,.016,1.266,.062,grocery?sign:frame);
    if(lod){
      facing(m,0,1.529,.013,1.308,.257,sign);
      return;
    }
    visor(m,0,1.341,.052,1.141,.211,frame,false);
    if(traditional)for(const s of sides)shutter(m,s,s*.515,.88,.033,.137,.849,false,frame);
    const ink=grocery?sign:mix(sign,teak,.447);
    m.box(0,1.578,.025,1.304,.295,.065,ink);
    surface(m,illuminated.sign,()=>{
      letters(m,0,1.567,.062,1.115,.142,label,text);
    });
    if(grocery){
      for(let j=-2;j<=2;j++){
        facing(m,j*.133,.671,.083,.101,.051,j%2?white:gold);
      }
    }else{
      m.box(0,.452,.083,.979,.086,.198,cream);
      for(let j=-3;j<=3;j++)facing(m,j*.126,.793,.083,.052,.052,cream);
    }
  });
}

// Raised lights break up the long supermarket roof. The transoms are
// sloped, and the top catches a narrow highlight on the turned edge.
export function roofLights(m,market,lod){
  const end=market?.471:.623,top=market?0xc94331:0x358ac3;
  surface(m,F.zinc,()=>{
    m.box(0,2.259,-.218,2*end+.086,.046,.642,slate);
    for(const s of sides){
      const a=[-end,2.276,-.218+s*.292],b=[end,2.276,-.218+s*.292];
      const f=[end,2.347,-.218],g=[-end,2.347,-.218];
      surface(m,F.glazing,()=>{
        if(s===1)m.quad(a,b,f,g,0x68c9c9);
        else m.quad(b,a,g,f,0x45748d);
      });
      if(!lod)for(let j=-2;j<=2;j++){
        const x=end*j*.5;
        m.rod(x,2.356,-.218,x,2.283,-.218+s*.299,.014,cream,4);
      }
      m.tri([s*end,2.273,-.51],[s*end,2.273,.072],[s*end,2.346,-.218],top);
    }
    m.box(0,2.355,-.218,2*end+.039,.039,.06,white);
    if(!market){
      m.box(0,2.001,.717,2.789,.134,.114,0x19599c);
      m.box(0,2.106,.726,2.832,.044,.079,red);
      for(let j=-1;j<=1;j++){
        const x=j*.612;
        facing(m,x,2.009,.777,.351,.067,cream);
        facing(m,x,2.009,.782,.196,.032,0x167faa);
      }
    }
    for(const s of sides){
      m.box(0,2.276,.671*s,2.722,.063,.062,top);
      if(!lod&&s>0)for(let i=-3;i<=3;i++)
        m.box(i*.368,2.246,.344,.018,.022,.571,cream);
    }
  });
}

export function arcade(m,lod){
  const rib=(u,v)=>{
    const a=(u-.5)*Math.PI;
    return [1.479*Math.sin(a),1.759+.432*Math.cos(a),1.531*v-.781];
  };
  surface(m,F.zinc,()=>{
    const c=0x1d755e;
    sheet(m,rib,lod?10:22,3,(u,v)=>mix(c,jade,.431+.371*Math.cos(38*u)),true);
    for(const s of sides){
      const z=s*.776-.014;
      // Infill the semi-elliptical ends. Pair the glazed bays with
      // radial fins instead of drawing an ellipsoid through the shop.
      const count=lod?10:18;
      for(let j=0;j<count;j++){
        const a=rib(j/count,0),b=rib((j+1)/count,0);
        a[2]=z;b[2]=z;
        surface(m,F.glazing,()=>m.tri([0,1.758,z],a,b,j%2?glass:navy));
        if(!lod&&j%2===1)m.rod(0,1.771,z+.021*s,a[0],a[1],z+.022*s,.014,gold,5);
      }
      m.box(0,1.766,z,2.974,.052,.077,gold);
    }
    if(!lod)for(let i=-2;i<=2;i++){
      const z=i*.364-.014;
      const path=Array.from({length:15},(_,j)=>{
        const [x,y]=rib(j/14,0);
        return [x*1.012,y+.009,z,.021,brass];
      });
      m.sweep(path,5);
    }
  });
}

export function shophouse(m,chain,lod){
  const tea=chain==='toastbox',coffee=chain==='yakun';
  if(tea){
    for(let i=-3;i<=3;i++){
      shutter(m,Math.sign(i)||1,i*.339,1.862,.484,.279,.249,lod,0x23675a);
    }
    for(const s of sides){
      m.box(0,2.078,s*.613-.048,2.866,.041,.064,0x276d69);
      if(!lod)for(let i=-3;i<=3;i++)m.box(i*.329,2.088,.245*s,.038,.033,.452,0x76c6ba);
      m.box(1.213*s,1.928,.549,.107,.28,.161,cream);
      m.box(1.213*s,1.989,.582,.161,.054,.179,brass);
    }
  }
  if(!coffee&&!tea)return;
  // The serving counter sits on a low tiled dado. Draw an interlocking
  // diamond border in the plane of the tile, without separate cubes.
  const ink=tea?0x117d74:0x9a3325;
  const n=lod?9:17;
  const dx=2.22/n;
  for(let i=0;i<n;i++){
    const x=dx*(i-(n-1)*.5),y=.49,z=.892,r=dx*.372;
    facing(m,x,y,z,dx-.005,.195,cream);
    m.quad([x-r,y,z+.004],[x,y-.076,z+.004],[x+r,y,z+.004],[x,y+.076,z+.004],i%2?ink:brass);
  }
  if(!lod)for(const d of sides){
    m.frustum(d*.478,.846,.899,.146,.156,.023,cream,10);
    m.ellipsoid(d*.478,.886,.891,.071,.064,.073,white,8,5);
    m.ellipsoid(d*.478,.906,.902,.059,.051,.054,0xffb630,7,4);
  }
}
