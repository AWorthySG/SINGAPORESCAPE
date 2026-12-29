import {waterCrown} from './tidalGarden.js';
import {gills,poise,pineTail} from './hoods.js';
import {den,waterGarden,outcrop} from './grotto.js';
import {throat} from './belly.js';
import {skull,lowerJaw} from '../creatures/saurian.js';
import {vaneTip} from '../creatures/vanes.js';
import {cobraFrill,lotus} from './lotus.js';
import {scroll} from './brush.js';
import {joint,sides,shade,bead,rosette,blossom,leaf,gem,loop,cream,gleam,pink,gold,brass,ice} from './forms.js';
import {sculpture,coronet,tau} from './finish.js';
import {nest} from './nest.js';
const lawn=0xc1e733;

const species={
  reservoir_serpent:{lotus:1,belly:0xffef96},
  cable_devourer:{wire:1,belly:0xffe9cd},
  pepper_viper:{chilli:1,belly:0xfda339},
  my_jetty_serpent:{jade:1,belly:0xffd779},
  ubin_quarry_python:{rock:1,belly:0xfbd48a},
  casuarina_coil:{pine:1,belly:0xe2c46a},
  moonvine_empress:{moon:1,belly:0xffdeb8},
  krait_matriarch:{krait:1,belly:0xffe7ad},
  eclipse_hydra:{hydra:1,belly:0xd194cb},
};
function whisker(m,d,broken){
  const tip=broken?.265:.516;
  m.curve([[d*.116,-.003,.198,.017,gold],[d*.237,-.044,.181,.013,gleam],
    [d*tip,.02,.102,.01,0xffba75],[d*tip,.173,-.032,.005,gold],[d*(tip-.044),.19,-.018,.001,cream]],6);
}
function crest(m,p,s,hurt){
  const {c,k}=p;
  if(s.lotus)return p.form?.lair?waterCrown(m,hurt):lotus(m,hurt);
  if(s.moon){
    if(!hurt) {
      for(const d of sides)for(let j=0;j<3;j++){
        scroll(m,d*.143,.112-.068*j,-.012,d,.651,0xde9aed,cream,d*(.396-.264*j),d*.944);
      }
      blossom(m,0,.214,-.02,.163,0xe777df,gold,5);
      for(const d of sides){
        m.curve([[.108*d,.105,.039,.039,brass],[.171*d,.209,-.017,.032,gold],
          [.146*d,.247,-.081,.023,gleam],[.204*d,.276,-.204,.001,cream]],8);
        blossom(m,.219*d,.157,-.104,.097,pink);
      }
    }
    for(const d of sides)whisker(m,d,hurt);
    return;
  }
  if(s.jade&&!hurt){
    for(const d of sides){
      m.curve([[0,.131,.177,.019,gold],[d*.104,.15,.132,.018,brass],[d*.18,.14,.061,.021,gold],
        [d*.217,.173,0,.001,gleam]],6);
      gem(m,d*.109,.148,.141,.031,gold);
    }
  }else if(s.krait){
    m.group(0,.171,.01,0,()=>coronet(m,hurt?.079:.152,s.jade?0x179765:0xb70886));
  }else if(s.hydra){
    if(!hurt){
      for(const d of sides)m.curve([[d*.123,.099,-.04,.061,brass],[d*.206,.191,-.026,.061,k],
        [d*.213,.253,.047,.032,cream],[d*.171,.287,.091,.001,cream]],9);
      gem(m,0,.142,.119,.064,pink);
    }
  }else if(s.pine){
    for(let i=-6;i<=6;i++)m.group(0,.125,-.048,0,()=>{
      const h=hurt?.112:.311-.023*(i%2);
      m.curve([[0,0,0,.028,0x406426],[0,h*.474,-.061,.046,i%2?0x609824:0x89a726],
        [.01,h*.854,-.067,.02,lawn],[.031,h,-.032,.002,lawn]],7);
    },1,-.416,i*.28);
    if(!hurt)blossom(m,.201,.188,.001,.111,0x9156ba);
  }else if(s.wire) {
    m.group(0,.138,.142,0,()=>{
      m.block(0,0,0,.111,.111,.019,gold,.014);
      m.block(0,0,.017,.085,.085,.016,0x173987,.008);
      for(let i=0;i<4;i++){
        const pt=j=>[.039*(j<2?-1:1),.039*(j===0||j===3?-1:1),.023];
        m.tri(pt(i),pt((i+1)%4),[0,0,.054],i===1?ice:i===2?0x4b99ff:0x3255a7);
      }
    },1,-.49,.7854);
  }else if(s.rock) {
    if(p.form?.lair){
      if(!hurt)m.group(0,.026,0,0,()=>outcrop(m),1.27);
    }else rosette(m,0,.159,.019,.143,0xa9be37,7,.143);
  }else if(s.chilli){
    for(const d of sides){
      leaf(m,d*.192,.107,-.064,d*.47+2.974,.263,0x65972a,.162);
      if(hurt)continue;
      for(let j=0;j<6;j++){
        const x=d*(.201+.027*Math.cos(2.41*j)),y=.166-.031*j;
        m.ellipsoid(x,y,-.091+.036*Math.sin(2.41*j),.06,.064,.053,j%2===0?0xd63123:0x952022,9,6);
      }
    }
  }
}
function skullType(s){
  if(s.lotus)return 'lotus';
  if(s.hydra)return 'hydra';
  if(s.rock)return 'quartz';
  if(s.wire)return 'anode';
  if(s.krait)return 'krait';
  if(s.chilli)return 'viper';
  if(s.moon)return 'orchid';
  return s.jade?'cobra':'paradise';
}
function head(m,p,s){
  const {c,k}=p;
  const base=s.hydra?0xbd66b1:s.chilli?0xc93d26:s.rock?0xaa9478:s.wire?0x2e979b:c;
  if(s.hydra||s.wire||s.krait||s.jade||s.chilli||s.pine){
    for(const d of sides)if(p.form?.lair||!gills(m,s,p,d))cobraFrill(m,p,s,d);
  }
  skull(m,skullType(s),base,s.jade?gold:k,s.belly);
  for(const d of sides){
    if(s.hydra||s.jade||s.krait||s.chilli){
      const edge=s.chilli?0xf0831d:s.hydra?pink:gold;
      vaneTip(m,[d*.062,.086,.053],[d*.125,.087,.034],
        [d*.203,.097,-.081],[d*.024,.021,.024],shade(base,.831),edge);
    }
    if(p.form?.lair&&!(s.rock||s.lotus||s.krait||s.moon)){
      for(let i=0;i<3;i++){
        const y=.081-.047*i;
        vaneTip(m,[d*.071,y,.006],[d*.156,y+.032,-.087],
          [d*(.211-.022*i),y+.151-.056*i,-.229],[0,.051,.02],k,s.belly);
      }
    }
  }
}
function mouth(m,p,s,open,hurt){
  const jaw=s.hydra?.331+.669*open:s.lotus?open*.83:open;
  const fork=(s.wire?.219:s.krait?.078:.055)+.129*open+.052*p.beat;
  lowerJaw(m,skullType(s),p.c,s.belly,jaw,{broken:hurt,fork:s.lotus&&open<.177?0:fork});
}

// A curved spine from the coil to the skull. Blend bends away during
// extension so the head travels ahead of the shoulder on the same frame
// as the actual bite. The belly bands travel with the spine.
function neck(m,p,s,index){
  const {c,k,prep,t,beat}=p;
  const sc=s.hydra?.735:s.moon?.938:s.rock?1.177:s.lotus?1.097:s.wire?1.112:1;
  const speed=s.chilli?5.341:s.wire?4.139:s.lotus?2.87:3.44;
  const phase=Math.sin(t*speed+index*2.117);
  const aim=s.hydra?.54+.082*index:s.moon?.571:.54;
  const bite=Math.max(0,1-Math.abs(p.swing-aim)*(s.chilli?4.79:3.673))*(p.maim?.541:1);
  const pull=prep*(s.krait?.173:s.rock?.072:.132);
  const pose=poise(s,p,bite);
  const x=(pose?.[0]||0)+index*(s.hydra?.377:.339)+(s.wire?-.109:s.lotus?.041:0)+phase*(s.moon?.103:.044)+.026*p.step;
  const y=(pose?.[1]||0)+(s.moon?.978:s.lotus?.801:s.wire?.742:s.hydra?.986:.819)-.145*Math.abs(index)+.021*beat-.155*bite+.193*pull;
  const z=(pose?.[2]||0)+(s.lotus?.129:.052)+.022*phase+Math.abs(index)*.103-pull+bite*(s.rock?.299:s.chilli?.516:.406);
  const rows=[];
  const n=m.coarse?9:17;
  const lean=pose?pose[4]:s.moon?-.267:s.wire?.168:s.lotus?-.176:s.krait||s.rock?-.177:-.14;
  const rad=(s.lotus?.147:s.wire?.112:s.hydra?.141:s.krait?.118:s.rock?.158:s.moon?.109:.137)*sc;
  for(let i=0;i<=n;i++){
    const u=i/n;
    const bend=Math.sin(Math.PI*u);
    const lateral=s.lotus?(.218*Math.sin(5.68*u+.024))*(1-.65*bite):lean*(1-bite*.607)*Math.sin((u-.321)*4.82)+index*.039;
    const dx=x*(.237+.763*u)+lateral*bend;
    const dy=.233+(y-.233)*u;
    const dz=.051+(z-.051)*u+.083*Math.sin(6.283*u)-.096*bend;
    const r=rad*(1-.243*u+.086*Math.sin(u*7.51));
    const shadeBand=Math.floor(5.1*u)%2;
    const col=s.krait||s.chilli?(shadeBand?c:k):c;
    rows.push([dx,dy,dz,r,col]);
    if(s.rock&&i%3===1)for(const d of sides){
      const pigment=(i+d)%3?0x56423b:0xffdb81;
      m.ellipsoid(dx+d*r*.768,dy,dz-r*.244,.044,.045,.059,pigment,7,5);
    }
    if(!m.coarse&&s.moon&&i%3===1) {
      const d=i%2?-1:1;
      leaf(m,dx,dy,dz,d*1.954,.25,k,.433);
      blossom(m,dx+d*r,dy+.063,dz+.05,.079,0xf7aae2);
    }
  }
  throat(m,rows,s.belly);
  if(p.form?.lair&&s.lotus&&!p.arm)waterGarden(m,p,rows);
  const yaw=(pose?.[3]||0)+.076*phase-.207*bite+index*.211;
  const scale=s.wire?1.244:s.hydra?1.392:s.rock?1.296:s.krait?1.513:s.lotus?1.431:1.381;
  const id=p.form?.id??p.key;
  m.group(x,y,z,yaw,()=>{
    if(s.moon)joint(m,p,0,0,.092,.101,.139,chip=>{
      m.group(0,0,0,0,()=>sculpture(m,id+'/skull/'+p.c,q=>head(q,p,s)),scale);
      if(!chip)gem(m,0,.141,.098,.039,ice);
    });
    else m.group(0,0,0,0,()=>sculpture(m,id+'/skull/'+p.c,q=>head(q,p,s)),scale);
    const show=chip=>m.group(0,s.lotus?.004:-.021,-.038,0,()=>
      sculpture(m,id+'/crest/'+chip,q=>crest(q,p,s,chip)),s.lotus?.948:.934);
    if(s.lotus||s.rock||s.wire)show(p.arm);
    else if(!index)joint(m,p,2,0,.166,0,.12,show);
    else show(p.spent);
    const jaw=chip=>m.group(0,0,0,0,()=>mouth(m,p,s,bite,chip),scale);
    if(!index&&!s.moon)joint(m,p,1,.073,-.079-.044*bite,.221*scale,.107,jaw);
    else jaw(p.maim);
  },sc,(s.lotus?-.038:-.074)+.156*bite-.167*prep,.062*phase-index*.127+(pose?.[5]||0));
}
export function serpent(m,p){
  const s=species[p.key];
  // The green coil ends in a pine sprig instead of the usual pointed tail.
  if(s.pine&&!p.form?.lair){
    nest(m,p,{...s,customTip:true});
    pineTail(m,p);
  }else nest(m,p,s);
  if(s.hydra)for(const d of sides)neck(m,p,s,d);
  if(p.form?.lair)den(m,p,s);
  else if(s.moon){
    m.group(0,.748,-.287,0,()=>{
      loop(m,0,0,0,.465,.478,.018,0xd591a9,28);
      loop(m,.007,.011,.021,.427,.439,.011,gleam,28);
      for(let i=0;i<7;i++) {
        const a=i*.911;
        const d=i%2?1:-1;
        const x=.463*Math.sin(a),y=.477*Math.cos(a);
        leaf(m,x,y,.017,1.571*d,.148,0x468648,.53);
        if(i%2===0)blossom(m,x,y,.034,.079,pink,gleam);
      }
      for(let j=0;j<18;j++){
        const a=tau*j/18;
        bead(m,Math.sin(a)*.46,Math.cos(a)*.473,.021,.023,j%2?cream:gold);
      }
    });
  }
  neck(m,p,s,0);
}
