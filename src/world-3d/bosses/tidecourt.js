import {vane} from '../creatures/vanes.js';
import {surf} from './surge.js';
import {fairyCourt} from './fairyCourt.js';
import {relics} from './oldTales.js';
import {dress} from './courtDress.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import {closedHand} from '../../preview-3d/models/hands.js';
import {tresses,diadem,bloom} from './ringlets.js';
import {mantle,portrait} from '../creatures/drapery.js';
import {ear} from '../creatures/fiends.js';
import {scroll,cresting} from './brush.js';
import {joint,bead,loop,gem,blossom,leaf,shade,sides,slate,red,gold,brass,pearl,cream,wood,ice,gleam,pink} from './forms.js';
import {gaze,blush,frown,ink,sculpture,tau,tuft} from './finish.js';
import {billow} from './gales.js';
import {grin,smile} from './phantoms.js';
import {procession} from './lamps.js';
import {flukes,scallop,conch} from './tidal.js';

const shell=0xffb5a6,navy=0x312049,plum=0x8f4bc7;
function tide(m,p,chip){
  m.group(0,-.303,-.161,0,()=>{
    scallop(m,.463,chip);
    m.group(0,0,0,0,()=>scallop(m,.518,chip),1,1.413);
  });
}
function band(m,x,y,z,r,c){
  m.group(x,y,z,0,()=>{
    for(let i=0;i<9;i++)m.group(0,0,0,i*.276-1.104,()=>bead(m,0,-.037+.001*(i-4)**2,.173,.026,c));
  },r/.173);
}
function head(m,p,s,skin){
  m.group(0,.152,.048,0,()=>portrait(m,skin,s.blue?.004:.012),.912);
  for(const d of sides){
    if(s.sun||s.moon||s.diver||s.blue)gaze(m,.087*d,.152,.221,.04,s.blue?0:.814,s.sun?0x532418:s.moon?0x44215e:ink,.38,s.sun||s.moon?.77:0);
    else smile(m,.087*d,.156,.222,.046,d);
    if(!s.diver)blush(m,.133*d,.108,.185,.042,.57,s.leaf?0xff828e:0xea826a);
    if(s.leaf){
      m.group(.163*d,.141,.137,d*.377,()=>ear(m,d,.223,skin,0xd18a73,.065),.816);
    }
    if(s.diver||s.sun)loop(m,d*.217,.088,.067,.043,.049,.012,gold,11);
    if(s.diver){
      m.curve([[0,.111,.242,.02,navy],[.058*d,.119,.25,.028,navy],[.113*d,.084,.23,.021,navy],
        [.17*d,.11,.196,.001,navy]],7);
    }
  }
  if(s.sun||s.moon)frown(m,0,.099,.236,.031);
  else if(!s.diver)grin(m,0,.091,.233,.049,.67);
  if(s.diver) {
    for(let j=-1;j<=1;j++)m.group(0,.291,-.013,0,()=>{
      m.lathe([[-.067,0,0,cream],[-.041,.214,.186,pearl,.013],
        [.018,.252,.222,j===0?pearl:cream,.017],[.067,.221,.196,cream,.019],
        [.11,.143,.134,pearl],[.121,0,0,cream]],16,true,true);
    },1,.181*j,j*.366);
    gem(m,0,.306,.216,.078,red);
    m.sweep([[0,.091,.197,.063,ink],[0,.049,.221,.071,navy],[0,-.047,.254,.002,ink]],8);
  }
}
function adorn(m,p,s){
  if(s.sun||s.leaf){
    if(s.sun)diadem(m,false);
    const x=s.sun?-.154:0,y=s.sun?.337:.366;
    if(s.leaf&&!p.form?.lair)for(const d of sides){
      m.group(.157*d,.302,.133,.428*d,()=>bloom(m,.079,0xffe486,cream,5),1,-.22,.2*d);
      for(let i=0;i<3;i++)m.group((.144+.033*i)*d,.302,.035+.023*i,d*(.592+i*.246),()=>{
        leaf(m,0,0,0,0,.172+i*.016,0x4c912e,.482,.528);
      },1,-.666,-d*.176);
    }
    for(const d of sides){
      m.group(x,y,.148,0,()=>{
        for(let i=0;i<2;i++)m.group(0,0,0,0,()=>{
          m.group(0,0,0,0,()=>leaf(m,0,0,0,0,i?.193:.169,s.sun?0xe59417:0x70b428,.714,.35),1,-.954);
        },1,0,d*(.618+i*.68));
      });
      m.group(x+.111*d,y-.036,.211,.26*d,()=>bloom(m,s.sun?.057:.063,s.sun?gold:cream,pearl));
    }
    m.group(x,y,.204,s.sun?-.333:0,()=>{
      bloom(m,s.sun?.103:p.form?.lair?.122:.149,s.sun?0xf69517:0xff3868,s.sun?gleam:0xffb0c1,s.sun?6:5);
    },1,-.249,s.sun?.421:.081);
    return;
  }
  if(s.moon){
    m.group(-.138,.276,.137,0,()=>scallop(m,.147,false),1,-.171,.579);
    for(let j=-2;j<=2;j++){
      const t=.471*j;
      bead(m,-.144+.057*Math.sin(t),.283+.042*(1-Math.cos(t)),.193+.018*Math.sin(t),.029-.007*Math.abs(j),pearl);
    }
  }else if(s.blue){
    for(const d of sides){
      m.curve([[0,.297,.123,.023,pink],[.063*d,.366,.189,.029,pink],[.126*d,.383,.193,.026,pink],
        [.21*d,.42,.154,.009,red]],7);
      for(let j=0;j<3;j++){
        const x=d*(.046+.061*j);
        m.rod(x,.352,.193,x+.022*d,.449-.008*j,.181,.014,pink,7);
        bead(m,x+.022*d,.449-.008*j,.181,.021,pink);
      }
      blossom(m,d*.183,.272,.233,.073,gold,pearl);
    }
    gem(m,0,.331,.211,.059,pearl);
  }else{
    if(s.bride&&!p.form?.lair)for(const d of sides){
      m.group(.171*d,.284,.156,d*.422,()=>bloom(m,.074,cream,pearl,5));
      m.group(.227*d,.259,.033,d*.742,()=>leaf(m,0,0,0,.721*d,.146,0x6e9c31,.564,.55));
      m.curve([[.176*d,.265,.156,.012,gold],[.238*d,.216,.129,.009,cream],
        [.264*d,.156,.127,.006,gleam]],6);
      bead(m,.264*d,.149,.127,.022,pearl);
    }
    for(let j=-2;j<=2;j++){
      const x=.09*j,y=.347-.014*j*j,z=.14-.007*j*j;
      blossom(m,x,y,z,.061+(j===0?.031:0)+(s.bride&&!p.form?.lair?.013:0),cream,gold,6);
    }
  }
}
function chart(m,chip){
  if(chip)return;
  m.group(0,.329,0,0,()=>{
    for(const d of sides){
      m.group(0,.031,0,0,()=>loop(m,0,0,0,.453,.199,.012,gold,24),1,.627,d*.292);
      m.ellipsoid(.398*d,.119*d,.078,.042,.043,.043,gold,10,7);
    }
    gem(m,0,.241,.107,.061,gold);
  });
}
function book(m,chip){
  for(const d of sides){
    m.group(.067*d,0,0,0,()=>{
      m.block(0,0,0,.143,.038,.173,chip?slate:plum,.008);
      if(!chip){
        m.block(0,.022,0,.132,.026,.161,pearl,.004);
        for(let j=-1;j<=1;j++)m.box(.014*j,.037,0,.005,.004,.084,brass);
      }
    },1,0,d*.274);
  }
}
function mystery(m,p,chip){
  m.group(0,.139,0,0,()=>mantle(m,{...p,t:0,hit:0},chip?0x412458:p.k,0xffd467,{wrap:true,tip:-.132}),.946);
  m.lathe([[-.062,0,0,ink],[.019,.121,.143,navy,.077],[.141,.191,.198,navy,.067],[.267,.172,.166,ink,.019],[.329,0,0,ink]],16,true,true);
  if(!chip){
    loop(m,0,.155,.151,.194,.172,.023,gold,21);
    m.curve([[-.22,.163,.122,.021,gold],[-.091,.31,.139,.064,p.k],[-.046,.39,.094,.084,p.c],
      [.057,.435,-.096,.059,p.k],[.039,.41,-.204,.009,p.c]],9);
    for(const d of sides){
      smile(m,.083*d,.141,.25,.044,d,0xff8dfe);
      m.group(d*.178,.201,.167,0,()=>blossom(m,0,0,0,.032,gold));
    }
  }
}
function arms(m,p,s,d,skin){
  const {drive,prep,beat}=p;
  const reach=drive*(d<0?1:.548);
  const x=d*((s.sun?.476:s.mask?.184:s.bride?(p.form?.lair?.213:.116):.267)+.047*prep-.087*reach);
  const y=(s.sun?.071:s.bride?-.047:s.diver?.023:-.066)+.043*d*beat+.087*prep+.032*reach;
  const z=(s.mask||s.bride?.244:s.sun?.244:.164)+.331*reach;
  const hand=chip=>{
    const sleeve=s.sun||s.mask,cloth=s.siren||s.diver?skin:p.c;
    const mid=d*(s.sun?.283:s.bride?.193:.223);
    const silk=s.sun?0xcb401c:p.c;
    m.curve([[.083*d,.017,.008,.031,silk],[.153*d,-.013,.039,.064,silk],
      [mid,-.059,.083,.057,silk],[(mid+x)*.5,(y-.051)*.5,(z+.07)*.5,sleeve?.081:.044,cloth],
      [x,y,z-.038,sleeve?.074:.034,cloth],[x,y,z,.019,cloth]],10);
    if(s.bride&&!chip){
      // A hanging sleeve follows the elbow and folds up as the hand
      // reaches. Tie the cuff to the wrist instead of the dress mesh.
      const rows=[[[d*.144,.043,.041],[d*.113,-.104,.06]],
        [[mid,.006,.092],[mid+d*.031,-.216,.104]],
        [[(x+mid)*.5,y+.054,(z+.078)*.5],[(x+mid)*.5+d*.069,y-.211,(z+.079)*.59]],
        [[x,y+.042,z-.062],[x+d*.059,y-.136,z-.072]],
        [[x,y+.033,z-.037],[x,y-.044,z-.039]]];
      surface(m,finish.cloth,()=>{
        vane(m,rows,0xfff1f7,0xe4ccde,{axis:[d,.08,0],camber:.063,vein:cream});
        m.curve(rows.map(([,q],j)=>[...q,j%2?.015:.011,0xdcbdd5]),6);
        m.rod(x,y,z-.056,x,y,z-.034,.056,0xf6c44b,9);
      });
    }else if(s.leaf&&!chip){
      for(let j=-1;j<=1;j++){
        m.group(x,y,z-.061,d*.28,()=>{
          m.sweep([[.034*j,0,.024,.031,0x447d27],[d*.039+.047*j,-.004,.001,.029,0x86b63a],
            [d*.059+.044*j,.052-.062*j*j,-.113,.001,0x4a8426]],6);
        });
      }
      m.rod(x,y,z-.051,x,y,z-.033,.047,gold,8);
    }
    if(!chip&&sleeve){
      m.curve([[x,y,z-.053,.079,s.sun?brass:gold],[x,y,z-.039,.08,s.sun?gold:plum],
        [x,y,z-.028,.063,cloth]],10);
    }
    m.group(x,y,z,d*.161,()=>closedHand(m,d,skin,shade(skin,1.12),false,s.bride),.593,.161,-d*1.416);
    if(chip)return;
    if(s.sun)m.group(x,y,z,0,()=>procession(m,p,d,reach));
    if(s.diver&&d>0) {
      m.ellipsoid(x,y+.123,z,.091,.091,.091,0xf9c4dc,14,8);
      m.ellipsoid(x-.031,y+.153,z+.081,.023,.021,.013,cream,10,6);
    }
    if(s.mask&&d<0)m.group(x,y,z,0,()=>{
      m.rod(0,-.071,0,0,.136,0,.013,gold,7);
      tuft(m,0,.087,0,.629,1,pink,pearl,-.092);
    },1,-.241+1.017*reach,.624);
    if((s.leaf||s.siren)&&d===(s.leaf?-1:1))m.group(x,y,z,0,()=>{
      m.rod(0,-.196,0,0,.164,0,.018,gold,9);
      if(s.leaf)m.group(0,.18,0,0,()=>sculpture(m,'bud/pink',q=>bloom(q,.095,0xf8447f,0xffc3b5)));
      else sculpture(m,'conch/'+s.moon,q=>conch(q,s.moon));
    },1,.051+reach*.827,-d*.357);
    if(s.bride)for(let i=-1;i<=1;i++)m.sweep([[x+.024*i,y,z+.016,.024,pearl],
      [x+.028*i,y-.041,z+.054,.019,skin],[x+.028*i,y-.106,z+.059,.002,cream]],6);
  };
  if(d<0&&!s.siren)joint(m,p,1,x,y,z,.1,hand);
  else if(d>0&&s.diver)joint(m,p,2,x,y+.123,z,.091,hand);
  else hand(false);
}
export function sovereign(m,p){
  const {key,c,beat,step,drive,prep}=p;
  const s={leaf:key==='bunian_queen',sun:key==='thousand_lamps',bride:key==='langsuir_matriarch',
    moon:key==='moonlit_siren',blue:key==='duyung_queen',diver:key==='pearl_diviner',mask:key==='eclipse_archivist'};
  s.siren=s.moon||s.blue;
  const skin=s.mask?plum:s.bride?pearl:s.diver?c:s.blue?0xb9e4ef:0xffd4ab;
  // The royal trains reach the floor. Let the hem on the low side
  // skim it as the queen draws back or leans into a cast.
  const y=(s.sun||s.bride) ? .507+.017*beat+.061*prep+.032*drive:
    (s.diver?.522:s.siren?.594:s.mask?.564:.47)+.026*beat-.033*prep;
  m.group(0,y,.082*drive,.109*step,()=>{
    relics(m,p);
    fairyCourt(m,p,s);
    joint(m,p,0,-.184,s.diver?-.119:.036,-.09,.153,chip=>sculpture(m,(p.form?.id||key)+'/coat/'+c+'/'+chip,q=>{
      if(s.diver)tide(q,p,chip);
      else if(s.mask)mystery(q,p,chip);
      else tresses(q,p,s,chip);
      if(s.siren&&!chip&&!p.form?.lair)surf(q,p,s);
      dress(q,p,s,chip);
      if(!s.mask)surface(q,finish.skin,()=>head(q,p,s,skin));
    }));
    if(s.diver){
      if(!p.arm)for(const d of sides)m.group(d*.219,-.406,.16,d*.712,()=>cresting(m,0,0,0,.707,0x269696,0x8ce4db),1,0,d*.163);
      for(let i=-1;i<=1;i++)billow(m,.143*i,-.211+.042*i*beat,.067-.103*i,.126,0x78d4c4,i+.079*beat);
    }else if(s.siren) {
      m.group(0,-.177,.043,0,()=>{
        joint(m,p,1,-.347,-.151,.174,.124,chip=>flukes(m,p,s,chip));
      },1,.371*drive,.261*beat-.642*drive);
    }
    if(s.siren||s.bride){
      if(!p.arm)adorn(m,p,s);
      joint(m,p,2,0,-.006,.177,.083,chip=>{
        if(chip)return;
        band(m,0,.009,.027,.152,pearl);
        gem(m,0,-.031,.201,.054,s.moon?pink:gold);
      });
    }else if(s.mask){
      joint(m,p,2,0,.506,.061,.136,chip=>chart(m,chip));
      m.group(0,-.058+.027*beat,.287+.236*drive,0,()=>book(m,p.arm),1,-.442+.518*drive);
    }else if(!s.diver)joint(m,p,2,0,.33,.121,.119,chip=>{if(!chip)sculpture(m,(p.form?.id||key)+'/crown',q=>adorn(q,p,s));});
    for(const d of sides)arms(m,p,s,d,skin);
  },1,.119*drive-.096*prep,.046*step);
}
