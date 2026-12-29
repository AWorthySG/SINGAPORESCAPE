import { Mesh } from '../../preview-3d/mesh.js';
import { anatomyAnchors } from '../bosses/joints.js';

// Bones keep their attack timing and parent transforms. The five sections
// run from the ground to the crown on upright rigs and from the rump to
// the muzzle on horizontal rigs. Numbers are percentage changes to the
// section widths, depths and four intervening lengths, respectively.
const stages={
  young:      [[  0, -9,-20, 12,  9],[ -9,-14,-16,  5, -6],[-24,-23,-13, -4]],
  wild:       [[  6, -8,  8, -6,  4],[  5, -4, 14, -5,-11],[  7, 10, -4,  2]],
  feral:      [[ 13,-15, 16, -4,-12],[ -6,  5, 17, 12,-12],[  6,  2, 14,-12]],
  elder:      [[  4, 18, 19,  5, -4],[ 14, 11, 23,  7,  6],[ -9, -6,  2, 15]],
  dire:       [[  2,  7, 27, 17,-13],[ -1, 14, 18,  6, 11],[  7,  2,  4, 14]],
  ancient:    [[ 12, 21,  4, 19, 13],[  5, 16,  8, 16,  5],[ -7, -5, 14, 11]],
  mythic:     [[  9,-11, 10, -9, -3],[  6, -9,  2, -9, 16],[ 12,  3, 10, 12]],
  primordial: [[ 18,  7, 23,  7, 22],[ 11, 23,  9, 22, 16],[ -7,  7,  4,  7]],
  eternal:    [[ -3,-15,  6,  6, 18],[  5,-10,  2, 18,  4],[  6, 15,  2, 17]],
  celestial:  [[ 18, -4, 16,-12,  6],[ 11,  1, 16, -7, -4],[ 12,  2, 15,  7]],
  divine:     [[  8, 10, 24,  6, 17],[  9, 10, 16, 16,  7],[  3, 12, 10, 11]],
  transit:    [[  6, -7, -8,  7, 12],[ -8,-11,  2,  7, 10],[-14, -4, -1, -8]],
};
// A quick-striking Dusky form has a pinched waist and a deeper chest.
// The heavy Pale guard plants a wider stance. Russets reach further.
const habitats={
  dusky: [[ -6,-13,  4, -8,-13],[  5, -6, 12, -8,  4],[  7,  6, -6,  4]],
  pale:  [[ 15, 17, 12,  6, -4],[  8, 13, 11,  4, 12],[-12, -5, -4,  4]],
  russet:[[  3, -8, -6, 11,  7],[ -6, -2, -8, 11, -4],[  5, 10,  6, -3]],
  local: [[ -3,  4, 14, -8,  0],[ -4, -7,  2, -7, 10],[  6,  3, -8,  7]],
  lair:  [[  8,  2, 15, -6, 10],[ 11, -5,  7, 14,  7],[ -5,  4,  7,  3]],
};
const stagesByName=Object.keys(stages);
const waters=new Set('reef_shark pink_dolphin dugong toman_snakehead archerfish wild_arowana todak cloud_koi mudskipper estuarine_stingray void_eel'.split(' '));
const ground=new Set(('wild_boar rat stray_dog wild_dog civet smooth_otter pangolin malayan_porcupine malayan_tapir '+
  'water_buffalo coney_island_cow dairy_goat kancil sambar_deer celestial_qilin clouded_leopard tiger_cub black_panther '+
  'monitor_lizard komodo_dragon sea_turtle saltwater_crocodile changeable_lizard mangrove_terrapin hawksbill_turtle '+
  'forest_drake storm_drake rift_wyvern giant_crab kelong_crab mud_crab fiddler_crab horseshoe_crab jungle_spider tarantula '+
  'coconut_crab ghost_crab hermit_crab excavator_crab sand_scorpion forest_scorpion weaver_ant kopitiam_cockroach '+
  'bullfrog colugo binturong sugarcane_chafer tunnel_centipede mud_lobster').split(' '));

// Relative values for length of appendages, crest/fan spread, mantle depth
// and the number of secondary rays. Each rig maps these to its own anatomy.
const traits={
  young:[.74,.69,.84,2],wild:[1.14,.96,1.08,4],feral:[1.27,1.08,.79,3],
  elder:[.93,1.16,1.42,6],dire:[1.19,1.34,1.18,5],ancient:[1.42,1.15,1.51,7],
  mythic:[1.37,1.43,.92,5],primordial:[1.07,1.26,1.62,8],eternal:[1.57,1.04,1.17,6],
  celestial:[1.26,1.51,1.22,7],divine:[1.49,1.39,1.53,9],transit:[.91,1.26,.87,3],
};
const regional={
  dusky:[1.18,.88,.92,1],pale:[.87,1.17,1.22,2],russet:[1.12,1.08,1.07,0],
  local:[1.08,1.15,.87,1],lair:[1.18,1.11,1.23,1],
};

export function growth(id,def,rig){
  const lair=!!(def.boss||def.worldBoss)&&!!def.fieldParent;
  const lineage=def.family||def.fieldParent||id;
  const parent=def.fieldParent||id;
  const root=parent.slice(0,parent.indexOf('_'));
  const stage=!lair&&parent!==lineage&&Object.hasOwn(stages,root)?root:'';
  const habitat=lair?'lair':!def.fieldParent?'':!def.fieldTint?'local':
    def.fieldTint.includes('sepia')?'russet':def.fieldTint.includes('128deg')?'pale':'dusky';
  const [reach,fan,mane,rays]=traits[stage]||[1,1,1,3];
  const [r,f,m,n]=regional[habitat]||[1,1,1,0];
  const form={id,lineage,stage,habitat,lair,rank:stagesByName.indexOf(stage)+1,
    stock:stage?lineage:parent,reach:reach*r,fan:fan*f,mane:mane*m,rays:rays+n};
  if(!stage&&!habitat)return form;
  const a=stages[stage],b=habitats[habitat];
  const flat=waters.has(lineage)||ground.has(lineage);
  const blend=(j,i)=>1+.01*((a?.[j][i]||0)+(b?.[j][i]||0)*(stage?.86:1));
  // A flat animal grows along its spine. Lengthen the face of an
  // adult and deepen the brisket without lifting the feet off the soil.
  const width=[],depth=[],lengths=[];
  for(let i=0;i<5;i++){
    width.push(blend(0,i));
    depth.push(blend(1,i));
    if(i<4)lengths.push(blend(2,i));
  }
  if(id==='wildform_elder_hantu_kum_kum'){
    // The lantern hangs well outside the shawl. A taper through it
    // would shear its straight brass ribs when the cane swings.
    width.fill(1.014,1);
    depth.fill(1.023,1);
    lengths.fill(1.022,1);
  }
  if(flat&&stage==='young'){
    width[0]=.79;width[3]+=.051;
    depth[3]+=.147;depth[4]+=.128;
    lengths[3]=.768;
  }
  const span=flat?(waters.has(lineage)?1.036:1.113):rig.h;
  const start=flat?-.47*span:0;
  const step=span*.25;
  const seams=[0];for(const len of lengths)seams.push(seams.at(-1)+len*step);
  const pivot=flat?-start:0;
  const i=Math.floor(pivot/step);
  const shift=seams[i]+(pivot-i*step)*lengths[i];
  form.sections={flat,width,depth,lengths,start,step,seams,shift};
  return form;
}

// A sweep through the section planes. The first derivatives also adjust
// the inverse-transposed normals so the coat follows the changed anatomy.
// Heights remain a continuous function at the joints and at the ground.
function fit(data,end,sections){
  const {flat,width,depth,lengths,start,step,seams,shift}=sections;
  const axis=flat?2:1,b=flat?1:2,inv=1/step;
  for(let i=0;i<end;i+=9){
    const s=(data[i+axis]-start)*inv,j=Math.max(0,Math.min(3,Math.floor(s)));
    const t=Math.max(0,Math.min(1,s-j)),curve=t*t*(3-2*t);
    const dx=width[j+1]-width[j],dz=depth[j+1]-depth[j];
    const w=width[j]+dx*curve,d=depth[j]+dz*curve;
    const x=data[i],z=data[i+b],nx=data[i+3]/w,nz=data[i+b+3]/d;
    data[i]=x*w;data[i+b]=z*d;
    data[i+axis]=seams[j]+step*(s-j)*lengths[j]-shift;
    data[i+3]=nx;data[i+b+3]=nz;
    data[i+axis+3]=(data[i+axis+3]-(nx*x*dx+nz*z*dz)*6*t*(1-t)*inv)/lengths[j];
  }
}

// A transient local mesh makes the exact same shape available to both
// the baked crowd and the posed actor. Never mutate retained rigid parts.
let scratch;
export function sculpt(m,p,body,form){
  const q={...p,form};
  if(!form.sections){
    if(!m.coarse)return body.draw(m,q);
    const previous=m.fauna;
    m.fauna=true;
    try{return body.draw(m,q);}
    finally{m.fauna=previous;}
  }
  const local=scratch??=new Mesh();
  local.reset();
  local.coarse=m.coarse;
  local.fauna=true;
  local.paint=m.paint;
  local.material=m.material;
  local.swatches=m.swatches;
  body.draw(local,q);
  fit(local.data,local.count*9,form.sections);
  const a=m.mat;
  // A champion can use the fallback claws or eyes. Place those in the
  // source rig too, before the sweep lengthens the spine and widens its
  // head. Transform two rim points with the centre to fit the reticle.
  if(p.parts)anatomyAnchors(local,q,body.w,body.h);
  if(p.parts)for(const mark of p.parts.marks){
    const point=mark?.point;
    if(!point||(!mark.visible&&!p.parts.inspect))continue;
    const v=[point.x,point.y,point.z,0,0,0,0,0,0,
      point.x+point.rx,point.y,point.z,0,0,0,0,0,0,
      point.x,point.y+point.ry,point.z,0,0,0,0,0,0];
    fit(v,v.length,form.sections);
    const [x,y,z]=v,size=Math.hypot(a[0],a[1],a[2]);
    point.x=x*a[0]+y*a[3]+z*a[6]+a[9];
    point.y=x*a[1]+y*a[4]+z*a[7]+a[10];
    point.z=x*a[2]+y*a[5]+z*a[8]+a[11];
    point.rx=(v[9]-x)*size;point.ry=(v[19]-y)*size;
  }
  m.append(local.modelView);
}
