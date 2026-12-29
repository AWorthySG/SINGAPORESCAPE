import {contour,marking} from '../creatures/contour.js';
import {sides,shade,dark,pearl,gold} from '../creatures/shapes.js';
import {vane} from '../creatures/vanes.js';
import {bead} from '../../preview-3d/models/figure.js';
import {vapour} from './wraiths.js';
import {undyed} from '../paint/palette.js';
import {phase} from './smallFolk.js';
import {surface,illuminated} from '../../preview-3d/surfaces.js';

// Number of tongues, crown height, sweep, tail split, depth and direction
// of the curl at rest. The second set describes the field broods.
const trails=[
  [4,.32,.28,2,.424,-1],[2,.226,.203,1,.282,-1],[5,.233,.346,3,.584,1],
  [3,.528,.421,2,.369,1],[6,.376,.386,3,.657,-1],null,null,
  [3,.418,.566,3,.329,-1],[7,.297,.528,2,.48,1],
  [4,.53,.224,1,.736,1],[6,.443,.543,3,.52,-1],[8,.507,.426,4,.627,1],
];
const broods=[
  [3,.303,.414,3,.379,1],[3,.192,.24,2,.378,1],[4,.4,.237,2,.624,-1],
  [6,.491,.371,1,.537,-1],[4,.269,.561,3,.442,1],null,null,
  [6,.362,.421,4,.685,1],[5,.51,.269,2,.524,-1],
  [5,.217,.464,3,.789,1],[3,.527,.394,2,.629,1],[7,.386,.572,3,.482,-1],
];

function current(m,p,rows,phase,highlight){
  const len=rows.length-1,c=rows[0][4],rib=highlight||shade(c,1.403);
  const wake=rows[0][1]<0;
  const span=[];
  const current=rows.map(([x,y,z,r,col],i)=>{
    const f=i/len,k=f*f,t=p.t*4.238-f*4.86+phase;
    const u=x+.061*k*Math.sin(t),v=y+.05*k*Math.cos(t*.918);
    const w=z+k*(.031*Math.cos(t-1.39)-.151*p.hit);
    const tip=Math.max(0,r*(1.14-.48*f));
    // The vanes start partway down the core. A twist narrows them
    // through the first bend before the broad free edge lifts again.
    const a=(wake?1.512:.042)+.536*Math.sin(i*.317+phase*.341);
    const dx=Math.cos(a)*tip,dy=Math.sin(a)*tip;
    span.push([[u-dx,v-dy,w-.213*tip],[u+dx,v+dy,w+.251*tip]]);
    return [u,v,w,tip*(.678-.261*f),col];
  });
  m.curve(current,7);
  surface(m,illuminated.sign,()=>{
    const edge=span.flatMap((pair,i)=>{
      if(!i||m.coarse===2)return [pair];
      const l=span[i-1];
      const mid=pair.map((pt,j)=>pt.map((v,t)=>{
        const a=(span[i-2]||l)[j][t],b=l[j][t],d=(span[i+1]||pair)[j][t];
        return (.5625*(b+v)-.0625*(a+d));
      }));
      return [mid,pair];
    });
    const at=vane(m,edge,c,shade(c,.736),{camber:.061,vein:rib,band:.237});
    if(!m.coarse&&highlight){
      const line=[.031,.171,.299,.392,.509,.62,.743,.812,.901].map(u=>
        [...at(u,.48,.007),.012*Math.sin(Math.PI*u),rib]);
      m.sweep(line,6);
    }
  });
}

function flares(m,p,plan,c,k,edge){
  const [n,height,width,,,d]=plan;
  const {rank,habitat}=p.form||{};
  const count=m.coarse===2?Math.min(5,n):n;
  for(let i=0;i<count;i++){
    const a=(2*i/(count-1)-1)*d,amp=1-a*a,v=Math.sin(i*2.16);
    const x=a*width*.913;
    const h=.087+height*(.681+amp*.32)+v*.065;
    const z=-.194-amp*.107;
    const r=amp*.052+.076;
    const shift=a*.128+d*(habitat?.129:.089),f=shift>0?1:-1;
    // A rolling crest composed of one major flame and smaller curled
    // tongues. The underside recedes slowly to clear the next layer.
    current(m,p,[[a*.097,.045,.018,r*.74,c],[a*.131,.131,-.044,r,c],
      [x*.509,.141+.21*h,-.135,r*.948,c],
      [x*.88,h*.734,z*.831,r*.719,k],[x,h*.849,z,r*.607,k],
      [x-.022*f,h*.709,z-.085,r*.461,c],[x+.017*f,h*.632,z-.147,r*.377,c],
      [x+.089*f,h*.686,z-.186,r*.304,k],[x+.103*f,h*.864,z-.226,r*.239,k],
      [x+.051*f,h*.978,z-.269,r*.142,edge],
      [x+.008*f,h*.887,z-.333,0,edge]],i*1.81,amp>.681?edge:null);
  }
  // The flame roots merge over the scalp.
  for(const s of sides){
    const x=s*width*.514;
    const h=height*(s===d?.769:.551);
    current(m,p,[[0,.054,0,.171,c],[x*.321,.152,-.084,.174,c],
      [x*.661,h*.451+.065,-.172,.159,k],[x*.873,h*.674+.061,-.252,.121,c],
      [x,h*.712+.042,-.347,.083,k],[x+.021*d,h*.791+.051,-.43,.058,edge],
      [x+.046*d,h+.041,-.457,.029,k],[x,h+.064,-.507,0,c]],s,edge);
  }
  if(habitat||rank>=7)for(const s of sides){
    const y=.147+height*.363;
    const x=s*(width+.043),a=s*.073;
    vapour(m,p,[[x,y,-.126,0,k],[x+a*.51,y+.081,-.141,.024,c],
      [x+a*.24,y+.147,-.158,.017,k],[x+a,y+.173,-.201,0,edge]],1.33*s,.615);
  }
}

function tongues(m,p,plan,c,k,edge,ember){
  const [,,,n,depth,d]=plan;
  const root=ember?-.036:-.183;
  for(let j=0;j<n;j++){
    const u=n===1?0:j/(n-1)-.5;
    const x=u*.194;
    const z=-depth*(.886+.392*Math.sin(j*2.781));
    const h=ember?-.251+u*.114:-.391+u*.126;
    const sweep=d*(ember?.116:.138)+u*(ember?.498:.394);
    const curve=j%2?.053:-.049;
    current(m,p,[[x,root,-.063,.091,c],[x*1.26,root-.093,-.113,.142,c],
      [x*.967,h+.102,-.171,.132,k],[x+.28*sweep,h+.021,-.193,.108,c],
      [x+.724*sweep,h-.041,z*.31-.114,.102,c],
      [x+.927*sweep,h-.041,z*.612-.089,.079,k],
      [x+sweep,h+.037,z*.821-.108,.047,k],
      [x+sweep+curve,h+.11,z-.144,.036,c],
      [x+sweep+.041*d,h+.101,z-.212,.031,c],
      [x+sweep+.037*d,h+.033,z-.243,.02,k],
      [x+sweep,h-.012,z-.231,.014,k],[x+.806*sweep,h+.003,z-.179,0,edge]],
      j*2.26+1.123,edge);
  }
}

function penanggal(m,p,plan){
  const c=0xe1373b,k=0xff6459,edge=0xffb35f;
  // The red skull is one sculpted flame from the small chin lobes to
  // the brow. The eye sockets are inset, with a hot core in each.
  m.lathe([[-.154,0,0,c,.119],[-.123,.113,.098,c,.127],
    [-.066,.196,.177,k,.069],[.044,.228,.213,c,.032],
    [.115,.209,.184,c,.021],[.183,.167,.174,k,-.021],
    [.221,.089,.101,k,-.058],[.248,0,0,c,-.076]],16,true,true);
  for(let j=-2;j<=2;j++){
    const x=.053*j;
    m.curve([[x,-.074,.177,.041,c],[x,-.116,.202,.032,k],
      [x,-.162+.012*j*j,.196,.021,edge],[x,-.181+.012*j*j,.191,0,c]],7);
  }
  for(const d of sides){
    m.group(d*.093,.029,.216,d*.415,()=>{
      m.ellipsoid(0,0,0,.071,.094,.018,0x912738,12,7);
      surface(m,illuminated.sign,()=>{
        m.ellipsoid(.002*d,.004,.012,.057,.081,.014,0xffb942,12,7);
        m.ellipsoid(.004*d,.012,.022,.046,.071,.009,0xfff6b4,12,7);
      });
      m.curve([[-.057*d,.053,.012,.006,c],[0,.109,.003,.016,edge],[.088*d,.079,-.02,0,k]],7);
    },1,0,d*.21);
  }
  flares(m,p,plan,c,k,edge);
  tongues(m,p,plan,c,k,edge,true);
  // Forked side flames leave the face clear as the skull dives.
  for(const d of sides) {
    const x=d*plan[2];
    const h=.066*Math.sin(p.t*4+d)+.048;
    current(m,p,[[d*.131,-.039,0,.089,c],[x*.69,-.064,-.072,.067,c],
      [x*.971,-.036,-.161,.046,k],[x*1.064,h,-.202,.034,c],
      [x*.967,h+.043,-.241,.021,k],[x*.809,h+.022,-.26,.012,k],[x*.817,h-.033,-.275,0,edge]],d,edge);
  }
}

function raya(m,p,plan){
  const c=0x8753cd,k=0xb56ee7,edge=0xf6bafb;
  const root=contour(m,[[-.349,0,.069,.069],[-.18,.167,-.097,.202],
    [-.006,.236,-.157,.21],[.116,.211,-.136,.173],[.191,.164,-.12,.099],
    [.23,.088,-.103,.031],[.266,0,-.067,-.067]],c,{n:17,belly:0x5f3289,back:k});
  for(const d of sides){
    marking(m,root,[[.012,d*.869,.001],[.099,1.02*d,.042],[.173,1.366*d,.028],[.214,1.72*d,.001]],0x582974);
    m.group(.103*d,.013,.211,d*.563,()=>{
      m.ellipsoid(0,0,0,.063,.031,.021,dark,10,5);
      m.ellipsoid(-.004*d,0,.012,.046,.018,.016,pearl,9,5);
      m.curve([[-.058*d,-.022,.006,.007,dark],[0,.028,.017,.011,dark],[.086*d,.061,-.041,0,c]],7);
    },1,0,.573*d);
    const y=-.227+.126*p.hit+.048*d;
    const x=d*(.269-p.hit*.069+.163*plan[2]);
    const z=.117+.264*p.hit;
    m.curve([[.059*d,-.076,-.127,.077,c],[.121*d,-.179,-.081,.068,k],
      [.227*d,y-.039,-.017,.059,c],[x,y,z,.046,k]],8);
    for(let i=-1;i<=1;i++)m.curve([[x,y,z,.029,k],[x+i*.057,y+.042,z+.066,.022,k],
      [x+i*.066,y-.011,z+.121,.016,c],[x+i*.061,y-.066,z+.087,.001,edge]],6);
  }
  const length=.391+.031*Math.sin(p.t*4);
  m.lathe([[-length,0,0,c,-.193],[-.279,.108,.102,c,-.126],
    [-.201,.092,.077,k,-.089],[-.103,.081,.087,c,-.051],[0,0,0,c]],12,true,true);
  flares(m,p,plan,c,k,edge);
  tongues(m,p,plan,c,k,edge,false);
}

function oil(m,p){
  const index=phase(p),{t,hit}=p;
  const base=0x211534,pool=0x372052,ink=0x29194a,pink=0xf9438f;
  const tones=[0x8356d5,0xe34e98,0xfbd040,0x20c6b7,0x6253de];
  const n=[2,3,4,1,5,3][index];
  const width=[.272,.307,.26,.219,.254,.327][index];
  const fall=[.479,.596,.528,.612,.467,.534][index];
  const skin=contour(m,[[-.373,0,.108,.108],[-.271,.139,-.089,.187],
    [-.186,.192,-.147,.261],[-.066,width,-.181,.28],[.05,width,-.213,.261],
    [.153,.216,-.176,.181],[.228,.157,-.141,.102],[.281,.099,-.103,.037],
    [.31,0,-.043,-.043]],base,{n:21,belly:ink,back:pool});
  for(const d of sides){
    const a=d*1.574;
    const [x,y,z]=skin(.217,a);
    m.group(x,y,z,.464*d,()=>{
      m.ellipsoid(0,0,0,.083,.044,.026,ink,10,6);
      surface(m,illuminated.sign,()=>{
        m.ellipsoid(0,0,.019,.062,.031,.011,0xfe2554,10,6);
        m.ellipsoid(-d*.011,.002,.029,.038,.019,.009,pearl,9,5);
      });
    },1,0,d*.576);
    // Oil film follows the same section as the brow and crown. Preserve
    // the narrow spectral highlights on differently coloured field forms.
    if(m.coarse!==2)undyed(m,()=>{
      for(let j=0;j<5;j++){
        const q=j*.018;
        marking(m,skin,[[-.232+q,d*1.49,.001],[-.148+q,d*1.093,.006],
          [-.073+q,d*.756,.008],[.018+q,d*.381,.01],
          [.038+q,0,.01]],tones[j],.005+.0003*j);
      }
    });
    const open=[.333,.476,.404,.252,.351,.497][index];
    const raise=[0,.137,-.082,-.034,.131,.047][index]*d;
    const palm=[d*(open*(1-hit)+.406*hit),-.302+.055*Math.sin(t*4+d)+.137*hit+raise*(1-hit),.193+.276*hit];
    m.curve([[.079*d,-.113,-.028,.081,base],[.226*d,-.249,-.084,.064,pool],
      [d*.314,palm[1]-.047,.043,.061,base],[...palm,.061,ink]],9);
    for(let j=-1;j<=1;j++){
      const [x,y,z]=palm;
      const r=.097-.03*j*j;
      m.curve([[x,y,z,.033,base],[x+.056*j,y+.047,z+.061,.026,pool],
        [x+.069*j,y+.024,z+r,.019,ink],[x+.061*j,y-.074,z+r+.021,.001,pink]],7);
    }
  }
  if(index===1||index===4){
    // A split, liquid crest trails the body. Its fine filaments turn
    // over the thicker ridge as the shade leans forward.
    for(let i=-2;i<=2;i++){
      const x=i*.068,a=t*3.5+i*1.117;
      const tip=[x*2.157+.061*Math.sin(a),.424-.031*i*i+.061*Math.cos(a),-.198-.148*hit];
      m.curve([[x,.149,.049,.069,base],[x*1.036,.26-.014*i*i,.021,.049,pool],
        [x*1.681,.344-.027*i*i,-.069,.024,ink],[...tip,.006,tones[i+2]]],8);
      m.ellipsoid(...tip,.024,.031,.024,tones[i+2],7,5);
    }
  }
  m.ellipsoid(0,-.093,.266,.042,.021,.018,pink,10,6);
  for(let j=0;j<n;j++){
    const s=n===1?0:j/(n-1)-.5;
    const x=s*width,y=-fall+.046*Math.sin(t*3.277+j);
    const a=index>=3?1:-1;
    const w=x*1.97+a*.198;
    const z=-.311-.084*j;
    const stream=[[x*.6,-.063,-.061,.101,base],[x,-.186,-.155,.128,pool],
      [x*1.072,-.312,-.172,.091,ink],[w*.714,y+.041,z*.772,.083,base],
      [w,y+.008,z,.053,pool],[w+a*.118,y+.049,z-.068,.037,ink],
      [w+a*.116,y+.145,z-.114,.017,base],[w+a*.027,y+.141,z-.141,0,pool]];
    vapour(m,p,stream,j);
    if(!m.coarse)undyed(m,()=>vapour(m,p,stream.map(([x,y,z,r])=>
      [x-a*.47*r,y+.421*r,z+.729*r,.106*r,tones[j%5]]),j));
  }
  for(let j=0;j<1+index%3;j++){
    const x=(index<3?-1:1)*(.24+.078*j),y=.281-j*.103;
    const rows=[[0,.103,-.123,.092,base],[x*.618,y,-.134,.083,pool],[x,y+.086,-.196,.058,ink],
      [x*1.317,y+.053,-.231,.039,pool],[x*1.372,y-.074,-.292,.021,ink],
      [x,y-.126,-.265,0,pool]];
    vapour(m,p,rows,j+.34);
    if(j)bead(m,x*1.236,y-.156,-.256,.036,pool);
  }
}

export function apparition(m,p){
  const {rank=0,habitat}=p.form||{};
  if(p.key==='minyak_shade')return oil(m,p);
  const plan=(habitat?broods:trails)[rank]||trails[0];
  if(p.key==='penanggal')penanggal(m,p,plan);
  else raya(m,p,plan);
}
