import {tone,seedOf,shade,leaf,brass,teak,cedar,pearl,gold,sides,tau,hoop,badge,bead} from './materials.js';
const woods=[0x925036,0xbb773d,0x694534,0xa54d2d,0xa66c42,0x8a6043,0x8f4b34];
function round(m,log,c,r,L,n,seed){
  const dark=shade(c,.661),heart=shade(c,1.442);
  const green=log.includes('bamboo');
  const half=L*.5;
  n=Math.max(green?16:12,n);
  m.lathe([[-half,0,0,dark],[-half,r*.954,r*.976,dark],[-half+.017,r,r*1.015,c],
    [-half*.66,r*1.017,r,c],[.047,r*.976,r*.952,c,0,0,.005],
    [half-.019,r*.951,r*.952,c],[half,r*.936,r*.916,dark],[half,0,0,dark]],n,true);
  if(green){
    for(let k=-1;k<=1;k++){
      m.frustum(0,k*L*.318,0,r*1.076,r,.051,0x475e25,n);
      m.frustum(0,k*L*.318+.029,0,r*1.053,r,.016,0xe3e088,n);
    }
  }else {
    for(let j=0;j<n;j++){
      const a=j*tau/n,u=Math.sin(a),v=Math.cos(a);
      const off=(seed+j*7)%13;
      const hue=j%3?shade(c,.703+.019*off):shade(c,1.167);
      m.curve([[u*r*1.001,L*(-.456+.009*off),v*r*1.001,.003,hue],
        [u*r*1.007+.017*v,L*-.212,v*r*.999-.01*u,.01,hue],
        [v*.019+u*r*.969,L*.04,v*r*.956-.014*u,.012,hue],
        [v*.009+u*r*.961,L*.245,v*r*.957-.006*u,.007,hue],
        [u*r*.953,L*(.476-.009*off),v*r*.948,.001,dark]],5);
      if(j%3===1)m.group(0,.017*(off-6),0,a,()=>{
        m.ellipsoid(0,0,r*.938,.033,.054,.016,dark,9,6);
        m.ellipsoid(-.004,.006,r*.952,.021,.039,.009,shade(c,1.147),8,5);
        m.ellipsoid(-.006,.007,r*.995,.013,.022,.006,dark,7,5);
      });
    }
  }
  for(const d of sides){
    const end=.5*L*d;
    m.frustum(0,end,0,r*.879,r*.89,.016,green?0xeeec83:heart,n);
    m.frustum(0,end+.007*d,0,r*.63,r*.643,.014,green?dark:c,n);
    if(!green){
      m.frustum(0,end+.015*d,0,r*.546,r*.529,.012,shade(c,1.592),n);
      for(let j=0;j<3;j++){
        const knot=.009*(j-1);
        hoop(m,.012+knot,end+d*.021,-knot,(.127+j*.173)*r,.0038,c,16);
      }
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
      m.curve([[.01,.46,-.203,.061,c],[.104,.525,-.224,.052,branch],
        [.197,.564,-.217,.043,branch],[.237,.603,-.216,.019,teak]],9);
      m.curve([[.149,.524,-.21,.033,branch],[.195,.606,-.27,.027,branch],
        [.207,.657,-.291,.018,branch]],8);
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
