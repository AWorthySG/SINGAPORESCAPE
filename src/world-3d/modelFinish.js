import {finish as f, tailoring} from '../preview-3d/surfaces.js';

// These are properties of a model, never of a monster's elemental weakness.
// A field tint or lair repaint must not turn fur into a reflective shell.
const handled=new Map();
const creatures=[
  [f.metal,/clockwork|crane_colossus|drydock|brass|magnet|cable_devourer|bauxite_guard|iron_rain|rail|steel|automaton|machine|drone|sentinel|robot/],
  [f.stone,/quarry|golem|granite|slag|cinder|effigy|kelpie_rock|rock_|boulder|obsidian|kiln|titan/],
  [f.wood,/banyan|tembusu|tree_|strangler_fig|tualang|meranti|rattan_matron|bellroot|root_|supertree/],
  [f.leaf,/plant_|orchid|bloom|rafflesia|durian|leaf|mangosteen|pitcher|mushroom|vine/],
  [f.feather,/garuda|fenghuang|kite|hornbill|bird|owl|argus|gagak|kenyalang|needlewing|rooster|chick|heron|duck|pigeon|fowl|flamingo|myna|koel|kingfisher|eagle|lorikeet|tern_|_tern$|parrot|dove|hawk|sparrow|falcon|peacock|peafowl|swallow|crane|goose|sunbird|raven|crow|phoenix|moth|butterfly|wing/],
  [f.scale,/fish|gavial|biawak|buaya|wyrm|krait|snake|viper|arowana|lizard|gecko|dragon|drake|naga|basilisk|serpent|terrapin|merlion|pangolin|hydra|iguana|monitor|crocodile|turtle|tortoise|coil|barracuda|carp|toman|todak|shark|leviathan|koi|megalodon/],
  [f.horn,/crab|ketam|lobster|insect|beetle|roach|ant_|spider|scorpion|wasp|pincer|mantis|grasshopper|centipede|cicada|shell/],
  [f.wet,/ink_emperor|toad|otter|frog|water_|dew|slime|kraken|squid|jelly|glow|prawn|shrimp|slug|worm|dugong|whale|dolphin|ghost|hantu|siren|spirit|splash|salamander/],
  [f.crystal,/crystal|mirror|prism|glass|gem_|sapphire|shard/],
  [f.cloth,/wraith|queen|lord|demon|pirate|bandit|admiral|keeper|ferryman|goblin|warrior|astronom|archivist|assassin|watch_|guide|weaver|knight|captain|oracle|sultan|sorcer|revenant|drummer|djinn|duchess|hunter|merchant/],
];
export function animalFinish(model,key) {
  if(model.material)return model.material;
  if(!handled.has(key))handled.set(key,creatures.find(([,re])=>re.test(key))?.[0]||f.fur);
  return handled.get(key);
}
export const animalTrim=new Map([[0xffbb43,f.metal],[0xffbd32,f.metal],[0xffed95,f.metal],
  [0x985849,f.wet],[0xfffef0,f.wet],[0xfc9289,f.skin],[0xffebca,f.horn]]);

const supplies={
  metal:'coins bar nails gadget parts tool seal camp pinnacle ornament',
  wood:'log board furniture carved decoy bark',
  paper:'card fold kite sheet scroll',
  leather:'repair casket',
  leaf:'weed orchid durian bait wild seed pantry harvest joint catchmeal dish sweet dessert',
  wet:'dive lure resin brew',
  cloth:'thread gift',
  stone:'ore ash relic tile antique find bossrelic reclaimed',
  crystal:'bulb bottle glass beads cut crystal',
  horn:'pearl shell pottery coral',
};
const kinds=new Map(Object.entries(supplies).flatMap(([name,ids])=>ids.split(' ').map(id=>[id,f[name]])));
export function kitFinish(eq,p){
  if(p?.tome||p?.quiver||p?.box)return f.leather;
  if(eq.slot==='ring'||eq.slot==='amulet')return f.metal;
  if(eq.slot==='cape'||eq.family==='robes'||eq.family==='dancewear')return f.cloth;
  if(eq.slot==='weapon'){
    if(/bow|staff|wand|rod|pole|stick|club/.test(eq.weaponType))return f.wood;
    if(/whip|gloves|bag|book/.test(eq.weaponType))return f.leather;
    if(/fan|umbrella/.test(eq.weaponType))return f.cloth;
    return f.metal;
  }
  if(eq.family==='leather'||eq.family==='hide'||/leather|boots|hood|gloves|hide/.test(p?.base))return f.leather;
  return eq.family==='plate'||/helm|plate|armour|guard|leg|chain|shield|sallet|mail|boots/.test(p?.base)?f.metal:f.cloth;
}
export function finishItem(m,item,id,p,kind){
  m.material=item.equip?kitFinish(item.equip,p):item.roundKind?f.metal:kinds.get(kind)||f.matte;
  const palette=m.swatches=new Map(tailoring);
  if(p){
    palette.set(p.c,m.material);palette.set(p.edge,f.metal);palette.set(p.gem,f.crystal);
  }
}
