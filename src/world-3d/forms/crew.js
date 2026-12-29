import {gold,sides,dark,pearl,shade} from '../creatures/shapes.js';
import {vane,vaneTip} from '../creatures/vanes.js';
import {deathMask} from '../creatures/bone.js';
import {bead,loop,rigid} from '../../preview-3d/models/figure.js';
import {closedHand} from '../../preview-3d/models/hands.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import {undyed} from '../paint/palette.js';
import {spoils} from './hands.js';

const bronze=0xad6329,shoe=0x562929,oak=0x773929,coal=0x322037,red=0xc72533,
  bone=0xffe5b5,silver=0xd7e6f6,tea=0x48736c;
// Cut, crown rise, hat width, outer feather count, coat length, blade curve.
// A fold of zero is a tied scarf. The bare back of the head is deliberate.
const patterns={
  '':         [3,.112,.443,0,.344,.183],
  young:      [0,.118,.247,0,.239,.113],
  wild:       [2,.101,.484,1,.394,.196],
  feral:      [0,.188,.307,2,.291,.231],
  elder:      [3,.227,.394,1,.456,.074],
  mythic:     [2,.226,.484,4,.39,.155],
  primordial: [3,.249,.393,3,.433,.229],
  eternal:    [2,.148,.529,2,.488,.089],
  celestial:  [3,.212,.419,5,.391,.121],
  divine:     [2,.264,.464,6,.439,.209],
};

function scarf(m,p,d,c,y,z,span){
  const tab=Array.from({length:8},(_,i)=>{
    const f=i/7,x=d*(.168+span*f),u=y-f*.183+.064*Math.sin(f*6.45-p.t*4.1)*f;
    const v=z-.236*f-.149*f*p.hit,w=.027+Math.sin(f*2.93)*.043;
    return [[x,u-w,v],[x+.019*d,u+w,v-.028]];
  });
  vane(m,tab,c,shade(c,.533),{camber:.017,vein:shade(c,1.23)});
}

function brim(m,style,c,foreign){
  const [fold,rise,span]=style;
  surface(m,fold?finish.leather:finish.cloth,()=>{
    const cap=fold?c:red;
    m.lathe([[.094,.249,.226,red],[.132,.261,.24,red],[.153,.264,.247,fold?coal:bronze],
      [.186,.268,.242,cap],[.227,.246,.217,cap],[.239+rise*.452,.17,.178,cap],
      [.243+rise*.607,.083,.082,cap],[.25+rise*.607,0,0,cap]],18,true,true);
    if(!fold)return;
    const edge=[],trim=[],under=[];
    const n=m.coarse?18:36;
    let prev;
    for(let j=0;j<=n;j++){
      const a=j*2*Math.PI/n,x=Math.sin(a),z=Math.cos(a);
      const pleat=.5+.5*Math.cos(fold*a);
      const crest=.071+pleat*rise-(fold===3?.072:.007)*Math.sin(3*a)**2+(foreign?.089*x:0);
      const strip=[[.233*x,.141,.215*z],[span*.807*x,.118+.359*crest,.275*z],
        [span*x*(1+.061*pleat),.162+crest,(.267+.039*(1-pleat))*z]];
      if(prev)for(let k=1;k<3;k++)m.quad(prev[k-1],strip[k-1],strip[k],prev[k],k===1?coal:c);
      const [u,h,v]=strip[2];
      edge.push([u,h,v,.016,gold]);
      trim.push([u*.967,h-.031,v*1.009,.008,bronze]);
      under.push([...strip[1],.012,shade(c,.693)]);
      prev=strip;
    }
    m.sweep(edge,7);
    if(!m.coarse){m.sweep(trim,5);m.sweep(under,5);}
    // The skull is set into the raised centre of the brim.
    const u=.183+rise*.453;
    m.ellipsoid(0,u,.279,.054,.05,.022,bone,10,6);
    m.block(0,u-.044,.279,.06,.044,.026,bone,.009);
    for(const d of sides){
      bead(m,.021*d,u,.298,.015,dark);
      if(foreign)bead(m,.092*d,u-.008,.276,.021,gold);
    }
  });
}

function crewHead(m,p,style,hue,flag){
  const {stage,habitat,rank}=p.form;
  const side=habitat?1:-1;
  const [fold,rise,,count]=style;
  deathMask(m,p,bone,stage==='feral'?red:gold,.031+p.hit*.743,rank===1?.862:1);
  rigid(m,'crew brim/'+stage+'/'+side,q=>brim(q,style,hue,habitat),m.coarse);
  for(const d of sides){
    if(d===side||rank>=7)loop(m,.216*d,-.071,.039,.042,.059,.011,gold,12);
    if(d!==side&&rank<4)continue;
    for(let j=0;j<(rank>=7?4:2);j++){
      const h=-.193-j*.042;
      m.curve([[.184*d,.117,-.037*j,.052,coal],[.247*d,.021,-.062*j,.043,shoe],
        [.271*d,h*.645,.031-.041*j,.038,oak],[.293*d,h,.083-.041*j,.027,coal],
        [.259*d,h-.054,.114-.041*j,.01,gold]],7);
      bead(m,.291*d,h,.083-.041*j,.029,gold);
    }
  }
  scarf(m,p,side,red,.157,-.136,fold?.413:.314);
  if(habitat||!fold)scarf(m,p,side,red,.134,-.175,.22);
  const plume=stage==='elder'||stage==='celestial'?pearl:stage==='divine'?gold:flag;
  for(let i=0;i<count+(habitat?1:0);i++){
    const d=side*((rank===8||rank===10||rank===11)&&i%2===1?-1:1),u=i/Math.max(count,1);
    const wide=rank===3||rank===7||rank===9||rank===8&&habitat;
    const x=d*((wide?.607:.486)+(wide?.158:.123)*Math.sin(u*2.42));
    const h=.281+rise+(rank===11&&habitat?.187+.158*Math.cos(i*2.069):wide?.013:.103)-.137*u+.042*Math.cos(u*2.821);
    const z=-.144-.161*u;
    const root=fold?.206:.156;
    const beat=.064*Math.sin(3.154*p.t-u*2.1);
    const rows=[.0,.21,.396,.579,.72,.756,.817,.947,1].map((f,j)=>{
      const a=root+(Math.abs(x)-root)*f;
      const y=.178+(h-.178)*(1-(1-f)**2)+Math.sin(f*Math.PI)*.102+beat*f*f;
      const b=2*(1-f)*(h-.178)+Math.cos(f*Math.PI)*.322+2*f*beat;
      const w=(.067-.019*u)*Math.sin(f**1.173*Math.PI)**.714/Math.hypot(b,Math.abs(x)-root);
      return sides.map(k=>{
        const r=w*k*(j===5&&k===1?.293:1);
        return [d*(a-b*r),y+r*(Math.abs(x)-root),z*f-.063*f*f];
      });
    });
    const at=vane(m,rows,plume,shade(plume,.741),{camber:.016,vein:shade(plume,1.184)});
    if(!m.coarse)m.sweep([0,.226,.516,.76,.941].map(t=>[...at(t,.447,.007),.009*(1-t),gold]),4);
  }
  if(stage==='primordial'||stage==='divine'){
    for(let i=-2;i<=2;i++){
      const x=.079*i,h=.434+.115*Math.cos(i*.793);
      m.curve([[x*.71,.239,-.103,.036,oak],[x,.378,-.121,.038,gold],
        [x*1.227,h,-.159,.024,bronze],[x*1.471,h+.071,-.134,.003,pearl]],7);
      bead(m,x*1.217,h,-.155,.023,red);
    }
  }
  if(habitat||stage==='feral'){
    const d=side;
    m.curve([[.239*d,-.089,-.037,.01,coal],[d*.107,0,.226,.016,coal],
      [0,.089,.229,.013,oak],[-.116*d,.136,.211,.014,coal]],6);
    m.group(.114*d,.011,.219,.437*d,()=>{
      m.ellipsoid(0,0,0,.085,.067,.021,coal,10,6);
      m.rod(-.038,-.026,.021,.029,.027,.021,.008,bronze,5);
    });
  }
}

function boots(m,p,y,d,knee,peg){
  const boot=[d*.177,.063+.122*Math.max(0,d*p.step),d*(.189*p.step-.125*p.hit)];
  if(peg){
    m.rod(...boot,...knee,.039,oak,8);
    m.frustum(boot[0],boot[1]-.019,boot[2],.044,.052,.081,bronze,9);
  }else{
    m.rod(...boot,...knee,.066,shoe,9);
    m.group(...boot,.237*d,()=>{
      m.lathe([[-.063,0,0,coal],[-.061,.094,.151,coal,.073],[-.032,.096,.152,shoe,.073],
        [.001,.099,.149,oak,.074],[.041,.086,.106,shoe,.041],[.071,.065,.078,shoe],
        [.076,0,0,shoe]],13,true,true);
      m.block(0,.041,.139,.078,.042,.021,gold,.008);
      m.block(0,.044,.151,.052,.018,.008,shoe,.003);
    },1,Math.max(0,d*p.step)*.394);
  }
  m.curve([[d*.103,y-.046,0,.083,oak],[d*.141,y-.163,knee[2]*.571,.106,shoe],
    [...knee,.078,shoe]],8);
  m.frustum(knee[0],knee[1]-.026,knee[2],.078,.096,.079,oak,10);
  m.frustum(...knee,.093,.096,.02,bronze,10);
}

function cutlass(m,style,p){
  const r=style[5],length=.612*p.form.reach**.574;
  m.rod(0,-.123,0,0,.099,0,.031,oak,7);
  m.frustum(0,.096,0,.063,.098,.051,gold,12);
  m.curve([[-.071,.094,0,.017,gold],[-.104,.024,0,.022,bronze],
    [-.084,-.073,0,.019,gold],[0,-.121,0,.021,bronze]],7);
  bead(m,0,-.113,0,.039,gold);
  const rows=[];
  for(let j=0;j<=8;j++){
    const f=j*.125;
    const x=.234*r*f-r*f**3;
    const w=(.027+.037*Math.sin(f*2.671))*Math.min(1,(1-f)*5);
    rows.push([[x-w,.117+length*f,0],[x+w,.117+length*f,0]]);
  }
  for(const d of sides)vane(m,rows,silver,0x6b7696,{axis:[0,0,d],camber:.019,vein:pearl});
  if(p.form.habitat)for(const d of sides){
    m.curve([[0,.091,0,.027,bronze],[.131*d,.123,0,.019,gold],
      [.124*d,.183,0,.011,bronze],[.089*d,.144,0,.002,gold]],6);
  }
}

function longcoat(m,p,style,c,sash){
  const {rank,habitat}=p.form;
  const len=style[4],padding=rank>=4?.041:0;
  surface(m,finish.leather,()=>{
    m.lathe([[-.153,0,0,c],[-.122,.177,.131,c],[-.066,.19,.142,sash],
      [-.031,.191,.16,sash],[.027,.176,.143,oak],[.107,.208,.162,c],
      [.181,.173,.13,c],[.193,.11,.091,coal],[.202,0,0,red]],16,true,true);
    const n=habitat?3:2;
    for(const d of sides){
      for(let j=0;j<n;j++){
        const rows=Array.from({length:6},(_,i)=>{
          const f=i/5,h=.033-len*f+.046*f*(j%2);
          const r=.174+.139*f**1.46;
          const seam=f*.06+.744+j*(2.39/n);
          const at=a=>[Math.sin(a)*d*r,h-.043*f*Math.sin(a*5),Math.cos(a)*r-.282*f*f-.091*f*p.hit+.046*f*p.step*d];
          return [at(seam),at(seam+2.419/n)];
        });
        vane(m,rows,c,bronze,{axis:[.607*d,0,-.792],camber:.018,band:.12});
      }
      m.curve([[.143*d,.184,.014,.033,oak],[.089*d,.122,.13,.028,gold],
        [.011*d,-.021,.151,.01,bronze]],6);
      for(let j=0;j<3;j++)bead(m,.12*d,.107-j*.043,.127,.017,gold);
      if(rank>=4||habitat)m.group(d*.205,.151,-.013,0,()=>{
        m.frustum(0,0,0,.101+padding,.058,.079,bronze,10);
        for(let j=0;j<5;j++){
          const a=j*.649+.153,x=d*Math.sin(a),z=Math.cos(a);
          m.rod(x*.12,-.017,z*.121,x*.151,-.096,z*.137,.013,gold,5);
        }
      },1,0,-d*.416);
    }
    m.block(0,-.056,.164,.091,.073,.029,gold,.012);
    m.block(0,-.056,.181,.055,.039,.013,oak,.006);
    m.frustum(0,.264,.006,.095,.078,.212,bone,9);
    m.frustum(0,.195,.011,.131,.142,.071,sash,13);
    if(rank>=4||habitat)for(const d of sides){
      vaneTip(m,[d*.117,.108,-.043],[d*.19,.192,-.084],[d*.247,.293,-.132],
        [.065,-.014,.028],c,gold);
    }
  });
}

const guards={
  '':[.213,.27,.52,.041],
  young:[-.233,.091,.26,.108],
  wild:[.389,.632,.982,.134],
  feral:[-.157,.048,1.173,.064],
  elder:[.296,.361,.229,.174],
  mythic:[-.211,.069,.428,.061],
  primordial:[.219,.682,.799,.082],
  eternal:[.339,.321,1.096,.031],
  celestial:[-.179,.433,.367,.069],
  divine:[.416,.133,.99,.181],
};
export function crew(m,p){
  const {hit,step}=p,{stage,habitat,rank}=p.form;
  const style=patterns[stage||''];
  const navy=rank>=7,c=navy?0x363958:rank===3?red:oak,sash=navy?tea:red;
  const y=.479+.036*Math.abs(step)-hit*.049;
  const hand=habitat?1:-1;
  for(const d of sides){
    const knee=[d*.164,.223+Math.max(0,d*step)*.061,.047+.131*d*step+.109*hit];
    boots(m,p,y,d,knee,d===hand&&(habitat||rank===4));
  }
  const [guard,tilt,roll,raise]=guards[stage||''];
  const rest=(1-hit)*(1-.45*(p.walk||0));
  const twist=hand*((habitat?guard:-guard)*rest-.22*hit)-.081*step;
  m.group(0,y,.112*hit,twist,()=>{
    longcoat(m,p,style,c,sash);
    m.group(0,.402,.032,-twist*.692,()=>crewHead(m,p,style,c,sash),
      1,-.173*hit,.092*hand-.024*step);
    for(const d of sides){
      const sword=d===hand;
      const salute=rank===11&&habitat&&sword?1-hit:0;
      const wrist=sword?[d*(.342-.139*hit+.061*salute),.032-.074*step-.06*hit+.146*salute,.233+.323*hit]:
        [d*(.344+.076*hit),-.081+.064*step,.154-.146*hit];
      const lift=(sword?raise:habitat?.163-raise:.03)*rest;
      wrist[1]+=lift;
      const elbow=[.293*d,-.013+.461*lift,.029+(sword?.207:0)*hit];
      m.curve([[.161*d,.119,.001,.091,c],[.236*d,.082,0,.099,c],[...elbow,.074,c],
        [...wrist,.055,bone]],8);
      const cuff=elbow.map((e,k)=>e*.379+wrist[k]*.621);
      m.rod(...elbow,...cuff,.083,c,8);
      m.rod(...cuff,...cuff.map((e,k)=>e*.702+wrist[k]*.298),.092,bronze,10);
      m.group(...wrist,sword?-d*.231:.197*d,()=>{
        closedHand(m,d,bone,pearl);
        if(sword)undyed(m,()=>surface(m,finish.metal,()=>cutlass(m,style,p)));
        else spoils(m,p);
      },sword?.898:.783,sword?.326+hit*1.096+(tilt-.326)*rest:.095,sword?-d*(.269*hit+(habitat?roll:.204+.659*roll)*(1-hit)-.297*salute):.224*d);
    }
  },1,.184*hit-.051);
}
