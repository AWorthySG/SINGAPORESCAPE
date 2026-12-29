import {sides,pearl,gold,shade} from '../creatures/shapes.js';
import {vane,vaneTip} from '../creatures/vanes.js';

// Lateral set of the muzzle, elevation, yaw, pitch and lift at the tail.
// The last third of a strike gathers onto the attack axis. The resting
// bias belongs to the animal rather than the simulation's facing angle.
const coils={
  ancient_naga:        [ .064,.122,-.041,-.124,.197],
  pepper_vine_snake:   [ .134,.086, .147,-.207,.397],
  cloudscale_viper:    [-.106,.024,-.167,-.044,.153],
  shore_pit_viper:     [ .163,-.08, .206, .081,.031],
  spitting_cobra:      [-.117,.041,-.231,-.116,.146],
  cinnamon_kukri:      [ .275,.014, .183, .023,.581],
  sunlit_bronzeback:   [-.178,.097,-.265,-.216,.027],
  paradise_tree_snake: [-.161,-.05,-.205,-.109,.092],
  banded_krait:        [ .112,-.08, .171, .048,.014],
  ember_thread:        [ .166,.023, .114,-.158,.488],
  porcelain_krait:     [-.136,.085,-.207,-.089,.069],
  oriental_whip_snake: [ .195,.104, .122,-.064,.371],
  reticulated_python:  [ .093,-.078,-.168, .048,.093],
  king_cobra:          [-.046,.075, .141,-.062,.029],
  sea_snake:           [ .128,-.02,-.218,-.009,.006],
};
const winding={
  young:[-.135,-.103,-.162,-.21,.26],wild:[.165,.069,.251,.073,.041],
  feral:[-.224,-.013,.052,.105,.188],elder:[.051,-.078,-.25,-.135,.103],
  dire:[.149,.104,-.319,.033,.295],ancient:[-.166,.186,-.145,-.19,.066],
  mythic:[-.248,.155,.332,.082,.589],primordial:[.039,-.042,.235,.026,.078],
  eternal:[.154,.201,.037,-.206,.077],celestial:[-.096,.023,-.22,-.038,.304],
  divine:[.135,.178,.052,-.101,.469],
};
// Footprint of a resting coil. Start from the neck and work outwards
// so shifts of the free tail cannot open a seam under the throat.
// Entries are extra radians, side reach, fore/aft spread, stack and lean.
const beds={
  young:     [ .361, .93,1.17,.013, .071],
  wild:      [-.582,1.21, .91,.083,-.116],
  feral:     [ .968,1.12,1.05,.037, .108],
  elder:     [-.957, .93,1.21,.127, .034],
  dire:      [1.423,1.19, .92,.087,-.074],
  mythic:    [-.119,1.04,1.17,.141,-.064],
  primordial:[1.717,1.18, .94,.041, .139],
  eternal:   [-.804,1.09,1.17,.113,-.087],
  celestial: [ .327,1.19, .96,.063, .146],
  divine:    [1.23, .93,1.09,.182, .046],
};
function footprint(p){
  const {stage,habitat}=p.form||{};
  const [arc,w,d,h,lean]=beds[stage]||[0,1,1,0,0];
  const king=p.key==='king_cobra',sea=p.key==='sea_snake';
  const pinch=stage==='young'||stage==='feral'||stage==='elder'||stage==='eternal';
  const radius=sea?1.169:king?.978:1;
  let turn=arc+(sea?-1.143:king?.171:0);
  let width=w*radius,depth=d,tilt=lean;
  if(habitat){
    // Flatter spread for shoreline hunters. A heavy python rests its
    // forebody over the previous loop and trails a longer exposed tip.
    const broad=(habitat==='dusky')!==pinch;
    turn+=(broad?-1.614:1.484);
    width*=broad?1.284:.874;
    depth*=broad?.848:1.276;
    tilt+=(broad?-.216:.239);
  }
  return {turn:Math.max(-2.384,Math.min(2.885,turn)),width,depth,tilt,
    stack:h*.547+(sea?-.007:king?.015:habitat?.079:.049)};
}
export function posture(p){
  const {stage,habitat}=p.form||{};
  const [x,h,a,b,l]=coils[p.key]||[0,0,0,0,0];
  const [dx,y,da,db,w]=winding[stage]||[0,0,0,0,0];
  const pale=habitat==='pale',russet=habitat==='russet';
  const align=1-p.hit*.914;
  const rings=p.key==='banded_krait',vip=p.key==='shore_pit_viper';
  const dune=vip&&stage==='ancient'&&habitat;
  const tail=dune?.526:habitat&&rings?(russet?.546:pale?.003:.271):habitat&&vip?(russet?.238:pale?.036:.351):habitat?.121:0;
  return {bed:footprint(p),x:.287*Math.tanh((x+dx+(dune?-.246:pale?.104:habitat?-.111:0))/.287)*align,
    h:(h+y+(dune?.153:0)+(pale?.094:habitat?-.067:0))*(1-.74*p.hit),
    yaw:(a+da+(pale||russet?.24:habitat?-.208:0))*align,pitch:(b+db)*align,
    lift:l+w+tail,sway:habitat||p.key==='cinnamon_kukri'?-1:1};
}

// Model the bright end of a tail as a real continuation of the outer
// loop. All the skin layers (including the belly) follow the lifted tip.
export function tailCurl(f,post){
  if(f>=.241)return 0;
  const u=1-f/.241;
  return u*u*(3-2*u)*post.lift;
}
export function crownTail(m,p,path,c,k){
  const {stage,habitat}=p.form||{};
  const fire=p.key==='ember_thread',vine=p.key==='pepper_vine_snake';
  const sea=p.key==='sea_snake',sun=stage==='celestial'||stage==='divine';
  if(!fire&&!vine&&!sun&&!habitat)return;
  const [x,y,z]=path[sea?2:1],flutter=.051*Math.sin(p.t*3.7);
  if(fire||sun||sea){
    const hue=fire?0xff4626:sun?gold:c;
    for(let i=-1;i<=1;i++)vaneTip(m,[x,y,z],[x+i*.057,y+.111,z-.063],
      [x+i*.146+flutter,y+.261-.102*i*i,z-.036],[.041,.004,.009],
      i?k:hue,i?hue:pearl);
  }else if(vine){
    for(const d of sides)vaneTip(m,[x,y,z],[x+d*.106,y+.067,z-.046],
      [x+d*.178,y+.154+flutter,z-.099],[.041,-.058*d,0],0x82bb28,0x446918);
    for(let i=0;i<3;i++)m.ellipsoid(x+.042*(i-1),y+.034+(i%2)*.056,z+.026,.043,.049,.042,0xc92a1d,7,5);
  }else{
    const r=habitat==='pale'?.056:.043;
    const dx=(habitat==='russet'?.13:-.127);
    m.curve([[x,y,z,r,c],[x+dx*.35,y+.064,z-.056,.883*r,k],
      [x+dx,y+.111,z-.092,.397*r,k],[x+dx*1.21,y+.158,z-.101,.002,c]],7);
  }
}

export function cheekFans(m,p,c,k){
  const cloud=p.key==='cloudscale_viper',pot=p.key==='porcelain_krait';
  const fire=p.key==='ember_thread',tree=p.key==='paradise_tree_snake';
  if(!cloud&&!pot&&!fire&&!tree)return;
  for(const d of sides){
    if(pot||cloud){
      // Thin, overlapping lobes in the same arrangement as the cloud
      // and cobalt rosettes in the illustrated scale pattern.
      const n=cloud?4:3;
      for(let j=0;j<n;j++){
        const s=j/(n-1);
        const h=.143-s*.204,w=cloud?.163:.128;
        const tint=pot?0x77aaea:0x8ae6bc;
        const base=[d*.067,.042-s*.065,.016],centre=[d*.134,h*.719,-.059-.032*s];
        const tip=[d*(.111+w*Math.sin((.158+.72*s)*Math.PI)),h,-.179-.069*s];
        const width=[d*(.041-.077*s),-.041,.023];
        vaneTip(m,base,centre,tip,width,j%2?tint:k,pot?c:0x176854);
        if(!m.coarse)m.curve([[...base,.008,c],[centre[0],centre[1]+.004,centre[2]+.011,.007,k],[...tip,.001,tint]],5);
      }
    }else if(fire){
      for(let j=0;j<3;j++)vaneTip(m,[d*.073,.036-j*.032,.019],
        [d*(.124+.04*j),.135-j*.079,-.089],
        [d*(.172+.037*j),.239-.086*j,-.194+.046*Math.sin(p.t*4.1+j)],
        [.039*d,-.013,.003],j%2?gold:k,0xe83e16);
    }else{
      for(let j=0;j<3;j++){
        const r=.142-.074*j;
        vaneTip(m,[.067*d,.033-j*.029,-.021],[.158*d,r*.475,-.104],
          [d*(.219+.048*(j%2)),r-.034,-.217],[d*(.036-.028*j),-.043,.012],j%2?k:c,0x51791f);
      }
    }
  }
}
