import {landings,paddle} from './tidalGarden.js';
import {pagoda,seagrass} from './mudflat.js';
import {carapaceDome} from '../creatures/domes.js';
import {contour,plate} from '../creatures/contour.js';
import {skull,lowerJaw} from '../creatures/saurian.js';
import {cresting} from './brush.js';
import {sides,joint,loop,gem,gold,gleam,brass,blossom,rosette,leaf,cream,bead,red,ice,teal} from './forms.js';
import {sculpture,tau,coronet,pad} from './finish.js';
import {branch,pearlDrop} from './reef.js';

const cherry=0xe2617c,grass=0x549735,ivory=0xffe4a4;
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
function shellGarden(m,s){
  if(s.isle){
    // Turned eaves and a landing between the twin palms.
    for(let i=0;i<5;i++){
      const h=.305-.036*i,z=.143+.052*i;
      m.block(0,h,z,.141,.039,.073,0xd6bd82,.007);
      for(const d of sides)bead(m,.084*d,h+.022,z,.019,brass);
    }
    for(const d of sides){
      m.curve([[0,.492,.03,.019,gold],[.099*d,.445,.046,.031,red],
        [.189*d,.418,.041,.019,cherry],[.229*d,.451,.031,.005,gold]],6);
    }
  }else if(s.lily){
    for(let i=0;i<3;i++)for(const d of sides){
      const x=d*(.203+i*.063),z=(.053-.149*i);
      m.curve([[x*.8,.163,z,.024,grass],[x,.261,z,.017,0x8fba33],
        [x*1.143,.311+.067*i,z+.026,.009,grass]],7);
      m.group(x*1.143,.311+.067*i,z+.026,.411*d,()=>{
        if(i===1){
          m.lathe([[-.034,0,0,grass],[.009,.048,.047,grass],[.079,.063,.062,cherry],
            [.155,0,0,cream]],9,true,true);
        }else{
          m.lathe([[-.023,0,0,grass],[.027,.142,.13,0x79a03b],
            [.051,.173,.146,0x467638],[.008,0,0,0xbde24c]],13);
          m.ellipsoid(.051,.032,.057,.017,.011,.018,ice,7,4);
        }
      },1,-.12,d*(i?.538:.211));
    }
    for(let j=0;j<8;j++)m.group(0,.304,0,j*.7854,()=>{
      m.curve([[0,0,.018,.038,cherry],[0,.09,.101,.067,0xf27eb5],
        [0,.153,.143,.054,0xffa6ce],[0,.202,.169,.003,cream]],7);
    });
  }else if(s.tower){
    for(const d of sides){
      m.group(d*.248,.19,0,0,()=>{
        m.lathe([[0,.082,.08,brass],[.156,.061,.062,red],[.183,.106,.103,gold],
          [.204,.103,.103,cherry],[.282,.037,.037,brass],[.341,0,0,gleam]],7);
        m.rod(0,.141,0,-.103*d,.183,.007,.024,gold,7);
      });
    }
  }else if(s.wave){
    for(let i=-3;i<=3;i++){
      const x=.101*i,h=.233-.017*i*i;
      m.group(x,.158,-.115,.211*i,()=>{
        m.lathe([[0,.061,.046,teal],[.084,.081,.06,0x1b9ec8],
          [h,.063,.05,ice,-.121],[h+.132,0,0,cream,-.197]],5);
      },1,-.413,-.227*i);
    }
  }else if(s.coral){
    for(const d of sides){
      branch(m,.241*d,.145,-.105,d,1.683);
      for(let i=0;i<4;i++){
        const z=-.193+.121*i;
        m.group(.321*d,.035,z,0,()=>{
          m.lathe([[0,.074,.073,0x587378],[.073,.054,.046,brass],
            [.168,.039,.029,0xdcb488],[.246-.029*i,0,0,cream]],6);
        },1,-.113,-d*.783);
      }
    }
  }
}
function place(m,s,chip,lair){
  if(!chip&&!lair)shellGarden(m,s);
  if(s.isle){
    if(!chip) {
      for(let i=0;i<8;i++){
        const a=i*.785;
        m.group(0,.201,0,a,()=>{
          m.ellipsoid(0,0,.182,.161,.09,.128,i%2?0x7daf23:0x57852c,9,5);
          blossom(m,0,.058,.314,.063,i%2?cream:0xe34252);
        },1,-.039);
      }
      if(lair){
        landings(m);
        palm(m,-.272,-.119,2.136,1.267);palm(m,.269,-.116,.301,.812);
        for(const d of sides){
          m.group(d*.163,.243,.016,-.206*d,()=>{
            m.lathe([[0,.076,.066,brass],[.091,.047,.061,red],[.093,.107,.107,brass],
              [.116,.069,.071,red],[.181,.023,.022,gold],[.212,0,0,gold]],6);
          });
        }
        return m.group(0,-.013,.006,.26,()=>pagoda(m),1.122);
      }else{
        palm(m,-.155,-.07,2.34,1.059);palm(m,.165,-.014,.716,.866);
      }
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
  if(s.coral&&lair&&!chip)seagrass(m);
  if(s.coral&&!chip)for(const d of sides){
    branch(m,d*.103,.199,.029,d,lair?1.334:.931);
    if(lair)branch(m,d*.241,.146,-.047,d,.983);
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
  const {k}=p;
  const coat=s.lily?0x287978:s.tower?0xedaf2d:s.isle?0x69a644:s.coral?0x289391:k;
  m.group(0,-.058,0,0,()=>carapaceDome(m,p,coat,s.edge,chip));
  if(!s.wave&&!s.isle&&!s.coral)return;
  for(let j=0;j<10;j++){
    if(chip&&j>6&&j<10)continue;
    const a=tau*j/10;
    m.group(.386*Math.sin(a),.081,.442*Math.cos(a)-.023,a,()=>{
      if(s.wave){
        m.curve([[-.114,.022,.009,.006,ice],[-.071,.057,.011,.014,cream],[.006,.063,.012,.016,ice],
          [.113,.036,.013,.009,cream]],7);
      }else if(j%2)pearlDrop(m,0,0,.031,.029);
      else blossom(m,0,.017,.016,.048,j%3?cherry:cream,gleam);
      if(s.isle&&j%3===1)m.curve([[0,.026,.006,.011,ice],[.003,-.021,.059,.014,teal],
        [0,-.081,.091,.009,ice],[0,-.147,.127,.004,cream]],6);
    });
  }
}
function face(m,p,s) {
  const tone=s.isle?0x95c970:s.tower?0xf3b83e:p.c;
  skull(m,'turtle',tone,s.spot,ivory);
  if(s.isle)m.group(0,.109,.009,0,()=>coronet(m,.067,gold));
  if(s.coral){
    for(const d of sides)branch(m,.062*d,.087,-.036,d,.598);
    m.curve([[-.149,.064,.036,.014,gold],[-.111,.078,.081,.017,0xffa137],[0,.088,.101,.018,gleam],
      [.111,.078,.081,.017,0xffa137],[.149,.064,.036,.014,gold]],8);
  }
}
function flipper(m,p,s,d,k,y,chip){
  const {c,k:hide}=p;
  const glide=p.step*d*k;
  const heavy=s.coral||s.lily||s.tower;
  const isle=s.isle&&p.form?.lair;
  m.group(d*.211,y-.052,.237*k,d*(k>0?.981:2.257)+p.step*.248,()=>{
    const lift=.077*Math.max(0,glide);
    if(isle&&k>0)return paddle(m,p,d,lift);
    if(!heavy) {
      const h=-.196+lift;
      const skin=contour(m,[[-.051,0,0,0],[.014,.089,-.057,.043],
        [.119,.122,h*.314-.061,h*.311+.059,.017,c,.017],
        [.211,.109,h*.634-.056,h*.643+.047,-.119,c,.049],
        [.316,.076,h-.024,h+.028,.062,c,.081],
        [.427,0,h-.028,h-.028,0,c,.129]],c,{belly:ivory,n:12});
      if(!m.coarse)for(let i=0;i<4;i++){
        for(const d of sides)plate(m,skin,.067+i*.075,.651*d,.056,.461,i%2?teal:s.spot,.012);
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
  const shore=s.isle&&p.form?.lair;
  const head=(shore?.687:s.isle?.563:s.coral?.379:.299)+.018*p.beat+.103*p.prep-.096*bite;
  const reach=(shore?.604:s.isle?.527:s.wave?.471:.411)+.196*bite-.107*p.prep;
  for(const k of sides)for(const d of sides){
    const leg=chip=>flipper(m,p,s,d,k,y,chip);
    if(s.lily&&k===1)joint(m,p,2,.391*d,.119,.311,.104,leg);
    else leg(false);
  }
  m.group(0,y-.084,-.027,0,()=>{
    contour(m,[[-.411,0,0,0],[-.313,.202,-.109,.071],[-.159,.301,-.147,.081],
      [.071,.353,-.151,.131],[.239,.293,-.116,.105],[.408,0,0,0]],ivory,{n:14,belly:brass});
  });
  m.group(0,y,-.096,0,()=>{
    joint(m,p,0,.209,.122,.191,.182,chip=>sculpture(m,(p.form?.id??p.key)+'/plates/'+chip+'/'+p.k,q=>shell(q,p,s,chip)));
    const top=chip=>sculpture(m,(p.form?.id??p.key)+'/crown/'+chip,q=>place(q,s,chip,p.form?.lair));
    if(s.lily)top(p.arm);
    else joint(m,p,2,0,s.isle?.241:s.wave?.311:s.tower?.431:.207,.03,.16,top);
  },1,.034*p.step,-.027*p.step);
  const lean=shore?(.139+.03*p.beat)*(1-.911*bite):0;
  m.curve([[0,y-.059,.099,.143,p.c],[-lean*.253,y-.107,.292,.126,ivory],
    [lean*.212,(head+y)*.5-.044,reach-.091,.117,ivory],[lean,head,reach,.116,p.c]],12);
  m.group(lean+.031*p.step,head,reach,lean*2.16+.147*p.step,()=>{
    const factor=s.isle?1.327:s.coral?1.467:s.lily?1.213:s.wave?1.268:1.432;
    m.group(0,0,0,0,()=>{
      sculpture(m,p.key+'/eyes/'+p.c,q=>face(q,p,s));
      joint(m,p,1,0,-.043,.181,.071,chip=>{
        lowerJaw(m,'turtle',p.c,ivory,bite,{broken:chip});
        if(!chip)m.sweep([[0,.011,.146,.047,s.wave?ice:s.edge],
          [0,-.017,.19,.039,ivory],[0,-.054,.203,.021,s.edge],[0,-.069,.193,.001,ivory]],8,true);
      });
    },factor);
  },1,-.084-.163*p.prep+.224*bite);
}
