import { rig,joint,bead,sides,shade,dark,gleam,cream,gold,wood } from './forms.js';

const leaf=0xd5eb4d,green=0x91bf26,light=0xf3fb83,rind=0x58812a;
const flax=0xfde887,blush=0xf67871,root=0xcc793e;
const tau=2*Math.PI;
function knot(m,a,z,d){
  const bend=.051*d;
  m.curve([[a,.341,z-.22,.027,wood],[a,.387,z-.162,.038,root],[a,.336,z-.042,.046,root],
    [a+bend,.22,z,.032,root],[a-.005,.107,z+.021,.021,wood],
    [a+.015,.039,z+.048,.004,wood]],9);
  m.curve([[a+bend,.221,z,.032,root],[a+d*.111,.158,z-.037,.025,root],
    [a+d*.143,.064,z-.051,.021,wood],[a+d*.181,.033,z-.047,.006,wood]],7);
  m.curve([[a,.386,z-.137,.011,gold],[a,.318,z+.001,.01,0xf7b346],
    [a+bend,.216,z+.026,.007,root],[a,.142,z+.043,.001,wood]],5);
}
function base(m,p,chipped){
  const {step}=p;
  const rows=[];
  for(let i=0;i<=56;i++){
    const t=i/56,a=(t*2.24+.425)*tau;
    const u=.435-.165*t*t,r=.121+.011*Math.sin(a);
    const x=u*Math.sin(a),z=.813*u*Math.cos(a);
    const y=.118+.212*t+.021*Math.sin(.829*a)*t+.015*Math.cos(a)*step;
    const tone=t<.46?0x63912d:green;
    rows.push([x,y,z,r,tone]);
    if(i%2||i>49)continue;
    const damage=chipped&&(i%3===1);
    const outer=u+.066;
    m.group(Math.sin(a)*outer,y+.061,z+.071*Math.cos(a),a,()=>{
      m.ellipsoid(0,0,0,.097,.059,.054,damage?rind:i%4?0x9ec926:0xb4d432,8,5);
      if(!damage&&!m.coarse)m.ellipsoid(.018,.03,.034,.044,.015,.014,leaf,6,4);
    },1,.247);
  }
  m.sweep(rows,14);
  m.ellipsoid(0,.091,0,.489,.091,.409,flax,16,7);
  m.ellipsoid(0,.213,-.038,.374,.156,.329,green,13,7);
  for(const d of sides){
    knot(m,d*.276,.347,d);
    if(p.art==='lair_mangrove_hydra'){
      knot(m,d*.117,.364,-d);
      m.curve([[.094*d,.286,.11,.051,wood],[.176*d,.396,.307,.065,root],
        [.361*d,.246,.365,.052,wood],[.537*d,.033,.308,.012,root]],8);
    }
    m.group(0,.017,0,d*2.147,()=>knot(m,d*.22,.365,d),.856);
  }
}
function vine(m,p,broken){
  if(p.art==='lair_mangrove_hydra'){
    if(!broken)for(let i=-1;i<=1;i++){
      const h=i?.228:.261;
      m.curve([[i*.093,.072,0,.036,0xad311b],[i*.107,.144,-.049,.059,0xea561b],
        [i*.119,h,-.154,.029,0xf18b1f],[i*.143,h-.027,-.211,.002,0xffd946]],8);
    }
    return;
  }
  m.ellipsoid(-.058,.119,-.021,.091,.046,.068,green,8,5);
  if(broken)return;
  m.curve([[-.119,.138,-.006,.029,rind],[-.086,.181,.047,.035,leaf],
    [-.029,.177,.088,.042,leaf],[.039,.151,.109,.034,green],[.079,.109,.12,.004,rind]],9);
  m.curve([[-.072,.123,-.056,.026,rind],[-.012,.181,-.047,.041,leaf],
    [.051,.171,.009,.04,green],[.094,.144,.047,.007,rind]],8);
  m.curve([[-.112,.186,.032,.004,cream],[-.078,.206,.057,.009,light],
    [-.029,.201,.109,.006,light],[.042,.166,.133,.001,cream]],5);
}
function mouth(m,p,open,chipped){
  if(open>.069){
    const low=-.049-.041*open;
    m.ellipsoid(0,low,.157,.07,.018+.054*open,.046,dark,10,6);
    m.ellipsoid(0,low-.043*open,.181,.054,.019,.034,0xde6773,9,5);
    for(const d of sides){
      if(!chipped)m.frustum(d*.049,low+.007,.191,.003,.017,.069,cream,7);
      if(open>.3)m.curve([[0,low-.044,.201,.011,blush],
        [0,low-.049,.202,.011,blush],[d*.023,low-.073,.224+open*.043,.002,0xeb4263]],5);
    }
  }else{
    m.curve([[-.044,-.05,.17,.006,dark],[-.026,-.03,.184,.01,dark],
      [.006,-.023,.186,.009,dark],[.031,-.035,.181,.009,dark],[.038,-.051,.17,.005,dark]],6);
    if(!chipped)for(const d of sides)m.frustum(d*.039,-.059,.172,.001,.009,.021,cream,5);
  }
}
function head(m,p,index){
  const centre=index===0;
  const noise=Math.sin(p.t*(p.rage?4.84:3.94)+index*2.2);
  const bite=Math.max(0,1-Math.abs(p.swing-.54-index*.088)*4.969)*(p.maim?.487:1);
  const hiss=p.art==='lair_mangrove_hydra'?.297:0;
  const lean=bite*.181+.033*noise-.041*p.prep;
  const x=index*(.358+.039*p.prep)+noise*.029;
  const y=(centre?.927:.701)+.033*noise-.098*bite+.021*p.prep;
  const z=(centre?-.062:.091)-.042*index+lean;
  const skin=shade(p.c,centre?1.044:1.016);
  const neck=[
    [index*.115,.249,-.02,.113,rind],[index*.154,.358,.022,.095,green],
    [index*.231,.494+.041*centre,.001,.093,green],
    [x*.927,y*.819,z*.421,.099,skin],[x,y,z,.103,skin],
  ];
  if(p.art==='lair_mangrove_hydra'){
    for(let i=0;i<4;i++){
      const [x,y,z]=neck[i], [X,Y,Z]=neck[i+1];
      m.curve([[x,y,z-.061,.064,root],[(x+X)/2,(y+Y)/2,(z+Z)/2-.122,.069,0xdd421a],
        [X,Y,Z-.132,.019,0xe97921]],7);
    }
  }
  m.curve(neck,13);
  m.curve(neck.map(([a,b,c,r])=>[a,b,c+.044,r*.691,flax]),10);
  for(let i=1;i<=3;i++){
    const [a,b,c]=neck[i];
    m.ellipsoid(a,b,c+.088,.052,.021,.022,0xfff2ad,10,5);
  }
  m.group(x,y,z,.16*index+.057*noise,()=>{
    m.ellipsoid(0,0,0,.192,.156,.16,skin,15,10);
    m.ellipsoid(0,-.051,.052,.191,.112,.128,skin,14,9);
    m.ellipsoid(0,-.098,.046,.15,.078,.106,flax,12,7);
    for(const d of sides){
      bead(m,.097*d,.014,.141,.024,dark);
      bead(m,.097*d-.007,.022,.16,.006,cream);
      m.curve([[d*.049,.031,.159,.006,dark],[d*.078,.041,.152,.011,dark],
        [d*.132,.079,.087,.012,dark],[d*.149,.089,.061,.004,dark]],6);
      m.group(d*.14,-.043,.135,.682*d,()=>{
        m.ellipsoid(0,0,0,.035,.034,.013,blush,10,6);
        for(let i=-1;i<=1;i++)m.rod(-.006+i*.014,-.013,.011,.006+i*.014,.013,.013,.004,0xffc9ab,5);
      });
      if(!m.coarse)m.ellipsoid(d*.145,.048,-.011,.031,.021,.053,light,7,4);
    }
    if(centre){
      joint(m,p,1,0,-.056,.17,.079,chip=>mouth(m,p,Math.max(hiss,bite),chip));
      joint(m,p,2,-.021,.168,.033,.096,chip=>vine(m,p,chip));
    }else{
      mouth(m,p,Math.max(hiss,bite),p.maim);
      vine(m,p,p.spent);
    }
  },centre?1.155:.969,-.009+.294*bite-.197*p.prep,index*.175+.034*noise);
}
function hydra(m,p){
  joint(m,p,0,.179,.253,.281,.149,chip=>base(m,p,chip));
  for(const i of [0,-1,1])head(m,p,i);
}
export const mangroveHydra=rig(hydra,1.222,1.188,green,leaf,light);
