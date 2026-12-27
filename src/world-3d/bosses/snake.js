import {scroll} from './brush.js';
import {joint,sides,shade,bead,rosette,blossom,leaf,gem,loop,cream,gleam,pink,gold,brass,red,ice,dark} from './forms.js';
import {sculpture,frown,gaze,blush,coronet,tau,ink,rouge} from './finish.js';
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
function lotus(m,broken) {
  rosette(m,0,.163,-.02,.247,0x579d2d,7,.101);
  if(broken)return;
  for(let j=0;j<7;j++){
    const a=tau*j/7;
    m.group(.057*Math.sin(a),.18,.059*Math.cos(a),a,()=>{
      m.sweep([[0,0,0,.029,0xbf3864],[0,.044,.008,.063,0xfb6d99],
        [0,.092,.021,.044,0xff98ad],[0,.127,.042,.001,0xffdbcc]],9);
    },1,.477);
  }
  m.ellipsoid(0,.237,-.011,.085,.043,.07,0xffbc29,10,6);
}
function whisker(m,d,broken){
  const tip=broken?.265:.516;
  m.curve([[d*.116,-.003,.198,.017,gold],[d*.237,-.044,.181,.013,gleam],
    [d*tip,.02,.102,.01,0xffba75],[d*tip,.173,-.032,.005,gold],[d*(tip-.044),.19,-.018,.001,cream]],6);
}
function crest(m,p,s,hurt){
  const {c,k}=p;
  if(s.lotus){lotus(m,hurt);return;}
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
    m.group(0,.159,.01,0,()=>coronet(m,hurt?.079:.131,s.jade?0x179765:0xb70886));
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
    m.group(0,.103,.21,0,()=>gem(m,0,0,0,.081,ice),1,-.41);
  }else if(s.rock) {
    rosette(m,0,.159,.019,.143,0xa9be37,7,.143);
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
function head(m,p,s){
  const {c,k}=p;
  const cute=s.lotus,hood=s.hydra||s.wire||s.krait||s.jade||s.chilli;
  const base=cute?lawn:s.chilli?0xbf3d26:s.rock?0xaa9478:c;
  if(hood){
    // The hood has a raised rim around two flared cheek plates.
    for(const d of sides){
      m.group(d*.184,-.03,-.073,-d*.22,()=>{
        m.ellipsoid(0,0,0,.14,.214,.067,shade(c,.714),13,7);
        m.ellipsoid(0,-.01,.032,.112,.174,.062,s.wire?0x49b6bc:k,11,7);
        m.ellipsoid(-d*.027,-.019,.051,.089,.147,.062,c,10,6);
        if(s.wire&&!m.coarse)for(let j=0;j<3;j++){
          m.rod(0,-.08+.059*j,.096,.075*d,-.035+.061*j,.096,.007,ice,5);
        }
      },1,-.247,-.431*d);
    }
  }
  m.lathe([[-.131,0,0,base,.027],[-.103,.14,.132,base,.039],[-.057,.23,.189,base,.021],
    [.014,.256,.206,base,.016],[.087,.218,.165,base,.002],[.16,.164,.112,base],
    [.183,.062,.049,base],[.186,0,0]],18,true);
  if(s.hydra||s.jade||s.krait||s.chilli){
    for(const d of sides)m.curve([[d*.062,.071,.171,.016,shade(c,.63)],[d*.125,.104,.151,.029,shade(base,1.086)],
      [d*.216,.133,.042,.024,s.hydra?pink:s.chilli?0xf0831d:gold],[d*.316,.14,-.034,.002,k]],7);
  }
  const face=cute?.186:.24;
  for(const d of sides){
    m.ellipsoid(.154*d,.061,.073,.086,.078,.083,base,11,7);
    gaze(m,.137*d,.024,.178,.039,.733,cute?ink:s.krait?brass:s.hydra?0xc82c6d:dark,.612);
    if(cute){
      for(let j=0;j<2;j++)m.ellipsoid(d*(.182+j*.046),.029-.031*j,.121-.044*j,.02,.023,.017,k,7,4);
    }
  }
  m.ellipsoid(0,-.021,face-.061,.158,.084,.117,base,14,7);
  for(const d of sides)m.ellipsoid(.047*d,.01,face+.047,.009,.016,.009,shade(c,.492),6,4);
  if(cute){
    for(const d of sides){
      m.curve([[d*.172,.112,-.07,.05,c],[d*.241,.105,-.061,.044,k],
        [d*.307,.142,-.053,.014,k],[d*.331,.182,-.067,.002,lawn]],8);
      blush(m,d*.171,-.046,.163,.059,.638,0xfa7782);
    }
  }
}
function mouth(m,p,s,open,hurt){
  const lip=s.lotus?.23:.291;
  const low=-.084-open*(s.lotus?.08:.113);
  if(s.lotus&&open<.092){frown(m,0,-.052,.239,.077);return;}
  m.ellipsoid(0,low+.019+.041*open,lip-.082,.147,.042+.058*open,.089,dark,12,7);
  m.ellipsoid(0,low,lip-.117,.147,.044,.103,s.belly,14,8);
  if(!s.lotus||open>.262){
    m.ellipsoid(0,low+.022,lip-.05,.103,.018,.044,0xcb465b,11,6);
    for(const d of sides) {
      if(!hurt||d<0)m.curve([[d*.111,-.04,lip-.029,.027,s.chilli?gold:cream],
        [d*.112,-.068,lip-.007,.019,s.chilli?gleam:cream],[d*.103,-.109-.027*open,lip-.016,.001,cream]],8);
      const start=low+.023,amt=.081+.126*open+.036*(1+p.beat);
      m.curve([[0,start,lip-.046,.016,rouge],[0,start-.021,lip+.054,.017,rouge],
        [d*.011,start-.039,lip+amt*.761,.009,red],[d*.043,start-.048,lip+amt,.001,rouge]],6);
    }
  }
}

// A curved spine from the coil to the skull. Blend bends away during
// extension so the head travels ahead of the shoulder on the same frame
// as the actual bite. The belly bands travel with the spine.
function neck(m,p,s,index){
  const {c,k,prep,t,beat}=p;
  const sc=s.hydra?.762:s.moon?.938:s.rock?1.177:s.lotus?1.124:1;
  const speed=s.chilli?5.341:s.wire?4.139:s.lotus?2.87:3.44;
  const phase=Math.sin(t*speed+index*2.117);
  const aim=s.hydra?.54+.082*index:s.moon?.571:.54;
  const bite=Math.max(0,1-Math.abs(p.swing-aim)*(s.chilli?4.79:3.673))*(p.maim?.541:1);
  const pull=prep*(s.krait?.173:s.rock?.072:.132);
  const x=index*.339+phase*(s.moon?.103:.044)+.026*p.step;
  const y=(s.moon?.978:s.lotus?.801:s.wire?.742:s.hydra?.903:.819)-.145*Math.abs(index)+.021*beat-.155*bite+.193*pull;
  const z=(s.lotus?.129:.052)+.022*phase+Math.abs(index)*.103-pull+bite*(s.rock?.299:s.chilli?.516:.406);
  const rows=[],chest=[];
  const n=m.coarse?9:17;
  const lean=s.moon?-.267:s.wire?.168:s.lotus?-.176:s.krait||s.rock?-.177:-.14;
  const rad=(s.lotus?.159:s.wire?.106:s.hydra?.143:.141)*sc;
  for(let i=0;i<=n;i++){
    const u=i/n;
    const bend=Math.sin(Math.PI*u);
    const lateral=lean*(1-bite*.607)*Math.sin((u-.321)*4.82)+index*.039;
    const dx=x*(.237+.763*u)+lateral*bend;
    const dy=.233+(y-.233)*u;
    const dz=.051+(z-.051)*u+.083*Math.sin(6.283*u)-.096*bend;
    const r=rad*(1-.227*u+.14*Math.sin(u*7.51));
    const shadeBand=Math.floor(5.1*u)%2;
    const col=s.krait||s.chilli?(shadeBand?c:k):c;
    rows.push([dx,dy,dz,r,col]);
    chest.push([dx,dy,dz+r*.491,.688*r,s.lotus?0xffef8f:s.belly]);
    if(i%3===1&&i<n-2&&!m.coarse) {
      const band=shade(s.belly,.839);
      m.curve([[dx-r*.513,dy+.014,dz+r*.971,.004,band],
        [dx,dy,dz+r*1.168,.006,band],[dx+r*.513,dy+.014,dz+r*.971,.004,band]],5);
    }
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
  m.sweep(rows,m.coarse?8:14);
  m.sweep(chest,m.coarse?7:11);
  const yaw=.063*phase-.234*bite+index*.166;
  m.group(x,y,z,yaw,()=>{
    if(s.moon)joint(m,p,0,0,.092,.101,.139,chip=>{
      sculpture(m,p.key+'/skull/'+p.c,q=>head(q,p,s));
      if(!chip)gem(m,0,.096,.184,.055,ice);
    });
    else sculpture(m,p.key+'/skull/'+p.c,q=>head(q,p,s));
    const show=chip=>sculpture(m,p.key+'/crest/'+chip,q=>crest(q,p,s,chip));
    if(s.lotus||s.rock||s.wire)show(p.arm);
    else if(!index)joint(m,p,2,0,.166,0,.12,show);
    else show(p.spent);
    if(!index&&!s.moon)joint(m,p,1,.079,-.082,.257,.096,chip=>mouth(m,p,s,bite,chip));
    else mouth(m,p,s,bite,p.maim);
  },sc,(s.lotus?-.038:-.074)+.156*bite-.167*prep,.062*phase-index*.127);
}
export function serpent(m,p){
  const s=species[p.key];
  nest(m,p,s);
  if(s.hydra)for(const d of sides)neck(m,p,s,d);
  if(s.moon){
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
