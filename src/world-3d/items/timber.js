import {tone,seedOf,shade,leaf,brass,teak,cedar,pearl,gold,sides,tau,hoop,badge,bead} from './materials.js';
const woods=[0x925036,0xbb773d,0x694534,0xa54d2d,0xa66c42,0x8a6043,0x8f4b34];
function round(m,log,c,r,L,n,seed){
  const dark=shade(c,.661),heart=shade(c,1.442);
  const green=log.includes('bamboo');
  m.frustum(0,0,0,r,r*.945,L,c,n);
  if(green){
    for(let k=-1;k<=1;k++){
      m.frustum(0,k*L*.318,0,r*1.076,r,.051,0x475e25,n);
      m.frustum(0,k*L*.318+.029,0,r*1.053,r,.016,0xe3e088,n);
    }
  }else {
    for(let j=0;j<n;j++){
      const a=j*tau/n,u=Math.sin(a),v=Math.cos(a);
      const off=(seed+j*7)%13;
      m.sweep([[u*r*1.001,L*(-.45+.008*off),v*r*1.001,.013,j%2?dark:shade(c,1.227)],
        [v*.011+u*r*.969,L*.04,v*r*.974,.015],
        [u*r*.968,L*(.442-.009*off),v*r*.938,.008]],4);
    }
  }
  for(const d of sides){
    const end=.5*L*d;
    m.frustum(0,end,0,r*.879,r*.89,.016,green?0xeeec83:heart,n);
    m.frustum(0,end+.007*d,0,r*.63,r*.643,.014,green?dark:c,n);
    if(!green){
      m.frustum(0,end+.015*d,0,r*.546,r*.529,.012,shade(c,1.592),n);
      hoop(m,.017,end+d*.023,0,.224*r,.008,c,9);
      m.rod(.067,end+.024*d,.021,.13,end+.018*d,.064,.008,teak,4);
    }
  }
}
export function timber(m,id,small=false){
  const h=seedOf(id),c=tone(id,woods[h%woods.length]);
  const magic=/eternal|starwood|moonwood|empyrean|magic/.test(id);
  const count=small?2:id.includes('bamboo')?4:3;
  m.group(0,0,0,-.731,()=>{
    for(let i=0;i<count;i++){
      const u=(i%2?.173:-.173)*(i===2?.224:i===3?1.166:1);
      const z=i>=2?.443:.168;
      const r=small?.121:.171-.007*((h+i)%3);
      const len=i?(.853-.033*i+.01*(h%8)):1.011;
      m.group(u,z,i?.069*Math.cos(i*2+h):0,.057*i,()=>{
        round(m,id,shade(c,.878+.127*i),r,len,h%4+8,h+i*2);
      },1,Math.PI*.5+(i>1?.073:0));
    }
    if(!small){
      const branch=shade(c,1.114);
      m.rod(.03,.438,-.203,.271,.592,-.217,.057,branch);
      m.rod(.208,.554,-.213,.207,.657,-.291,.032,branch);
      leaf(m,.189,.645,-.287,1.473,.267,magic?0x46cee2:0x84b838,.327);
      leaf(m,.211,.655,-.268,-.441,.245,magic?0x7fb6eb:0x47a055,.577);
      if(magic)for(const d of sides)badge(m,.159*d,.431,.285,.089,shade(c,1.757),5);
    }
  });
}
export function plankStack(m,id,thin=false){
  const s=seedOf(id),c=tone(id,woods[s%woods.length]);
  for(let j=0;j<3;j++)m.group(.022*j,.076+.149*j,0,-.417+.194*j,()=>{
    const tint=shade(c,1.076+j*.099);
    m.block(0,0,0,.993,.147,.35,tint,.023);
    for(let i=-1;i<=1;i++) {
      const h=(i+s%3)*.027;
      m.curve([[-.427,.074,i*.095,.005,c],[-.219,.074,i*.095+h,.006],[.118,.074,i*.083,.009],[.406,.074,i*.112,.003]],4);
    }
    for(const d of sides) {
      m.box(.497*d,0,0,.013,.128,.294,shade(c,1.496));
      for(let i=0;i<2;i++)m.box(.505*d,.013-.033*i,.01,.004,.006,.242,c);
    }
    if(j===2)hoop(m,.25,.074,0,.053,.009,shade(c,.742),9);
    if(thin)m.box(.316,0,0,.048,.168,.357,gold);
  },1,0,(j-1)*.01);
}
export function bark(m,id,c,flat=false){
  const s=seedOf(id);
  for(let j=0;j<(flat?3:2);j++){
    m.group((j-1)*.037,.181+j*.132,0,-.486+j*.418,()=>{
      const n=11,range=flat?2.014:4.151,rx=flat?.282:.172;
      const p=(i,end,inner=0)=>{
        const a=(i/n-.5)*range;
        return [(.322+.068*Math.sin(i*4+s+j))*end,-Math.cos(a)*(rx-inner),Math.sin(a)*(rx-inner)];
      };
      for(let i=0;i<n;i++){
        const b=i+1,edge=.044;
        m.quad(p(i,-1),p(b,-1),p(b,1),p(i,1),shade(c,.773+.108*((i+j)%5)));
        m.quad(p(i,-1,edge),p(i,1,edge),p(b,1,edge),p(b,-1,edge),shade(c,1.469));
        for(const d of sides)m.quad(p(i,d),p(i,d,edge),p(b,d,edge),p(b,d),cedar);
        if(i===0||b===n){
          const k=i?b:i;
          m.quad(p(k,1),p(k,-1),p(k,-1,edge),p(k,1,edge),shade(c,.852));
        }
      }
    },1,0,(j-.5)*.159);
  }
}
export function resin(m,id,c) {
  const s=seedOf(id);
  for(let i=0;i<5;i++){
    const a=i*tau/5;
    const x=.247*Math.cos(a),z=.219*Math.sin(a);
    const r=.129+.017*((s+i)%5);
    m.ellipsoid(x,r*.693,z,r,r*.817,r*.917,shade(c,.768+.099*i),7,4);
    bead(m,x-.039,r*1.21,z+.048,.029,pearl);
  }
  m.lathe([[.118,0,0,brass],[.166,.169,.189,c],[.311,.219,.186,c],[.47,.134,.138,shade(c,1.331)],[.624,0,0]],9,true);
  badge(m,-.09,.39,.16,.062,pearl);
}
