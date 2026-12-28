import {Mesh} from '../../preview-3d/mesh.js';
import {collection,studioPot,glazeFor} from './collections.js';
import {chinaForm,extraLids,holidayPot,holidayLid} from '../winter/china.js';
import {imprint} from './imprints.js';
import {shade,seedOf,bead,hoop,loop,sides,tau,gold,brass,wood,pearl,jute,ink,teak} from './materials.js';

const linen=0xfff3d4;
const forms={
  // foot, belly, height, rim, position of belly as a fraction of height
  bowl:[.204,.375,.327,.406,.741],cup:[.157,.251,.427,.276,.751],
  gaiwan:[.131,.251,.292,.312,.636],saucer:[.21,.383,.143,.415,.541],
  mug:[.192,.24,.483,.249,.619],teapot:[.163,.312,.411,.174,.464],
  caddy:[.193,.262,.584,.219,.561],pot:[.177,.288,.472,.217,.515],
  jug:[.156,.264,.589,.168,.411],flask:[.144,.238,.669,.088,.343],
  jar:[.153,.264,.557,.17,.525],ewer:[.131,.249,.616,.134,.372],
  kettle:[.197,.328,.408,.176,.379],censer:[.13,.251,.304,.177,.49],
  tripod:[.138,.269,.273,.267,.601],tureen:[.224,.351,.302,.306,.614],
  tumbler:[.149,.194,.556,.209,.512],pitcher:[.171,.241,.603,.203,.473],
};
const alias={otter:'mug',qilin:'tripod',ferry:'saucer',kite:'cup',sunbird:'flask',
  firefly:'censer',phoenix:'ewer',windmill:'teapot',thunder:'flask',seashell:'jug',
  shophouse:'chest',fox:'teapot',hornbill:'kettle',kingfisher:'ewer',eclipse:'pot',
  compass:'saucer',lotus:'cup',pineapple:'caddy',orchid:'bowl',bamboo:'tumbler',
  koi:'pitcher',rabbit:'bowl',butterfly:'gaiwan',lantern:'caddy'};
const lidded=new Set(['pot','teapot','gaiwan','kettle','censer','tureen','caddy','jar','chest']);
export const ceramic=id=>studioPot(id)||['pottery','ceramic'].includes(collection(id)?.role);
function shape(id){
  const line=collection(id);
  if(line?.series==='christmas')return chinaForm(line);
  if(line?.series==='lantern')return alias[line.def.key];
  if(id==='rhodonite_pot'||id.includes('pouring_pot'))return 'teapot';
  const word=id.split('_').at(-1);
  return ({beaker:'tumbler',teacup:'cup',dish:'saucer'})[word]||word;
}

function foot(m,form,w,c) {
  if(form==='tripod'||form==='censer'){
    for(let i=0;i<3;i++)m.group(0,0,0,tau*i/3+.614,()=>{
      m.sweep([[0,-.115,w+.079,.021,brass],[0,-.089,w+.066,.035,c],
        [0,.017,w*.881,.047],[0,.087,w,.061,brass]]);
    });
  }else{
    m.frustum(0,.037,0,w*.94,w,.073,c,18);
    m.frustum(0,.029,0,w*.951,w*.981,.014,gold,18);
  }
}
// Project a flat clay stamp over the actual potter's-wheel profile. Inset
// the inner wall independently so that the glaze never shows inside the cup.
function belly(m,form,h,profile,rows) {
  const {motif,c,accent:a}=profile;
  if(form==='saucer'){
    m.group(0,.09,0,0,()=>imprint(m,profile,0,0,0,.183),1,-1.572);
    return;
  }
  const y0=rows[0][0],y1=rows.at(-1)[0];
  const p=form==='flask'||form==='ewer'?.389:form==='bowl'?.585:.502;
  const y=h*p,r=Math.min(.117,(y-y0)*.831,(y1-y)*.806);
  // A triangle fan spanning half of the cup would cut inside it.
  // Separate the edges of a broad medallion into short concentric strips.
  const stamp=new Mesh();
  stamp.ellipsoid(0,0,0,1.105,1.112,.011,c,19,14);
  stamp.ellipsoid(0,0,.056,1.023,1.034,.011,linen,19,14);
  imprint(stamp,profile,0,0,.167,.947);
  const section=v=>{
    let i=1;
    while(i<rows.length-1&&v>rows[i][0])i++;
    const [low,w]=rows[i-1],[high,u]=rows[i];
    const slope=(u-w)/(high-low);
    return [w+slope*(v-low),slope];
  };
  const a0=stamp.modelView;
  const rMid=section(y)[0];
  for(let i=0;i<a0.length;i+=9){
    const x=a0[i]*r,z=a0[i+2]*r,v=y+a0[i+1]*r;
    const [w,slope]=section(v),theta=x/rMid;
    const cs=Math.cos(theta),sn=Math.sin(theta);
    const width=w+z+.004;
    const nx=a0[i+3],ny=a0[i+4],nz=a0[i+5];
    a0[i]=sn*width;a0[i+1]=v;a0[i+2]=cs*width;
    a0[i+3]=cs*nx+sn*nz;a0[i+4]=ny-slope*nz;a0[i+5]=cs*nz-sn*nx;
  }
  m.append(a0);
  m.group(0,0,0,Math.PI,()=>m.append(a0));
  const style=/vein|reed|leaf|bud|lotus|flower/.test(motif);
  const n=style?18:14;
  for(let i=0;i<n;i++)m.group(0,y,0,tau*(i+.5)/n,()=>{
    if(Math.abs(Math.sin((i+.5)/n*tau))<.659)return;
    if(style){
      const [radius,slope]=section(y);
      m.group(0,0,radius,0,()=>m.ellipsoid(0,0,0,.012,h*.119,.009,c,7,4),
        1,Math.atan(slope),i%2?.245:-.245);
      bead(m,0,.043,section(y+.043)[0],.014,a);
    }else{
      const ran=seedOf(motif+i);
      for(let j=-1;j<=1;j++){
        if(motif==='spots'||motif==='scales'||j===0)
          bead(m,0,.053*j,section(y+.053*j)[0]+.005,.011+.003*((ran+j)%4),j===0?a:c);
      }
    }
  });
}
function spout(m,form,w,h,c,a) {
  const tall=form==='ewer',t=tall?1.147:.984;
  const reach=w+(tall?.173:.216);
  m.curve([[w*.621,h*.451,0,.107,c],[w*.926,h*.445,0,.091],
    [w+.069,h*.58,0,.062],[reach-.079,h*.837,0,.043],
    [reach,h*t,0,.041,a],[reach+.023,h*t+.017,0,.058]],11);
  m.rod(reach+.018,h*t+.014,0,reach+.026,h*t+.022,0,.032,ink,10);
  bead(m,w*.853,h*.475,.065,.033,gold);
}
function handle(m,form,w,h,c,a) {
  if(form==='kettle'||form==='censer'){
    for(const d of sides)m.rod(.232*d,h*.791,0,.263*d,h+.117,0,.021,brass,7);
    m.curve([[-.263,h+.117,0,.024,c],[-.229,h+.298,0,.026],
      [0,h+.377,0,.039,teak],[.229,h+.298,0,.026,c],[.263,h+.117,0,.024]],8);
    return;
  }
  if(form==='tureen'||form==='tripod'){
    for(const d of sides)loop(m,d*w,.753*h,0,.108,.083,.023,a,13);
    return;
  }
  if(form==='mug'||form==='pitcher'||form==='jug'||form==='ewer'||form==='teapot'){
    const long=form==='ewer'||form==='teapot';
    m.curve([[-w*.814,.331*h,0,.041,c],[-w-.108,.412*h,0,.031],
      [-w-.159,.779*h,0,.036],[-w-.092,h*(long?1.013:.909),0,.034,a],
      [-w*.592,.842*h,0,.042,c]],10);
    bead(m,-w-.154,h*.721,.002,.045,brass);
  }
}
function lid(m,profile,r,form) {
  if(profile.series==='christmas')return holidayLid(m,profile,r);
  const {c,accent,motif}=profile;
  const knob=form==='gaiwan'?.066:.052;
  m.lathe([[-.017,0,0,c],[-.017,r*.858,r*.858,c],[.008,r,r,accent],
    [.031,r,r,c],[.081,r*.69,r*.69,c],[.094,0,0,c]],18,true);
  if(form==='gaiwan'){
    m.frustum(0,.113,0,.068,.094,.073,c,14);
    m.frustum(0,.152,0,.077,.077,.007,linen,14);
  }else if(motif==='rabbit'||motif==='fox'||motif==='otter'||motif==='qilin'){
    bead(m,0,.143,0,.068,linen);
    for(const d of sides){
      m.group(d*.038,.19,0,0,()=>m.ellipsoid(0,0,0,.021,motif==='rabbit'?.081:.035,.021,c,7,4),1,0,-d*.31);
      bead(m,.025*d,.152,.058,.009,ink);
    }
  }else if(motif==='fruit'){
    for(let j=0;j<6;j++)m.group(0,.076,0,tau*j/6,()=>{
      m.sweep([[0,0,0,.036,accent],[0,.057,.054,.026],[0,.139,.063,.004]],6);
    });
  }else if(form==='censer'||motif==='firefly'){
    for(let j=0;j<8;j++)m.group(0,.062,0,tau*j/8,()=>bead(m,0,0,r*.767,.018,ink));
    bead(m,0,.119,0,knob,gold);
  }else{
    m.frustum(0,.091,0,.071,.033,.061,brass,10);
    m.ellipsoid(0,.136,0,knob,.041,knob,accent,10,6);
  }
}

export function pottery(m,id,open=false){
  const profile=glazeFor(id),form=shape(id);
  const {c,accent:a}=profile;
  const noise=seedOf(id);
  if(form==='chest'){
    m.block(0,.277,0,.634,.433,.469,c,.059);
    m.block(0,.458,0,.571,.121,.413,linen,.031);
    m.box(0,.52,0,.529,.018,.37,teak);
    m.group(0,.512,-.213,0,()=>{
      m.block(0,.021,.211,.684,.137,.519,a,.036);
      m.block(0,.103,.213,.232,.076,.097,brass,.023);
    },1,open?-1.851:0);
    m.ellipsoid(0,.269,.212,.178,.176,.047,linen,13,5);
    imprint(m,profile,0,.269,.263,.164);
    return;
  }
  const [base,r,h,w,mid]=forms[form];
  const height=h*(.948+(noise%9)*.019);
  const wt=base*1.087,radial=form==='saucer';
  const unglazed=['bowl','pot','jug','pie_dish','red_clay_teapot','terracotta_teacup'].includes(id);
  const fill=unglazed?shade(c,1.119):noise%4===3?shade(c,1.274):noise%4===2?0xebe3cd:linen;
  const edge=unglazed?shade(c,.793):a;
  const broad=/bowl|gaiwan|saucer/.test(form);
  const funnel=form==='flask';
  const faceted=id.includes('prism')||id.includes('fluorite')||id.includes('bamboo');
  const segments=faceted?10:23;
  const draw=()=>m.group(0,/tripod|censer/.test(form)?.115:0,0,0,()=>{
    if(form==='gaiwan'||id==='porcelain_tea_cup'){
      m.lathe([[0,0,0,c],[.019,.173,.173,linen],[.064,.36,.36,c],[.081,.364,.364,linen],
        [.034,.127,.127,linen],[.024,0,0,linen]],20);
    }
    foot(m,form,base,c);
    const y=height*mid;
    const shoulder=funnel?.712:form==='ewer'?.75:.827;
    const upperRadius=funnel?w*1.362:(r*.49+w*.51);
    const rows=[[.029,0,0,c],[.032,wt*.872,wt*.872,c],[.056,wt,wt,edge],
      [.061,wt,wt,fill],[.056+(y-.056)*.486,wt*.318+r*.682,wt*.318+r*.682,fill],
      [y,r,r,fill],[height*shoulder,upperRadius,upperRadius,c],
      [height*.919,w*.964,w*.964,c],[height*.974,w,w,edge],[height,w,w,edge],
      [height+.007,w-.019,w-.019,linen],[height*.961,w-.023,w-.023,linen],
      [height*shoulder,upperRadius-.023,upperRadius-.023,linen],[y-.014,r-.026,r-.026,linen],
      [.082,base*.912,base*.912,linen],[.077,0,0,linen]];
    m.lathe(rows,segments,!faceted);
    if(unglazed){
      // Wheel-thrown foot and a narrow slip band on each clay shoulder.
      for(const d of [-1,1]){
        const s=d<0?.84:.92;
        const yy=.056+(y-.056)*s,rr=wt+(r-wt)*(.682+.318*(s-.486)/.514);
        hoop(m,0,yy,0,rr+.002,.0056,shade(c,d<0?.787:1.169),32);
      }
      hoop(m,0,height*.967,0,w,.0049,shade(c,1.198),26);
    }
    if((form==='ewer'&&profile.def?.key!=='bauble')||form==='teapot'||form==='kettle')spout(m,form,r,height,c,a);
    if(profile.def?.key!=='pudding'&&profile.def?.key!=='bauble')handle(m,form,r,height,c,a);
    if(form==='jug'||form==='pitcher'){
      m.sweep([[w-.042,height-.088,0,.061,c],[w+.031,height-.041,0,.046],
        [w+.103,height+.007,0,.017,edge]],7);
    }
    if(form==='flask'||form==='tumbler'){
      hoop(m,0,height*.923,0,w*.977,.009,brass,segments);
      if(funnel){
        m.frustum(0,height+.018,0,w*.681,w*.781,.073,wood,9);
        m.frustum(0,height+.063,0,w*.827,w*.731,.03,brass,9);
      }
    }
    if(broad&&!radial)hoop(m,0,height*.936,0,w*.979,.008,c,segments);
    const carved=profile.series==='christmas'&&['snowman','penguin','polar','snowflake','post','santa','pudding','bauble','cracker','globe'].includes(profile.def.key);
    if(!unglazed&&!carved)belly(m,form,height,profile,rows.slice(3,8));
    if(lidded.has(form))m.group(0,height+.006,0,0,()=>{
      m.group(open?w+.214:0,open?.161:0,0,0,()=>lid(m,profile,w*1.054,form),1,open?.297:0,open?-.491:0);
    });
  });
  if(profile.series==='christmas')holidayPot(m,profile,height,open,draw);
  else draw();
}
export const removableLid=id=>ceramic(id)&&(lidded.has(shape(id))||extraLids.has(collection(id)?.def.key));
