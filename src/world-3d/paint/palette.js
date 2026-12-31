// Resolve the old illustrator's palette once per material, never per vertex.
// A soft lower wash keeps an egg-shaped cheek or a curved shell dimensional
// even under the nearly overhead world camera. Ink and catchlights stay crisp.
// A temporary outfit or a previous country's dye set should not pin its
// colour tables after the last reference to those swatches is gone.
const library=new WeakMap();
let nextWash=0;
const channel=n=>Math.min(255,Math.max(0,Math.round(n)));
const pack=(r,g,b)=>channel(r)<<16|channel(g)<<8|channel(b);
const rgb=code=>[code>>16,code>>8&255,code&255];
function wash(col,stops,tint) {
  let [r,g,b]=rgb(col);
  const high=Math.max(r,g,b),low=Math.min(r,g,b);
  if(high<72||low>221||col===0x985849||col===0xfc9289) return null;
  if (high-low>15) {
    let nearest=12500,match;
    const lum=.267*r+.544*g+.189*b;
    for (const swatch of stops) {
      const [x,y,z]=swatch;
      const delta=.267*x+.544*y+.189*z-lum;
      const score=.97*delta*delta+.51*((x-y)-(r-g))**2+.46*((z-y)-(b-g))**2;
      if(score<nearest){match=swatch;nearest=score;}
    }
    if(match){
      const k=.59*(1-nearest/15400);
      r+=(match[0]-r)*k;
      g+=(match[1]-g)*k;
      b+=(match[2]-b)*k;
    }
    if (tint) [r,g,b]=tint(r,g,b);
  }
  const mid=pack(r,g,b);
  return {mid,low:pack(r*.765+5,g*.733+3,b*.846+9),
    light:pack(r*1.034+11,g*1.026+7,b*.988+6)};
}

// Additional field forms use CSS filters on the illustration. Apply the
// same hue, sepia and saturation transforms to their fur, scales and fins.
function fieldGrade(style){
  if (!style) return null;
  const value=(name,fallback)=>{
    const raw=style.split(name+'(')[1];
    return raw?parseFloat(raw)||0:fallback;
  };
  const angle=value('hue-rotate',0)*Math.PI/180;
  const a=Math.cos(angle),s=Math.sin(angle),sep=value('sepia',0);
  const sat=value('saturate',1),light=value('brightness',1);
  return (r,g,b)=>{
    const l=r*.213+g*.715+b*.072;
    const x=r-l,y=g-l,z=b-l;
    let R=l+x*a+z*s,G=l+y*a+(.143*r+.14*g-.283*b)*s,B=l+z*a-x*s;
    if(sep) {
      R+=(r*.393+g*.769+b*.189-R)*sep;
      G+=(r*.349+g*.686+b*.168-G)*sep;
      B+=(r*.272+g*.534+b*.131-B)*sep;
    }
    const grey=R*.213+G*.715+B*.072;
    return [R,G,B].map(c=>light*(grey+(c-grey)*sat));
  };
}
export function palette(swatches,style) {
  if (!swatches) return;
  let list=library.get(swatches);
  if(!list) library.set(swatches,list=new Map());
  if(list.has(style)) return list.get(style);
  const colours=new Map(),stops=swatches.map(rgb),tint=fieldGrade(style);
  const lookup=col=>{
    const use=colours.get(col);
    if(use!==undefined) return use;
    const tones=wash(col,stops,tint);
    // Some spells animate their colours continuously.
    if(colours.size<112) colours.set(col,tones);
    return tones;
  };
  lookup.id=++nextWash;
  list.set(style,lookup);
  return lookup;
}
// Regional dyes belong on the animal. Keep the original pigments on
// water, fire and other materials that need to read the same in any lair.
export function undyed(m,draw){
  const previous=m.paint;
  m.paint=null;
  try{return draw();}
  finally{m.paint=previous;}
}
export function painted(m,swatches,draw,style) {
  if(!swatches)return draw();
  const previous=m.paint;
  m.paint=palette(swatches,style);
  try{return draw();}
  finally{m.paint=previous;}
}
