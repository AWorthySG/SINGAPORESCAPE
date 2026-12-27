import {cresting} from './brush.js';
import {sides,shade,joint,loop,gem,gold,gleam,brass,blossom,rosette,leaf,cream,dark,bead,red,ice,teal} from './forms.js';
import {sculpture,tau,coronet,pad,gaze,frown,blush,ink} from './finish.js';
import {branch,pearlDrop} from './reef.js';

const cherry=0xe2617c,grass=0x549735,ivory=0xffe4a4,indigo=0x2a3866;
const pools={
  kusu_tortoise:{isle:1,edge:gold,spot:0x7ab643},
  glass_tide:{wave:1,edge:cream,spot:ice},
  lotus_ferryman:{lily:1,edge:0xffddbf,spot:0x54bd97},
  saffron_reliquary:{tower:1,edge:gold,spot:0xf1c140},
  breakwater_terrapin:{coral:1,edge:0xe9c289,spot:0x52ada5},
};
function palm(m,x,z,yaw,r) {
  m.group(x,.287,z,yaw,()=>{
    m.curve([[0,0,0,.043,brass],[.044,.112,.006,.036,0xdc8643],
      [.031,.228,0,.027,brass],[0,.247,0,.019,gleam]],8);
    for(let j=0;j<8;j++)m.group(0,.237,0,j*tau/8,()=>{
      m.curve([[0,0,0,.012,grass],[.015,.033,.051,.033,j%2?0x6bb62c:0x9ec62d],
        [.014,.02,.109,.027,grass],[0,-.065,.161,.003,0x86ae28]],7);
    });
    for(const d of sides)bead(m,d*.027,.214,.023,.029,brass);
  },r);
}
function place(m,s,chip){
  if(s.isle){
    if(!chip) {
      for(let i=0;i<8;i++){
        const a=i*.785;
        m.group(0,.201,0,a,()=>{
          m.ellipsoid(0,0,.182,.161,.09,.128,i%2?0x7daf23:0x57852c,9,5);
          blossom(m,0,.058,.314,.063,i%2?cream:0xe34252);
        },1,-.039);
      }
      palm(m,-.155,-.07,2.34,1.059);palm(m,.165,-.014,.716,.866);
      m.block(0,.329,.029,.173,.134,.149,0xfff1bb,.014);
      m.frustum(0,.431,.029,.189,.036,.089,0xc93f28,4);
      m.block(0,.339,.103,.071,.124,.021,brass,.005);
      for(const d of sides)m.rod(d*.074,.277,.109,.074*d,.394,.109,.013,red);
      bead(m,0,.492,.029,.022,gold);
    }
    return;
  }
  if(s.tower){
    const layers=chip?1:3;
    for(let i=0;i<layers;i++) {
      const r=.221-.031*i,y=.262+i*.103;
      m.frustum(0,y,0,r*.552,r*.533,.089,0x933137,8);
      m.lathe([[y+.038,r,r,brass],[y+.057,r*1.02,r*1.02,gold],[y+.083,r*.671,r*.671,0xb42832],
        [y+.118,r*.327,r*.327,red],[y+.124,0,0]],8);
      gem(m,0,y+.061,r,.031,red);
    }
    if(!chip)bead(m,0,.638,0,.041,gold);
  }
  if(s.lily){
    rosette(m,0,.243,0,.43,0x467830,7,.067,.441);
    if(chip)return;
    for(let i=0;i<10;i++){
      const a=i*tau/10;
      m.group(0,.24,0,a,()=>{
        m.sweep([[0,0,0,.026,cherry],[0,.064,.031,.087,0xe1548b],[0,.124,.062,.067,0xff91b4],
          [0,.196,.097,.005,0xffdfdf]],9);
      },1,.27+.44*(i%2));
    }
    blossom(m,0,.378,.096,.121,0xff8da5,gold,7);
  }
  if(s.wave&&!chip){
    m.group(0,.164,-.048,0,()=>cresting(m,0,0,0,.802,0x217697,ice));
  }
  if(s.coral&&!chip)for(const d of sides){
    branch(m,d*.103,.199,.029,d,.931);
    rosette(m,.296*d,.088,-.161,.186,0xe5ab43,6,.459);
  }
  if(s.coral)for(let i=-2;i<=2;i++){
    const k=i%2===0?0x49b7c4:0xd5b56d;
    m.ellipsoid(.129*i,.251-i*i*.029,.062,.092,.061,.122,k,10,6);
    if(!chip&&i!==0)blossom(m,.164*i,.199-.041*(i%2),.104,.057,cream,0xffae39);
  }
  if(s.wave){
    // Overlapping breaking crests surround a hollow of deeper blue.
    for(let i=-1;i<=1;i++){
      const h=.311+.064*i,z=.127*i;
      m.curve([[-.313,h-.097,z,.019,0x173d72],[-.184,h-.021,z,.065,0x2f719a],
        [-.111,h+.046,z,.059,teal],[.014,h+.081,z,.043,ice],[.093,h+.071,z,.029,cream],[.129,h+.006,z,.004,cream]],10);
      if(!chip)for(let k=0;k<7;k++)bead(m,.06+k*.021,h+.112-.003*k*k,z,.022-k*.002,cream);
    }
  }
}
function shell(m,p,s,chip) {
  const {k}=p,body=s.wave?0x2f7393:s.tower?0x8f4d35:s.coral?indigo:k;
  m.lathe([[-.108,0,0,body],[-.097,.409,.456,brass],[-.061,.439,.472,s.edge],[-.033,.43,.48,body],
    [.066,.411,.467,k],[.17,.328,.397,k],[.247,.246,.261,k],[.273,.119,.143,k],[.277,0,0]],18,true);
  for(let j=0;j<10;j++){
    const a=tau*j/10;
    const x=Math.sin(a),z=Math.cos(a);
    if(chip&&j>6&&j<10) continue;
    m.group(x*.318,.112,z*.369,a,()=>{
      const c=s.lily?ice:s.tower?gleam:s.spot;
      m.frustum(0,0,0,.16,.149,.08,s.tower?brass:s.lily?indigo:shade(p.k,.717),6);
      m.frustum(0,.054,0,.143,.119,.055,s.tower?gold:s.lily?0x227187:shade(c,.862),6);
      m.frustum(0,.095,0,.111,.036,.044,s.tower?0xffdc4e:s.lily?teal:c,6);
      if(s.wave){
        m.curve([[-.119,.072,.095,.011,ice],[-.074,.103,.104,.015,cream],[.006,.116,.117,.019,ice],
          [.106,.067,.106,.009,cream]],7);
      }
      if(s.coral||s.isle) {
        if(j%2)pearlDrop(m,0,-.02,.166,.041);
        else blossom(m,0,.039,.121,.051,j%3?cherry:cream,gleam);
        if(s.isle&&j%3===1)m.curve([[0,.07,.112,.011,ice],[.003,-.041,.154,.014,teal],
          [0,-.097,.168,.009,ice],[0,-.151,.194,.004,cream]],6);
      }
    },1,.841);
  }
}
function face(m,p,s) {
  const tone=s.isle?0x95c970:s.tower?0xf3b83e:p.c;
  m.ellipsoid(0,0,0,.205,.172,.221,tone,14,9);
  m.ellipsoid(0,-.039,.061,.203,.14,.193,ivory,14,9);
  m.ellipsoid(0,.022,.073,.184,.103,.194,tone,13,8);
  for(const d of sides){
    gaze(m,.102*d,.036,.216,.032,s.isle?0:1.016,dark,.577);
    blush(m,.14*d,-.001,.194,.041,.79);
    for(let i=0;i<3;i++)m.ellipsoid(d*.091*(i-1),.134,.072*i-.053,.049,.036,.053,s.spot,9,4);
  }
  if(s.isle)m.group(0,.15,.009,0,()=>coronet(m,.089,gold));
  if(s.coral){
    for(const d of sides)branch(m,.082*d,.121,-.036,d,.714);
    m.curve([[-.193,.087,.052,.017,gold],[-.129,.119,.17,.029,0xffa137],[0,.117,.213,.021,gleam],
      [.129,.119,.17,.029,0xffa137],[.193,.087,.052,.017,gold]],8);
  }
}
function flipper(m,p,s,d,k,y,chip){
  const {c,k:hide}=p;
  const glide=p.step*d*k;
  const heavy=s.coral||s.lily||s.tower;
  m.group(d*.211,y-.052,.237*k,d*(k>0?.981:2.257)+p.step*.248,()=>{
    const lift=.077*Math.max(0,glide);
    if(!heavy) {
      m.curve([[0,0,0,.056,c],[0,-.037,.128,.096,c],
        [.031,-.134+lift,.292,.084,c],[.063,-.197+lift,.36,.033,s.spot],
        [.077,-.218+lift,.383,.001,ivory]],9);
      if(!m.coarse)for(let i=0;i<6;i++){
        m.ellipsoid(.025*i/5,-.03*i+.051+lift*i/5,.078+.045*i,.053-.004*i,.023,.042,i%2?teal:s.spot,8,4);
      }
    } else{
      m.curve([[0,0,0,.111,c],[.014,-.03,.114,.109,c],[0,-y+.152+lift,.192,.082,hide]],10);
      pad(m,0,-y+.146+lift,.172,.117,c,ivory,chip);
    }
  },chip?.782:1,k===1?p.drive*.113:0,0);
}
export function tortoise(m,p) {
  const s=pools[p.key],y=.308+.031*Math.abs(p.step)+.012*p.beat;
  const bite=p.drive;
  const head=(s.isle?.563:s.coral?.379:.299)+.018*p.beat+.103*p.prep-.096*bite;
  const reach=(s.isle?.527:s.wave?.471:.411)+.196*bite-.107*p.prep;
  for(const k of sides)for(const d of sides){
    const leg=chip=>flipper(m,p,s,d,k,y,chip);
    if(s.lily&&k===1)joint(m,p,2,.391*d,.119,.311,.104,leg);
    else leg(false);
  }
  m.ellipsoid(0,y-.083,-.026,.351,.193,.408,ivory,13,8);
  m.group(0,y,-.096,0,()=>{
    joint(m,p,0,.209,.122,.191,.182,chip=>sculpture(m,p.key+'/plates/'+chip+'/'+p.k,q=>shell(q,p,s,chip)));
    const top=chip=>sculpture(m,p.key+'/crown/'+chip,q=>place(q,s,chip));
    if(s.lily)top(p.arm);
    else joint(m,p,2,0,s.isle?.241:s.wave?.311:s.tower?.431:.207,.03,.16,top);
  },1,.034*p.step,-.027*p.step);
  m.curve([[0,y-.059,.099,.143,p.c],[0,y-.107,.292,.126,ivory],
    [0,(head+y)*.5-.044,reach-.091,.117,ivory],[0,head,reach,.116,p.c]],12);
  m.group(.031*p.step,head,reach,.147*p.step,()=>{
    sculpture(m,p.key+'/eyes/'+p.c,q=>face(q,p,s));
    joint(m,p,1,0,-.043,.243,.085,chip=>{
      const pearl=s.wave?ice:s.tower?ivory:cream;
      if(!chip)m.frustum(0,-.038,.236,.019,.056,.061,pearl,7);
      const y=-.061-.047*bite;
      if(bite>.11)m.ellipsoid(0,-.056,.229,.08,.058*bite,.034,ink,10,5);
      m.ellipsoid(0,y,.202,.096,.04,.071,ivory,10,6);
      if(bite<.071){
        if(s.isle||s.lily)m.curve([[-.061,-.041,.245,.006,ink],[-.031,-.052,.261,.007,ink],
          [0,-.04,.274,.006,ink],[.031,-.052,.261,.007,ink],[.061,-.041,.25,.004,ink]],5);
        else frown(m,0,-.059,.264,.064);
      }
    });
  },s.isle?1:1.133,-.084-.163*p.prep+.224*bite);
}
