import {courtMane} from './dragonMane.js';
import {vaneTip} from '../creatures/vanes.js';
import {contour,plate} from '../creatures/contour.js';
import {antler,paintedLocks,jadeEyes,jadeRuff} from './jade.js';
import {joint,gem,badge,shade,sides,brass,gleam,gold,pink,teal,cream,ice,red,slate,flame} from './forms.js';
import {ink,frown,gaze,blush,tuft,sculpture,coronet,snow} from './finish.js';
import {plume} from './flight.js';

export function dragonKind(key) {
  const round=key==='rift_tyrant',glass=key==='glasshouse_basilisk';
  const jade=key==='jade_dragon',stone=key==='timah_drake',fire=key==='dragon_kiln_wyrm';
  const brick=key==='cinnabar_kiln',zenith=key==='zenith_long',night=key==='parade_midnight';
  const dawn=key==='dragon_of_first_light',censer=key==='censer_wyrm',song=key==='id_songket_weaver';
  const mist=key==='lair_jade_dragon';
  const eternal=key==='eternal_wyrm',long=mist||night||dawn||zenith||censer||song||eternal;
  const mane=mist?0xddc9f6:night?0xa55adb:zenith?0xadbeff:jade?0x38bf8c:stone?0x64a632:brick?cream:
    censer?0xce376a:fire?red:song?teal:0xff8c15;
  const pale=stone?0xfce69f:night?0x60d3c7:zenith?0xcde3ff:round?0xf9a5d7:brick?0xffdda9:cream;
  return {round,glass,mist,jade,stone,fire,brick,zenith,night,dawn,censer,song,eternal,long,mane,pale};
}
function horn(m,p,s,d){
  const {k,c}=p;
  const h=s.round?.304:s.brick?.217:s.zenith||s.censer?.221:.313;
  const tip=s.brick?0x8dabff:s.round?0xffaae3:s.stone?0xffe182:cream;
  const root=s.brick?cream:s.round?0x8d3ea8:s.stone?0x89613c:s.censer?brass:gold;
  const bend=s.round?-.061:s.zenith||s.censer?-.116:s.brick?-.18:-.304;
  const reach=s.censer||s.zenith?.153:s.fire?.107:s.round?.058:.107;
  m.group(d*.157,.119,-.019,0,()=>{
    const r=s.brick?.081:.059;
    m.curve([[0,0,0,r,root],[d*reach*.598,.082,bend*.183,r*.871,root],
      [d*reach,h*.622,bend*.551,r*.628,tip],[d*reach*.65,h*.849,bend*.889,r*.324,tip],
      [d*reach*.297,h,bend,.001,tip]],9);
    if(s.brick)for(let i=0;i<4;i++){
      const u=.21+i*.142;
      m.ellipsoid(d*reach*.88,h*u,bend*u+.033,.025,.014,.018,i%2?0x354ab1:0x5072d3,7,5);
    }
    if(s.eternal||s.dawn||s.night||s.fire||s.song){
      m.curve([[d*reach*.761,.115,bend*.346,.029,root],[d*reach*1.418,h*.623,bend*.463,.024,root],
        [d*reach*1.726,h*.798,bend*.641,.003,tip]],7);
    }
  });
}
function crest(m,p,s){
  const {c,k,accent}=p;
  if(s.glass)return;
  for(const d of sides) {
    if(s.mist||s.jade||s.stone) {
      if(s.stone)horn(m,p,s,d);
      else antler(m,d,s.mist);
      paintedLocks(m,d,s);
      continue;
    }
    horn(m,p,s,d);
    if(courtMane(m,p,s,d))continue;
    if(s.eternal||s.dawn){
      const dawn=s.dawn;
      // Long, backward sweeping flames grow from the cheekbones and
      // break into shorter points on the brow and along the jaw.
      for(let j=0;j<6;j++){
        const u=j/5,dy=.118-.225*u,up=.188-.229*u;
        const reach=(dawn?.57:.475)*(1-.136*Math.abs(j-2));
        const tip=[d*(.339+.08*u),dy+up,-reach];
        const bend=[d*(.254+.017*j),dy+up*.39,-reach*.456];
        const hue=dawn?(j%2?0xf39818:0xf65929):j%2?0xff8b15:0xfaaf21;
        m.curve([[d*.142,dy,.069,.052,hue],[d*.224,dy+up*.222,-.062,.061,hue],
          [...bend,.046,gold],[d*.316,dy+up*.644,-reach*.756,.024,gleam],[...tip,.001,cream]],8);
        vaneTip(m,[d*.203,dy,.067],bend,tip,[.016,.082,-.031],dawn?gleam:gold,hue,[d,.166,.266]);
      }
    }else if(s.long||s.fire){
      const tint=s.song?0x418e67:s.zenith?0xbcc2ff:s.night?0x8541a9:
        s.censer?0xa1302d:s.fire?0xf0781a:s.dawn?0xe78016:gold;
      for(let i=0;i<(m.coarse?2:4);i++){
        const y=.107-.073*i;
        const tip=s.fire?0xffed75:s.zenith?ice:gleam;
        m.curve([[d*.141,y,.078,.062,tint],[d*.231,y+.037,-.034,.083,tint],
          [d*(.339+i*.011),y+.079,-.219,.058,i%2?tip:tint],
          [d*(.34+.037*i),y-.016,-.391,.038,tint],
          [d*(.42+.021*i),y+.064,-.449,.001,tip]],8);
      }
    }
    if(s.round){
      m.curve([[d*.128,.172,.017,.011,ice],[.079*d,.147,.15,.023,ice],
        [.112*d,.104,.203,.013,ice],[d*.143,.148,.199,.002,snow]],6);
      continue;
    }
    for(let i=0;i<(s.zenith||s.censer?5:4);i++){
      const r=.241-(i===3?.066:0),tint=i%2?s.mane:s.fire?0x911b22:s.night?k:s.brick?0xd84e26:
        s.zenith?0x5276c1:s.dawn||s.eternal?gold:c;
      const col=s.zenith||s.censer?cream:s.brick?0xfcaa6d:s.night?pink:s.song?gleam:gold;
      plume(m,d*.167,.114-i*.052,.017,.076,r+i*.018,tint,-d*(.993+.367*i),-.644-.154*i,col,.274);
    }
    if(s.song||s.night||s.zenith){
      const n=s.night?4:s.zenith?3:2;
      for(let j=0;j<n;j++){
        const x=d*(.113+.024*j),y=.172-.031*j;
        vaneTip(m,[x,y,.039],[d*(.221+.04*j),y+.04,-.162],
          [d*(.233+.076*j),y+(s.night?.218:s.zenith?.109:.07)-j*.039,-.299],
          [.041,.039,-.049],s.night?0xe365dc:s.zenith?0x9be5fc:0xf2c25b,
          s.night?0x4935aa:s.zenith?0x4558b2:0x11615b);
      }
    }
    if(s.eternal||s.dawn||s.night){
      for(let i=0;i<3;i++)m.group(d*(.041+.044*i),.112,-.029*i,0,()=>{
        tuft(m,0,0,0,.994,d,i%2?gold:s.mane,s.pale,-d*.361);
      },1,-.814-.116*i);
    }
  }
  if(s.stone){
    m.group(0,.146,.134,0,()=>gem(m,0,0,0,.057,0xe34a24),1,-.571);
    for(const d of sides){
      m.curve([[d*.006,.086,.194,.007,brass],[d*.065,.149,.131,.021,gold],
        [d*.093,.21,.053,.031,cream],[d*.069,.252,-.107,.002,gleam]],8);
      m.curve([[d*.066,-.085,.376,.011,cream],[d*.129,-.083,.312,.017,cream],
        [d*.14,-.084,.194,.021,s.pale],[d*.18,-.074,.141,.003,cream]],7);
    }
  }
  if(s.zenith)m.group(0,.201,.034,0,()=>coronet(m,.148,0x8054ba));
  if(s.censer)gem(m,0,.163,.162,.071,red);
  if(s.night)badge(m,0,.156,.178,.072,gold,5);
  if(s.song){
    m.group(0,.197,.026,0,()=>{
      m.frustum(0,0,0,.158,.163,.069,0x7f2457,12);
      for(let i=0;i<6;i++)m.group(0,0,0,i*1.047,()=>gem(m,0,.009,.171,.04,gold));
      plume(m,0,0,-.019,.093,.262,0x1aa783,-.559,-.223,gold);
    });
  }
}

function profile(m,p,s){
  const {c,k}=p;
  const baby=s.round||s.glass;
  const base=s.dawn||s.mist?cream:c;
  const tip=s.jade?0xffce73:s.fire?0xe64a22:s.dawn?0xffedbe:s.night?0x6bd4ab:base;
  const rows=baby?[[-.259,0,.02,.02],[-.191,.141,-.098,.143],[-.084,.234,-.155,.187],
    [.032,.255,-.163,.193,-.118],[.135,.233,-.134,.157],[.22,.16,-.106,.103],
    [.271,.077,-.067,.042],[.285,0,-.019,-.019]]:
    [[-.224,0,0,0],[-.18,.16,-.09,.139],[-.091,.206,-.134,.177],
    [.004,.223,-.128,.191,-.096],[.102,.207,-.116,.161,-.087],
    [.167,.164,-.107,.111,-.07],[.214,.131,-.101,.073],
    [.285,.126,-.098,.048,0,tip],[.342,.132,-.095,.056,0,tip],
    [.379,.091,-.091,.022,0,tip],[.396,0,-.049,-.049,0,tip]];
  const skin=contour(m,rows,base,{n:22,belly:s.pale,bib:-.709});
  crest(m,p,s);
  if(!baby)for(const d of sides){
    if(!m.coarse)for(let j=0;j<5;j++){
      plate(m,skin,-.12+.071*j,d*.29,.052,.264,base,.014);
      plate(m,skin,-.11+.06*j,d*.812,.041,.243,base,.012);
    }
    m.group(.063*d,.022,.341,d*.357,()=>{
      m.ellipsoid(0,0,0,.047,.027,.036,shade(tip,1.067),11,6);
      m.ellipsoid(.004*d,.014,.023,.015,.008,.013,ink,9,4);
    },1,-.176);
    m.curve([[.05*d,.068,.209,.009,gold],[.119*d,.111,.151,.026,s.brick||s.stone?cream:base],
      [.166*d,.129,.091,.029,s.brick||s.stone?cream:base],[.232*d,.191,.024,.002,s.mane]],8);
  }
  for(const d of sides){
    if(s.jade||s.mist){jadeEyes(m,d,s);continue;}
    const x=s.glass?.138:s.round?.129:.146;
    const z=baby?.226:.165;
    if(s.glass){
      m.ellipsoid(x*d,.039,z-.022,.094,.084,.051,slate,13,9);
      m.ellipsoid(x*d,.038,z-.007,.085,.078,.052,0xf34983,13,9);
      gaze(m,x*d,.042,z+.032,.064,1.243,ink,.451);
    }else if(s.stone)gaze(m,d*.149,.036,.174,.044,1.116,0xe9a027,.701,.478);
    else gaze(m,x*d,.033,z,s.round?.043:.04,s.round?1.32:1.112,s.fire?0xff9534:0xb87027,.757,.46);
    if(baby)blush(m,d*.173,-.049,z-.051,.032,.837);
    if(baby)m.ellipsoid(d*.036,.001,.277,.011,.009,.011,ink,7,4);
  }
  if(s.round)frown(m,0,-.057,.269,.073);
}
function jaw(m,p,s,chip){
  const {drive,prep,beat,c}=p;
  const wide=s.brick?.28:s.fire?.84:s.glass?.443:.374;
  const open=(s.mist?.523:.067)+.132*prep+wide*drive+.049*(.5+.5*beat);
  const z=s.glass?.093:.159,y=s.glass?-.078:-.106;
  const width=s.glass?.193:.136;
  m.group(0,y,z,0,()=>{
    const r=s.glass?.136:.203;
    m.ellipsoid(0,.004,r*.452,width*.926,.016,r*.541,ink,10,6);
    m.group(0,-.004,.006,0,()=>{
      contour(m,[[-.085,0,.009,.009],[-.027,width*.779,-.039,.027],
        [.047,width,-.055,.01],[r*.74,width*.93,-.061,.003],
        [r*.949,width*.727,-.047,.005],[r+.013,0,-.027,-.027]],
        s.pale,{n:14,back:ink});
      if(open>.127)m.ellipsoid(0,.003,r*.56,width*.724,.014,r*.412,0xdd4260,10,6);
      if(s.jade||s.mist||s.stone)jadeRuff(m,c,s);
      else if(s.long&&!s.night)for(let j=-1;j<=1;j++)tuft(m,j*.04,-.027,.131,j?.481:.648,j<0?-1:1,s.pale,s.pale,Math.PI+.292*j);
    },1,open);
    if(!chip)for(const d of sides){
      m.curve([[width*.788*d,.013,r*.783,.019,snow],[width*.846*d,-.031,r*.814,.014,cream],
        [width*.807*d,-(s.glass?.111:.078),r*.867,.001,cream]],7);
    }
  });
  if(s.fire&&(drive>.31||p.windup)&&!p.spent)m.group(0,-.142,.324,0,()=>flame(m,0,0,0,.136+.379*drive,0xff8132,p.t),1,1.592);
}

export function dragonHead(m,p,s) {
  const {drive,prep,c,beat}=p;
  sculpture(m,'head/'+(p.form?.id||p.key)+'/'+p.c,q=>profile(q,p,s));
  if(s.glass){
    joint(m,p,2,0,.148,.153,.111,chip=>{
      if(chip)return;
      for(const d of sides){
        m.curve([[.013*d,.128,.24,.011,gold],[d*.091,.161,.216,.021,brass],[d*.193,.214,.107,.005,gold]],7);
        plume(m,d*.143,.118,.017,.076,.213,0x287c94,-d*.68,-.923,red);
      }
      gem(m,0,.148,.223,.097,ice);
    });
    joint(m,p,1,0,-.092,.24,.105,chip=>jaw(m,p,s,chip));
  }else if(!s.round)jaw(m,p,s,false);
  if(s.long||s.jade){
    for(const d of sides){
      const x=.362+.04*beat;
      const y=.106+.039*d*beat+.078*prep-.161*drive;
      if(s.mist){
        m.curve([[.089*d,-.043,.376,.018,brass],[.213*d,-.063,.434,.016,gold],
          [.264*d,-.165,.443,.014,gold],[.241*d,-.277,.481,.01,gold],
          [.307*d,-.294,.494,.008,gleam],[.327*d,-.265,.468,0]],7);
        continue;
      }
      m.curve([[.092*d,-.049,.367,.021,brass],[d*.211,-.091,.357,.018,gold],[x*d,-.054,.269,.014,gold],
        [(x+.074)*d,y,.172,.011,gold],[(x+.013)*d,y+.031,.136,.007,gleam],[(x-.014)*d,y-.012,.171,.002,gleam]],7);
    }
  }
}
