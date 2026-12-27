import {badge,blossom,wood,cedar,ink,gold,jute,pearl,pink,jade,red,sides,loop,stroke} from './details.js';

// Little emblems from the Lantern Festival plots. Root them in the
// greenery so they stay alongside the correct crop from every camera angle.
export function keepsake(m,id,lod){
  const key=id.slice(8,-6);
  if(key==='eclipse'){
    m.ellipsoid(0,.625,-.214,.313,.31,.055,0xffae25,13,6);
    m.ellipsoid(-.057,.607,-.166,.261,.254,.039,0x302448,13,6);
    if(!lod)badge(m,-.059,.773,-.115,.061,gold,4);
  }else if(key==='koi'||key==='ferry'){
    const koi=key==='koi';
    m.group(koi?0:-.119,koi?.102:.679,koi?.367:.292,.197,()=>{
      m.ellipsoid(0,0,0,.204,.107,.102,pearl,9,5);
      m.ellipsoid(koi?.093:.157,koi?.023:.125,0,.074,.067,.089,koi?red:pearl,8,5);
      if(!koi)m.rod(.179,.119,.025,.327,.092,.018,.022,cedar,6);
      else for(const d of sides)m.tri([-.184,0,0],[-.331,.131*d,.042],[-.308,0,-.031],red);
      m.ellipsoid(.15,koi?.016:.144,.076,.015,.019,.014,ink,6,4);
    });
  }else if(key==='fox'||key==='otter'){
    const fox=key==='fox',c=fox?0xe6681c:0x81502f;
    m.group(.219,.107,.362,.12,()=>{
      m.ellipsoid(0,0,0,.137,.12,.104,c,9,5);
      for(const d of sides){
        if(fox)m.frustum(.081*d,.094,0,.05,0,.149,c,6);
        else m.ellipsoid(.117*d,.061,0,.038,.036,.039,c,6,4);
        m.ellipsoid(.054*d,-.023,.071,.069,.062,.058,jute,7,4);
        m.ellipsoid(.053*d,.018,.121,.014,.018,.012,ink,6,3);
      }
      m.ellipsoid(0,-.016,.131,.019,.015,.014,ink,6,3);
    });
  }else if(key==='kingfisher'||key==='hornbill'||key==='sunbird'){
    const horn=key==='hornbill',c=horn?ink:key==='kingfisher'?0x158dbb:gold;
    m.group(.191,.748,.304,.181,()=>{
      m.ellipsoid(0,0,0,.092,.096,.061,c,8,5);
      m.ellipsoid(-.041,.084,0,.066,.061,.064,c,8,5);
      m.ellipsoid(-.122,.083,0,horn?.116:.064,horn?.039:.016,.026,horn?gold:wood,7,4);
      m.ellipsoid(-.067,.097,.051,.016,.017,.013,pearl,6,3);
      m.tri([.051,.049,.018],[.173,-.164,0],[.004,-.047,.025],c);
    });
  }else if(key==='kite'||key==='windmill'||key==='thunder'){
    const kite=key==='kite',x=.317;
    m.rod(x,.233,0,x,.741,0,.012,wood,5);
    if(key==='thunder')stroke(m,[[x+.11,.862,0],[x,.752,0],[x+.09,.752,0],[x-.089,.573,0]],.032,gold,6);
    else if(kite){
      for(const d of sides)m.tri([x,.851,0],[x+.115*d,.739,0],[x,.604,0],red);
      badge(m,x,.735,.01,.054,gold,5);
      stroke(m,[[x,.604,0],[x+.112,.466,0],[x+.105,.344,0],[x,.336,.041]],.018,red);
    }else for(let j=0;j<4;j++)m.group(x,.739,0,0,()=>m.tri([0,0,0],[.032,.17,0],[.143,.121,.049],j%2?red:gold),1,0,j*1.571);
  }else if(key==='qilin'||key==='seashell'){
    for(let i=-1;i<=1;i++) {
      m.ellipsoid(i*.235,.073,.326,.146,.099,.112,key==='qilin'?pearl:0xe6a269,8,5);
      if(!lod)loop(m,i*.235,.079,.411,.065,.059,.012,key==='qilin'?0x86bac9:jute,8);
    }
  }else if(key==='shophouse'){
    for(const d of sides){
      m.block(d*.186,.419,-.261,.347,.413,.061,cedar);
      m.ellipsoid(.186*d,.623,-.261,.169,.156,.031,cedar,9,5);
      m.box(.187*d,.482,-.221,.276,.34,.029,jade);
      if(!lod)for(let j=0;j<5;j++)m.box(.187*d,.343+j*.067,-.203,.271,.018,.026,0x226450);
    }
  }else if(key==='firefly'||key==='butterfly'){
    for(const d of sides){
      const h=key==='firefly'?.612:.643,c=key==='firefly'?0xffee72:0xf4762b;
      m.group(d*.202,h+.064*d,.19,d*.315,()=>{
        m.ellipsoid(0,0,0,.036,.061,.033,ink,6,4);
        for(const s of sides)m.ellipsoid(.046*s,.031,0,.042,.066,.016,c,6,4);
        m.ellipsoid(0,-.043,.021,.032,.028,.03,gold,7,4);
      });
    }
  }else if(key==='lantern'){
    m.rod(-.233,.207,-.127,-.233,.793,-.127,.02,wood,6);
    m.frustum(-.233,.775,-.127,.081,.072,.047,gold,7);
    m.ellipsoid(-.233,.657,-.127,.11,.102,.113,red,8,5);
    badge(m,-.233,.657,-.017,.059,gold,5);
  }else if(key==='orchid'){
    loop(m,0,.283,-.093,.292,.411,.028,wood,14);
    blossom(m,-.191,.612,-.061,.097,pearl,pink);
  }
}
