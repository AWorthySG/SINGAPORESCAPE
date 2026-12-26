// Field silhouettes based on the resource illustrations. Different habits
// (buttress roots, hanging fronds, fans, culms, tiers of horizontal branches)
// make a grove readable from the side, from behind and from overhead.
const TAU=Math.PI*2;
export function seedOf(key) {
  let a=27;
  for (const c of key) a=(Math.imul(a,31)+c.charCodeAt(0))|0;
  return a>>>0;
}
export function pigment(hex,fallback=0xb9b6bd) {
  return typeof hex==='string'&&/^#[\da-f]{6}$/i.test(hex)?parseInt(hex.slice(1),16):fallback;
}
const greens=[
  [0x1b624c,0x399552,0x83c748,0xc7ec75],
  [0x215848,0x4d883f,0x9abb42,0xd3d957],
  [0x11575b,0x23816e,0x50b46c,0xade27a],
  [0x355c40,0x549734,0xb9cd47,0xffe55a],
  [0x193c55,0x23625d,0x459e83,0x76d79f]
];
const exotic={
  magic_tree:[0x243c83,0x2769ac,0x28bee1,0x83f9ef],
  starfall_banyan:[0x364880,0x6e5dcc,0xc989fa,0xfff4bf],
  moonlit_kapok:[0x194c69,0x398fa0,0x8bdabe,0xf3fff7],
  keramat_tree:[0x483064,0x994982,0xce7069,0xffc978],
  empyrean_fig:[0x342c69,0x7052a1,0xbc81f0,0xfdaaef],
};
const habit={
  // height, spread, base palette, blossom or fruit
  tree:[1.92,.74,0],oak:[2.13,.93,1],willow:[2.45,.81,2],
  rain_tree:[2.2,1.08,0,0xe596ad],yew_tree:[2.35,.79,4],magic_tree:[2.46,.82,2,0xb2fffc],
  bamboo:[2.23,.65,2],angsana:[2.12,.83,3,0xffc74c],teak:[2.43,.79,3,0xffefd9],
  mangrove:[1.79,.74,2],mahogany:[2.29,.86,1,0xbb7142],tembusu:[1.84,1.07,0,0xfff2b5],
  gelam_tree:[2.14,.71,4,0xf5edcf],sea_apple_tree:[2.04,.84,2,0xffcea1],
  simpoh_tree:[1.55,.72,3,0xffc039],nyatoh_tree:[2.18,.83,1,0xf58c35],
  jelutong_tree:[2.53,.71,4],keruing_tree:[2.26,.89,2],seraya_tree:[2.39,.88,1],
  meranti_tree:[2.56,.92,0,0xd5654b],chengal_tree:[2.67,.93,1],
  starfall_banyan:[2.53,1.02,0,0xffec94],moonlit_kapok:[2.77,.91,3,0xffffff],
  keramat_tree:[2.26,.95,0,0xffcf57],empyrean_fig:[2.61,1,0,0xfed27f],
};
export function growth(id) {
  if (habit[id]) return habit[id];
  if (/palm|coco/.test(id)) return [2.35,.88,0,0xdb973e];
  if (/trumpet|pink|sakura/.test(id)) return [2.18,.81,0,0xffcada];
  const s=seedOf(id);
  return [1.92+(s%11)/18,.71+(s%9)/45,s%5,[0xe56d39,0xe6c646,0xe89471,0xecc9ce][s%4]];
}
function bamboo(m,lod) {
  for (let i=0;i<5;i++) m.group(.19*Math.sin(i*2.5),0,.17*Math.cos(i*2.5),2.5*i,()=>{
    const p=.32+(i%3)*.042;
    m.frustum(0,p*2.5,0,.067,.042,5*p,0x72b34c,7);
    for (let j=1;j<=5;j++) {
      m.frustum(0,j*p-.02,0,.071,.059,.04,j%2?0xf3df94:0x317444,7);
      if (j<3 || lod&&j<5) continue;
      m.group(0,j*p,0,j*2.5,()=>{
        for (let k=-1;k<=1;k++) m.group(0,0,0,k*.77,()=>{
          m.quad([0,0,0],[.08,.13,.19],[0,.19+k*.11,.46],[-.075,.135,.17],k===0?0xa9d23e:0x499643);
        });
      });
    }
  },1,.12);
}
function palm(m,h,pal) {
  const y=h*.78;
  for (let i=0;i<8;i++)
    m.frustum(.08*Math.sin(i*.6),y*(i+.5)/8,0,.105-i*.004,.126-i*.004,y/8+.022,i%2?0xb3753c:0xd09458,8);
  for (let i=0;i<11;i++) m.group(-.074,y,0,i*2.4,()=>{
    const a=.24+.095*(i%3);
    m.quad([0,0,0],[.145,a,.411],[0,a+.022,.54],[-.14,a,.4],pal[i%2+2]);
    m.quad([-.142,a,.4],[0,a+.022,.54],[.145,a,.411],[0,a-.27,.98],pal[1+i%2]);
    if (i<4) m.ellipsoid(0,-.083,.105,.113,.15,.11,0xdc9642,7,5);
  });
}
function crown(m,x,y,z,r,h,pal,lod) {
  m.group(x,y,z,0,()=>{
    m.lathe([[-h*.84,0,0,pal[0]],[-h*.48,r*.92,r*.9,pal[1]],
      [.02,r,r,pal[2]],[h*.71,r*.72,r*.69,pal[3]],[h,0,0]],lod?5:8,true);
    if (lod) return;
    for (let i=0;i<4;i++) {
      const a=i*2.4;
      m.ellipsoid(r*.64*Math.sin(a),h*(.14+i*.12),r*.64*Math.cos(a),.43*r,.46*h,.41*r,pal[i%2+2],6,4);
    }
  });
}
export function grove(m,id,lod=false) {
  const [h,r,k,fruit]=growth(id);
  if (/bamboo|buluh/.test(id)) return bamboo(m,lod);
  if (/palm|coco/.test(id)) return palm(m,h,greens[k]);
  const pink=/trumpet|pink|sakura/.test(id);
  const pal=pink?[0x804562,0xc45a85,0xf18db4,0xffdda9]:exotic[id]||greens[k];
  const seed=seedOf(id),fork=h*.53, root=/mangrove|banyan|fig|kapok/.test(id);
  const bark=id==='gelam_tree'?0xe9c68d:seed%2?0x884733:0x75432e;
  const lean=id==='tembusu'?.23:.065;
  m.lathe([[0,.23,.19,0x552f33],[.13,.16,.165,bark],[fork*.52,.115,.118,bark,0,0,-lean],
    [fork,.084,.09,0xb77644,0,0,lean],[h*.8,.036,.036,bark]],9,true);
  for (let i=0;i<5;i++) {
    const a=i*TAU/5,c=Math.sin(a),s=Math.cos(a);
    m.rod(-lean*.45,.32+(root?.38:0),0,c*(root?.43:.32),.02,s*(root?.43:.32),root?.06:.052,bark,5);
  }
  if (/yew|pine|fir_|spruce|christmas/.test(id)) {
    for (let i=0;i<3;i++)
      m.frustum(0,.97+i*.47,0,r*(1-i*.228),i===2?0:r*.21,.93,pal[i+1],10);
    return;
  }
  const hanging=/willow|banyan|fig/.test(id);
  const layers=id==='rain_tree'||id==='tembusu'?.155:.211;
  const count=4+seed%3;
  for (let i=0;i<count;i++) {
    const a=i*TAU/count,x=r*.55*Math.sin(a),z=r*.55*Math.cos(a);
    const y=h*(.685+.046*(i%3));
    m.rod(-lean*.52,fork*.73,0,x,y,z,.066,bark,6);
    crown(m,x,y,z,r*.526,h*layers*.83,pal,lod);
    if (hanging) for (let j=0;j<(lod?1:3);j++) {
      const b=a+j*.24-.24;
      const u=Math.sin(b)*r*.85,v=Math.cos(b)*r*.85;
      const d=y*.38+.13*((i+j)%3);
      m.frustum(u,y-d/2,v,.017,id==='willow'?.114:.044,d,id==='willow'?pal[j]:bark,5);
    }
    if (fruit&&!lod) for (let j=0;j<3;j++) {
      const b=a+j*.31-.28;
      m.ellipsoid(Math.sin(b)*r*.943,y+.16*Math.cos(i+j),Math.cos(b)*r*.943,
        .079,.088,.08,j===0?pal[3]:fruit,6,4);
    }
  }
  crown(m,lean*.6,h*(1-layers),0,r*.614,h*layers,pal,lod);
}

export function outcrop(m,o,lod) {
  const id=o.objId,seed=seedOf(id);
  const clay=/clay|ochre/.test(id),spark=/gem|rune|crystal|quartz|star|rift|void|jade|moon/.test(id);
  const base=clay?0xac633e:seed%2?0x727589:0x696577;
  const ore=pigment(o.def.ore||o.def.color,0xe3ac54);
  for (let i=0;i<4;i++) {
    const a=2.4*i,r=i?.332:0;
    m.group(Math.sin(a)*r,0,Math.cos(a)*r,a,()=>{
      const h=o.depleted?.16:i===0?.622:(.24+.06*i);
      const w=i===0?.413:.268;
      m.lathe([[0,w*.86,w,0x47394f],[h*.62,w,w*.86,base],
        [h*.9,w*.67,w*.74,clay?0xc77e41:0x9997a3],[h,w*.39,w*.39,base],[h,0,0]],5);
      if (o.depleted) return;
      if (spark) {
        m.group(0,h*.665,0,0,()=>{
          m.lathe([[0,.091,.112,ore],[.318,.132,.096,0xbcebe8],[.48,0,0]],5);
        },i?.7:1,i?.42:-.11);
      } else {
        for (let j=0;j<(lod?1:3);j++)
          m.ellipsoid((j-1)*.124,h*(j===1?.91:.71),w*(j===1?.48:.68),.12,.098,.075,ore,5,3);
      }
    });
  }
}

export function shoal(m,o,t) {
  for (let i=0;i<3;i++) {
    const a=t*1.34+i*2.09;
    m.group(Math.sin(a)*.294,.028+.019*Math.sin(a*3),Math.cos(a)*.294,a+1.571,()=>{
      const color=[0x1c6d89,0x32b1b8,0xff9964][(seedOf(o.objId)+i)%3];
      m.ellipsoid(0,0,0,.062,.061,.136,color,7,4);
      m.tri([0,0,-.095],[.068,.03,-.193],[-.052,.015,-.191],color);
      m.ellipsoid(-.047,.03,.058,.017,.016,.016,0x1f3544,4,3);
    });
  }
  for (let i=0;i<2;i++) {
    const u=(t*.58+i*.5)%1,r=.12+u*.433;
    for (let j=0;j<12;j++) {
      if (j===4||j===10) continue;
      const a=j*TAU/12;
      m.rod(Math.sin(a)*r,.01,Math.cos(a)*r,Math.sin(a+.51)*r,.01,Math.cos(a+.51)*r,.024*(1-u)+.005,0xc4f9ed,4);
    }
  }
}

export function growthKey(o) {
  if (o.art?.includes('palm')) return 'palm';
  if (o.objId.includes('trumpet')) return o.objId;
  return o.def.borrow||o.objId;
}
