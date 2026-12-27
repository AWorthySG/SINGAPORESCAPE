import {tone,shade,bead,leaf,blossom,hoop,rosette,seedOf,sides,tau,teak,jute,jade,pearl,lime,gold,cedar,red,pine} from './materials.js';

// Harvested plants are loose sprigs or bound bunches. Roots, dried pods,
// seed sachets and blossoms stay distinct from the living garden models.
export function green(id){
  if(/silver|cloud|frost/.test(id))return 0x78b6a6;
  if(/curry|tea|pandan|lemon|bamboo/.test(id))return 0x79a333;
  if(/dawn|moon|magic/.test(id))return 0x4797a3;
  return [0x568e37,0x398747,0x46895a,0x2c8043,0x83a639,0x349061,0x318771,0x3c8034][seedOf(id)%8];
}
export function stems(m,id,cut=false,c=green(id)) {
  const s=seedOf(id),long=/pandan|reed|lemongrass|sedge|cane|bamboo|fibre|rush/.test(id);
  const w=long?.117:.264;
  const n=long?9:3+s%4;
  for(let i=0;i<n;i++){
    const a=i*tau/n+.7,x=.048*Math.cos(a),z=.055*Math.sin(a);
    const h=.489+.051*((s+i*7)%6);
    m.group(x,.039,z,a,()=>{
      m.curve([[0,0,-.067,.019,shade(c,1.33)],[0,.223,-.029,.021],[0,h*.67,.028,.015],[0,h,.157,.008,c]],5);
      const t=shade(c,.7+(i%4)*.142);
      if(long){
        leaf(m,0,.264,0,0,.258,shade(t,.938),1.79+.119*(i%4),w);
        m.rod(0,.057,-.068,0,.474,.066,.008,shade(t,1.506),4);
      }else {
        leaf(m,0,.393,.014,.122,.304,t,.711+(i%2)*.183,w);
        leaf(m,0,h-.156,.079,.889,.244,shade(t,1.169),.858,w);
        if(!cut)leaf(m,0,h-.094,.092,-.938,.23,t,.903,w);
      }
      if(/sedge|reed|fiddle|mint|seed/.test(id)){
        for(let j=0;j<5;j++)bead(m,.021*(j%2?1:-1),h+.026*j,.156+.012*j,.031,j%2?gold:pearl);
      }
    },1,.19+.067*(i%3));
  }
  for(const y of [.189,.231])hoop(m,0,y,0,.092,.021,jute);
  bead(m,.014,.209,.112,.036,cedar);
  for(const d of sides)m.sweep([[0,.207,.111,.017,cedar],[d*.125,.166,.127,.024],[d*.178,.037,.133,.009]],4);
}
export function flowers(m,id,c=tone(id),sprig=false){
  const s=seedOf(id);
  const n=sprig?3:4+s%3;
  const stem=green(id);
  for(let i=0;i<n;i++){
    const a=tau*i/n+s%10;
    const h=.677+.073*(i%3)-.127*Math.cos(a);
    const x=.216*Math.sin(a),z=.189*Math.cos(a);
    m.curve([[-x*.197,.047,-z*.142,.024,pine],[x*.167,h*.412,z*.253,.023,stem],[x,h,z,.019]],6);
    leaf(m,x*.22,h*.366,z*.25,a,.351,shade(stem,1.254),.711,.212);
    const petal=shade(c,.828+.148*(i%3));
    if(sprig&&i%2===0){
      m.ellipsoid(x,h,z,.076,.112,.076,petal,8,4);
      rosette(m,x,h-.087,z,.122,stem,4,.696,.19);
    }else {
      m.group(x,h,z,a*.276-.916,()=>{
        blossom(m,0,0,0,.127+.017*(i%3),petal,s%3?gold:pearl,4+s%4);
        for(let j=0;j<3;j++)bead(m,(j-1)*.021,.014*(j%2),.08,.013,pearl);
      },1,-.26);
    }
  }
  for(const y of [.204,.254])hoop(m,0,y,0,.084,.029,jute);
}
export function seeds(m,id,c=tone(id,0xa05024),packed=false){
  const s=seedOf(id);
  const flat=/seraya|angsana|maple/.test(id);
  if(packed){
    m.lathe([[.013,.126,.098,teak],[.039,.212,.163,teak],[.149,.272,.218,0xd99e61],
      [.394,.241,.176,jute],[.451,.164,.143,cedar],[.553,.249,.205,jute],[.592,.273,.191,teak],
      [.554,.194,.116,teak],[.518,0,0,teak]],11,true);
    hoop(m,0,.424,0,.182,.031,teak,11);
    m.ellipsoid(0,.24,.192,.144,.125,.029,pearl,10,4);
    m.ellipsoid(0,.231,.229,.051,.074,.015,c,8,4);
    for(const d of sides)leaf(m,0,.284,.231,d*1.578,.083,green(id),.594);
  }
  const n=packed?13:5+s%5;
  for(let j=0;j<n;j++){
    const a=j*2.384,r=Math.sqrt(j/n)*(packed?.212:.299);
    const x=r*Math.cos(a),z=r*Math.sin(a);
    const y=(packed?.653:.238)-r*.341;
    const t=shade(c,.733+.152*(j%4));
    m.group(x,y,z,a,()=>{
      m.ellipsoid(0,0,0,.107,.078,.136,t,7,5);
      m.ellipsoid(-.03,.053,.003,.025,.024,.075,shade(c,1.355),6,4);
      if(flat&&!packed)for(const d of sides)leaf(m,0,0,0,1.054*d,.223,0xe8be77,1.29,.188);
    },packed?.683:1,.337*j,.858*j);
  }
  if(packed)for(const d of sides)m.ellipsoid(.202*d,.048,.237,.074,.056,.102,c,7,4);
}
export function roots(m,id,c=tone(id,0xd49748)) {
  const s=seedOf(id);
  const ginseng=/ali|ginseng/.test(id),tuber=/taro|potato/.test(id);
  m.group(0,.348,0,.041,()=>{
    m.lathe([[-.287,.026,.03,teak],[-.179,.092,.119,c],[-.027,.187,.154,c],
      [.176,.174,.12,shade(c,1.152)],[.209,.096,.101,c],[.276,.065,.073,c],[.303,.01,.01,c]],9,true);
    for(let j=0;j<3;j++)hoop(m,0,.038+j*.045,0,.167-j*.012,.011,shade(c,.719));
    for(let i=0;i<4;i++){
      const d=i%2?-1:1;
      const z=i<2?-.061:.107;
      const h=i<2?.157:-.124;
      m.group(0,h,z,i*.375,()=>{
        if(!tuber){
          m.curve([[0,0,0,.121,c],[d*.173,-.001,0,.084],
            [d*.282,ginseng?-.151:.059,0,.064],[d*.328,ginseng?-.271:.161,.062,ginseng?.009:.063,shade(c,1.21)]]);
          if(ginseng)m.sweep([[d*.141,-.024,0,.022,c],[d*.318,-.158,.078,.013],[d*.368,-.104,.114,.004]],5);
        }else m.ellipsoid(d*.156,-.037,0,.101,.164,.116,c,8,5);
        for(let j=0;j<3;j++)bead(m,d*(.053+.039*j),.028-.036*j,.084,.019,shade(c,.667));
      },.789+.081*((s+i)%4),0,(s%7-3)*.131);
    }
    rosette(m,0,.242,0,.257,green(id),4+s%4,1.147,.203);
  },1,0,tuber?.377:-.248);
}
export function pod(m,id,c=tone(id,0x98a535)){
  const s=seedOf(id);
  if(/nutmeg|seed|peach|spore|kernel/.test(id))return seeds(m,id,c);
  if(/durian/.test(id)){
    for(let i=0;i<3;i++)m.group(i*.026,.151+.136*i,0,.57*i-.434,()=>{
      m.block(0,0,0,.659,.098,.203,jute,.026);
      m.block(0,.048,0,.648,.067,.21,0x7d872e,.025);
      for(let j=0;j<8;j++)for(const d of sides)m.frustum(-.287+.079*j,.107,d*.051,.059,0,.117,j%2?0x88942b:0x606b24,5);
    });
  }else if(/capsule|orchid|spray|lotus|bean|pea/.test(id)){
    for(let j=-1;j<=1;j++)m.group(.159*j,.369,0,.12*j,()=>{
      m.lathe([[-.329,0,0,teak],[-.228,.061,.071,c],[.012,.078,.073,c],
        [.159,.059,.046,c],[.254,.014,.015,teak]],7,true);
      m.curve([[0,.167,.026,.013,pine],[.048,.314,.017,.011],[.091,.351,.014,.003]]);
      for(let i=0;i<6;i++)bead(m,.012,-.201+.066*i,.068,.024,shade(c,1.246));
      leaf(m,0,.217,0,j+1,.174,green(id),.591,.236);
    },1+.056*j,0,-j*.489);
  }else {
    const base=/rambutan/.test(id)?red:/mangosteen/.test(id)?0x743c55:c;
    for(let k=0;k<3;k++)m.group(0,.251,0,k*2.14,()=>{
      const at=(j,r)=>[Math.cos(j*.319)*r,(j-4)*.044,Math.sin(j*.319)*r];
      for(let j=0;j<8;j++){
        const r=.227+.043*k;
        m.quad(at(j,r),at(j,r+.093),at(j+1,r+.093),at(j+1,r),jute);
        m.quad(at(j,r+.093),at(j,r+.151),at(j+1,r+.151),at(j+1,r+.093),base);
        m.rod(...at(j,r+.129),...at(j+1,r+.129),.047,base,5);
      }
    },.847,0,(k-1)*.478);
    seeds(m,id,shade(c,1.17));
  }
}
