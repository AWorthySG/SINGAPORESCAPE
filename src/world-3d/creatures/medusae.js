// A fluted bell with a luminous subumbrella. Its canals, flecks, and
// pendant oral arms follow the contracting rim rather than a rigid cap.
import {shade,pearl,sides} from './shapes.js';
import {vane} from './vanes.js';

const tau=Math.PI*2;
// Raise a clover of four translucent hoops on the moon jelly, following
// its actual changing radius. Avoid a separate plate over the forehead.
export function clover(m,skirt,canopy,peach){
  const c=peach?0xffb028:0xfd598c;
  const count=m.coarse?9:17;
  for(const d of sides)for(const b of sides){
    const path=[];
    for(let j=0;j<=count;j++){
      const a=j*tau/count,u=Math.cos(a),v=Math.sin(a);
      const x=(.058+u*.045+.014*v)*d;
      const y=.694+.115*b+b*(v*.095+.016*u);
      const r=skirt*(y<.598?.914-(y-.091/canopy)*.121/(.598-.091/canopy):
        y<.879?.793-(y-.598)*.29/.281:.503-(y-.879)*.272/.121);
      const z=Math.sqrt(Math.max(.001,r*r-x*x))+.006;
      path.push([x,y*canopy,z,.012-.002*v,u<-.408?peach?0xffdf83:0xffb8ce:c]);
    }
    m.sweep(path,7,true);
  }
}
const profiles={
  // Bell height, canal count, flare, arm breadth, tentacle density, curl and train length.
  young:      [.229,6,.02,.9,5,1.08,.73],
  wild:       [.363,7,.07,.71,6,.53,1.1],
  feral:      [.311,9,.14,.93,9,.84,1.04],
  elder:      [.285,8,.18,1.54,8,.41,.883],
  dire:       [.362,10,.11,1.21,7,.62,1.002],
  ancient:    [.288,11,.1,1.64,6,.91,.837],
  mythic:     [.247,12,.18,1.43,11,.716,1.248],
  primordial: [.379,8,.07,1.24,9,.886,.977],
  eternal:    [.303,7,.04,.87,14,.542,1.177],
  celestial:  [.263,11,.13,1.01,9,1.192,1.054],
  divine:     [.334,12,.151,1.326,13,1.033,1.101]
};
const plain=[.312,8,.097,1,7,.87,1.01],ice=0xc4faff,violet=0x8155d9;
const glow=[0x0c3ca9,0x3fbbe7,0x72f4ff,0x1d77e8,0x5240af,0xa084fb,0x514bd0];
// Box jellies carry four pedalia. In the coastal population the four
// corners are thicker, with a folded lappet over the root of each arm.
const bells={
  // flare of the rim, depth of the groove, radius of the dome, tilt, current
  young:[.117,.025,1.09,.071,-.31],wild:[.097,.037,.817,-.254,.057],
  feral:[.148,.071,.942,.212,.138],elder:[.204,.089,1.173,-.128,-.228],
  dire:[.127,.067,.814,.327,-.236],mythic:[.214,.024,.936,-.318,.19],
  primordial:[.182,.046,.783,.138,-.127],eternal:[.087,.082,.751,-.133,.307],
  celestial:[.181,.039,1.219,.215,.296],divine:[.159,.088,1.104,-.204,-.233]
};
function bell(m,n,at,k,wide,drop,field){
  const stations=[0,.17,.316,.487,.66,.841,1];
  const per=m.coarse===2?3:m.coarse?4:7;
  const paints=glow.map(c=>m.paint?.(c)?.mid??c),light=m.paint?.(ice)?.mid??ice;
  let last;
  for(let j=0;j<=per*n;j++){
    const a=tau*j/(n*per),x=Math.sin(a),z=Math.cos(a);
    const slice=stations.map((v,i)=>{
      const b=v*Math.PI*.5,r=Math.sin(b),col=j%per===0&&i>0&&i<5?light:paints[i];
      return [...at(v,a),x*r,Math.cos(b),z*r,col];
    });
    if(last)for(let i=1;i<slice.length;i++){
      if(i>1){m.vertex(...last[i-1]);m.vertex(...last[i]);m.vertex(...slice[i-1]);}
      m.vertex(...last[i]);m.vertex(...slice[i]);m.vertex(...slice[i-1]);
    }
    last=slice;
  }
  for(let j=0;j<n;j++){
    const a=j*tau/n;
    const lobe=[];
    const count=m.coarse?4:8;
    for(let l=0;l<=count;l++){
      const f=l/count,az=(j+f)*tau/n;
      const [x,y,z]=at(1,az);
      const u=Math.sin(f*Math.PI);
      const flare=1.021+wide*u**(field?.68:1.37);
      const depth=drop*(1+(j%2&&field?.894:0));
      lobe.push([[x*.994,y+.014,z*.994],[x*flare,y-.027-depth*u,z*flare]]);
    }
    const skin=vane(m,lobe,0x6396ff,ice,{camber:.013,vein:k,axis:[Math.sin(a+Math.PI/n),0,Math.cos(a+Math.PI/n)]});
    if(m.coarse===2)continue;
    if(!m.coarse){
      m.sweep([0,.21,.47,.71,1].map(t=>[...skin(t,1),.006,ice]),4);
      for(let h=0;h<5;h++){
        const f=.324+.428*((j*3+h*4)%7)/7;
        const p=at(f,a+(.18+.143*h)*tau/n,.004),r=h===2?.013:.006;
        m.ellipsoid(...p,r,r,r,h===2?pearl:ice,6,3);
      }
    }
    // A scalloped arc and dewdrops give the scale and depth of the
    // bell even when the small ripples disappear on a narrow screen.
    const pearls=[];
    for(let i=0;i<=6;i++){
      const u=i/6;
      const p=at(.541+.232*Math.sin(Math.PI*u),a+u*tau/n,.007);
      pearls.push([...p,i===3?.008:.004,i%2?ice:0xfa98e3]);
      if(i===3||(!m.coarse&&i%3===1)){
        const r=i===3?.014:.009;
        m.ellipsoid(...p,r,r,r,ice,6,3);
      }
    }
    m.sweep(pearls,4,true);
    // Each canal forks over the coronal groove.
    m.sweep(stations.slice(1).map((v,i)=>[...at(v,a,.004),i===5?.005:.008,i<3?k:ice]),5,true);
  }
}
export function boxMedusa(m,p,skirt,c,k,f,altitude){
  const {t,hit}=p;
  const {stage,habitat,fan=1,reach=1}=p.form||{};
  const [height,n,flare,ruffle,whips,curl,train]=profiles[stage]||plain;
  const [wide,drop,round,tilt,drift]=bells[stage]||[.099,.056,1,-.051,-.114];
  const field=!!habitat;
  const offset=(p.form?.rank||0)*1.97+(field?3.124:0);
  // Resolve the floor in the tilted bell's coordinates. When the crown
  // rolls, the downhill whips curl sideways sooner than the uphill ones.
  const pitch=tilt*.303*(1-hit),roll=tilt*(field?-1:1)*(1-hit);
  const horizontal=Math.cos(pitch)*Math.sin(roll),along=Math.sin(pitch);
  const vertical=Math.cos(pitch)*Math.cos(roll);
  m.group(0,0,0,0,()=>{
    const r=skirt*(1.03+.018*f)*(field?1.057-.271*tilt:.934+.197*tilt);
    const canopy=height*(1+.087*f)*(field?.855+.237*round-tilt*.51:1);
    const y0=-.034;
    const at=(v,a,lift=0)=>{
      const b=1.54*v,c=Math.cos(b),u=Math.sin(b),wave=Math.cos(a*n)*u*u;
      const facets=(field?.126:.049)*Math.cos(4*a)*u;
      const waist=field?1-.127*Math.sin(2.81*v)**2:1;
      const radius=r*u**(round+(field?.176:0))*(1+flare*.473*wave+facets)*waist+lift*u;
      return [Math.sin(a)*radius,y0+canopy*c+drop*.474*wave+c*lift,Math.cos(a)*radius];
    };
    bell(m,n,at,k,wide,drop,field);
    if(field||stage==='primordial'||stage==='celestial'){
      for(let j=0;j<4;j++){
        const a=tau*j/4,rows=[];
        const s=Math.sin(a),u=Math.cos(a);
        const long=stage==='primordial'||stage==='eternal';
        for(let i=0;i<=9;i++){
          const t=i/9;
          const [x,y,z]=at(.537+.456*t,a,-.008);
          const w=.061*Math.sin(t*Math.PI)**.633;
          const f=wide*1.38*t;
          const h=(long?.22:.116)*t*t;
          rows.push(sides.map(d=>[x+f*s+d*w*u,y-h,z+f*u-d*w*s]));
        }
        const ridge=vane(m,rows,0x644fcb,ice,{camber:.036,vein:k,axis:[s,0,u]});
        m.sweep(rows.map((_,i)=>[...ridge(i/9,.518,.006),.015-.011*i/9,ice]),5,true);
      }
    }
    m.lathe([[-.121,0,0,ice],[-.117,r*.282,r*.282,0xbe98fe],[-.093,r*.657,r*.657,violet],
      [-.077,r*.837,r*.837,c],[.041,r*.75,r*.75,0x58459f],[.053,0,0]],18,true,true);

    // Ribbons are frilled along opposed edges with a wider, soft base.
    const oral=habitat==='pale'?5:habitat==='russet'?3:4;
    for(let j=0;j<oral;j++){
      const a=tau*j/oral+.341,s=Math.sin(a),u=Math.cos(a);
      const l=(.374+.072*(j%2))*train;
      const rows=[],mid=[];
      const steps=m.coarse?8:19;
      for(let b=0;b<=steps;b++){
        const v=b/steps,phase=4.173*t+a-6.698*v+offset;
        const w=.054*ruffle*Math.pow(1-v,.58)+.003;
        const x=.107*s+v*(.101*Math.cos(phase)+drift*.831),y=-.09-v*l;
        const z=.093*u+v*(.075*Math.sin(phase)+hit*.421);
        const crimp=.018*Math.cos(phase*4.113)*(1-v*.831),theta=a+v*5.7;
        mid.push([x,y,z,w*.561,b===steps?ice:violet]);
        rows.push(sides.map(d=>[x+d*w*Math.cos(theta),y+d*crimp,z+d*w*Math.sin(theta)]));
      }
      vane(m,rows,0xde8eff,0xc6e8ff,{vein:0xffdbf0,axis:[s,0,u]});
      m.sweep(mid,6,true);
    }
    const count=whips+(habitat==='dusky'?3:0);
    for(let j=0;j<count;j++){
      const a=tau*(j+.46)/count+offset*.637,sign=Math.sin(a);
      const z0=r*.648*Math.cos(a),x0=r*.642*sign;
      const l=(.381+.179*(j%3)*.5+.042*Math.sin(j*1.166))*train*
        (field?(j%2?.757:1.139):.984);
      const rows=[],steps=m.coarse===2?8:m.coarse?13:21;
      for(let b=0;b<=steps;b++){
        const v=b/steps,q=4.1*t+1.18*a-v*(field?5.562:8.364)+offset;
        const trail=v*Math.cos(q)*.119+.061*v*v*Math.sin(a+1.87);
        const x=x0+v*(x0*fan*(field?.548:.219)+drift)+trail+sign*.086*curl*Math.sin(v*3);
        const z=z0+.118*v*Math.sin(q+.59)+.426*hit*v+.053*v*v*Math.cos(a+1.87);
        const fall=.063+v*l*(.89+.11*reach)-curl*.08*v*v*Math.sin(q-.61);
        const clearance=(altitude-.079+horizontal*x-along*z)/vertical;
        const tip=Math.max(0,fall-clearance+.098);
        const y=-fall+tip*tip/(tip+.098);
        rows.push([x+tip*drift,y,z+tip*.372,.002+(.019+.006*(j%2))*(1-v**1.83),v>.91?ice:v>.74?k:j%2?c:0x634cd3]);
      }
      m.sweep(rows,7,true);
      if(field&&j%3===0){
        const a=rows[steps-2],b=rows[steps];
        m.sweep([[...a.slice(0,3),.009,c],[...rows[steps-1].slice(0,3),.027,k],
          [...b.slice(0,3),.016,ice],[b[0],b[1]-.027,b[2],.002,ice]],7,true);
      }
      if(!m.coarse&&j%2===0)m.sweep(rows.map(([x,y,z,r])=>[x-.353*r,y,z+.881*r,r*.182,ice]),4);
    }
  },1,pitch,roll);
}
