// The paint and the finish are independent. A gold-coloured tunic is still
// cloth, a painted steel breastplate still reflects the sky. Keep these ids
// stable in paint.js and in the software album's lighting.
export const finish = Object.freeze({
  skin:1, cloth:2, leather:3, metal:4, wood:5, fur:6, feather:7, scale:8,
  wet:9, crystal:10, horn:11, stone:12, leaf:13, paper:14, matte:15, hair:16,
  render:17, glazing:18, tile:19, zinc:20, masonry:21, timber:22, bark:23,
  foliage:24, mineral:25, bronze:26, cane:27, earth:28, glaze:29, pool:30,
});

// One flag above the five-bit material index. A lit pane and an unlit
// pane still share the same glass, UV projection and daylight response.
export const illuminated=Object.freeze({
  lantern:32+finish.cloth, fire:32+finish.earth, window:32+finish.glazing, lamp:32+finish.crystal, strip:32+finish.glaze, sign:32+finish.matte
});

// The printed face and the ivory body have their own soft light response.
// Mittens use the same enamel even when the sleeves use fabric or leather.
export const enamel=Object.freeze({ivory:64+finish.skin,ink:64+finish.matte});

// A separate range for animals. The low bits keep the original relief map.
// An eye explicitly drawn with finish.wet keeps its cornea highlight, even
// when the hide of the animal is wet too. All codes fit a normalised byte
// below 0.5, so stationary and animated figures use the same materials.
const wild=new Map([finish.fur,finish.feather,finish.scale,finish.horn,finish.wet]
  .map(kind=>[kind,96+kind]));
export const animalCoat=kind=>wild.get(kind)??kind;
// A jelly body shares the smooth relief of crystal. Its eyes still have
// independent wet highlights and the bud uses the leaf finish.
export const gel=96+finish.crystal;
// Strand geometry already carries its own taper. A full-width silhouette
// would turn a cat's whiskers and a moth's antennae into stiff rods.
export const bristle=96+finish.hair;

// Keep the colour of a suit or boot when it is placed on a character,
// while giving its fibres, oiled leather and brushed edges a softer
// response to light. The same brass on a building stays independent.
// The low bits retain the original relief swatch. Slot 64 uses skin
// so it can share its normal map with ivory at 65. Moulded safety shells
// borrow the faint crystal relief, with a broader satin highlight.
export const costumeFinish=Object.freeze({
  skin:64, cloth:66, leather:67, metal:68, wood:69, eyes:73, shell:74, hair:80
});
const worn=new Map([
  [finish.skin,costumeFinish.skin],[finish.cloth,costumeFinish.cloth],
  [finish.leather,costumeFinish.leather],[finish.metal,costumeFinish.metal],
  [finish.wood,costumeFinish.wood],[finish.hair,costumeFinish.hair],
]);
const dyeBooks=new WeakMap();
function dyes(swatches) {
  if(!swatches)return null;
  let book=dyeBooks.get(swatches);
  if(!book){
    book=new Map();
    for(const [c,kind] of swatches)book.set(c,worn.get(kind)??kind);
    dyeBooks.set(swatches,book);
  }
  return book;
}
export function actorSurface(m,kind,draw,swatches=null) {
  const old=m.tailored;
  m.tailored=true;
  try{return surface(m,kind,draw,swatches);}
  finally{m.tailored=old;}
}

// All the drawing callbacks, including rigid parts inside an animated pose,
// use the same mesh. Restore the parent's finish when a detail is complete.
export function surface(m,kind,draw,swatches=null) {
  const old=m.material, palette=m.swatches;
  m.material=m.tailored?(worn.get(kind)??kind):old>=96&&kind!==finish.wet?animalCoat(kind):kind;
  m.swatches=m.tailored?dyes(swatches):swatches;
  try { return draw(); }
  finally { m.material=old; m.swatches=palette; }
}

// These are named pigments in models/figure, applied only to the character
// and kit palettes. Lair and animal colours have their own assignments.
export const tailoring=new Map([
  [0x211b32,finish.matte],[0xffedc2,finish.skin],[0x733627,finish.leather],
  [0xad592c,finish.metal],[0xffbd32,finish.metal],[0xffed95,finish.metal],
  [0x577299,finish.metal],[0xc7dcf0,finish.metal],
]);
const clamp=n=>n<0?0:n>1023?1023:n|0;
// Preserve local coordinates before the joint, pose and camera transforms.
// One 32-bit word per vertex, only on meshes which carry a finish.
export function grain(tag,x,y,z){
  const kind=tag&31;
  // Sloped roofing uses its plan projection. Vertical joinery uses height,
  // so mortar lines and horizontal highlights meet around the corners.
  const roof=kind===19||kind===20||kind===28||kind===30;
  const wall=kind===18||kind>=21&&kind<=23||kind===27;
  const u=roof?x:wall?x+.89*z:x+.547*z,v=roof?z:wall?y:y-.379*z;
  return tag | (clamp(512.5+u*144)<<8) | (clamp(512.5+v*144)<<18);
}

// Move the packed finish to the GPU without using an extra vertex attribute
// (all eight WebGL 1 slots are used for moving crowds). Each paint channel
// lives in [0,1], so even integers carry local UV and type exactly. Decoded
// in high precision in the vertex shader, before interpolation. The original
// colours stay available for changes of light, poses and the software path.
// Only one scratch upload is live at a time. bufferData copies synchronously.
let stream=new Float32Array(0);
export function paintedStream(m,final=false) {
  if(!m.marked||m.uploadReady)return m.buffer;
  // Animated batches are discarded after their last upload. Pack their
  // finish in place to avoid retaining and copying a second full mesh.
  // Reusable models and previews must keep the original paint channels.
  let out;
  if(final){
    out=m.buffer;
    m.uploadReady=true;
  }else{
    const length=m.count*9;
    if(stream.length<length)stream=new Float32Array(Math.ceil(length/65536)*65536);
    out=stream.subarray(0,length);
    out.set(m.buffer);
  }
  const tags=m.surfaces;
  for(let v=0,i=6;v<m.count;v++,i+=9){
    const tag=tags[v];
    if(!tag)continue;
    out[i]+=2*((tag>>>8)&1023);
    out[i+1]+=2*(tag>>>18);
    out[i+2]+=2*(tag&255);
  }
  return out;
}

const finishes=new WeakMap();
export function piece(m,p,kind,draw) {
  if(!p||typeof p!=='object')return surface(m,kind,draw,tailoring);
  let swatch=finishes.get(p);
  if(!swatch){
    swatch=new Map(tailoring);
    if(p.edge!=null)swatch.set(p.edge,finish.metal);
    if(p.gem!=null)swatch.set(p.gem,finish.crystal);
    finishes.set(p,swatch);
  }
  return surface(m,kind,draw,swatch);
}
export const garment=p=>p?.family==='plate'?finish.metal:
  p?.family==='leather'||p?.family==='hide'?finish.leather:finish.cloth;
