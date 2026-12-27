import {antler,paintedLocks,jadeEyes,jadeRuff} from './jade.js';
import {joint,bead,gem,badge,shade,sides,brass,gleam,gold,pink,teal,cream,ice,red,slate,flame} from './forms.js';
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
    if(s.long||s.fire){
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
    if(s.eternal||s.dawn||s.night){
      for(let i=0;i<3;i++)m.group(d*(.041+.044*i),.112,-.029*i,0,()=>{
        tuft(m,0,0,0,.994,d,i%2?gold:s.mane,s.pale,-d*.361);
      },1,-.814-.116*i);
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
  m.ellipsoid(0,0,0,baby?.303:.267,baby?.236:.213,baby?.266:.228,base,16,11);
  crest(m,p,s);
  if(!baby){
    const tip=s.jade?0xffce73:s.fire?0xe64a22:s.dawn?0xffedbe:s.night?0x6bd4ab:base;
    m.ellipsoid(0,-.033,.186,.157,.112,.183,tip,14,9);
    for(const d of sides) {
      m.ellipsoid(d*.061,-.033,.307,.087,.069,.081,tip,11,7);
      m.ellipsoid(d*.067,-.001,.373,.018,.013,.014,ink,8,5);
      m.curve([[.012*d,.072,.218,.013,gold],[.109*d,.113,.198,.041,s.brick?cream:base],
        [.171*d,.134,.134,.037,s.round?pink:s.brick?cream:base],[.246*d,.192,.057,.002,s.mane]],8);
    }
  }
  for(const d of sides){
    if(s.jade||s.mist){jadeEyes(m,d,s);continue;}
    const x=s.glass?.144:s.round?.129:.143;
    const z=s.glass?.232:s.round?.245:.184;
    if(s.glass){
      m.ellipsoid(x*d,.039,z-.028,.116,.111,.066,slate,13,9);
      m.ellipsoid(x*d,.038,z-.007,.11,.098,.059,0xf34983,13,9);
      gaze(m,x*d,.042,z+.039,.074,1.243,ink,.346);
    }else gaze(m,x*d,.046,z,s.round?.048:.047,s.round?1.32:1.229,ink,.588);
    blush(m,d*(s.glass?.192:s.round?.203:.172),s.glass?-.066:-.028,z-.024,.051,.709);
    if(baby)m.ellipsoid(d*.036,.001,.263,.011,.009,.011,ink,7,4);
  }
  if(s.round)frown(m,0,-.057,.256,.083);
}
function jaw(m,p,s,chip){
  const {drive,prep,beat,c}=p;
  const wide=s.brick?.28:s.fire?.84:s.glass?.443:.374;
  const open=(s.mist?.523:.067)+.132*prep+wide*drive+.049*(.5+.5*beat);
  const z=s.glass?.093:.159,y=s.glass?-.078:-.106;
  const width=s.glass?.193:.136;
  m.group(0,y,z,0,()=>{
    m.ellipsoid(0,-.011,.069,width,.019+.082*open,.127,ink,12,7);
    m.group(0,-.016,.006,0,()=>{
      m.ellipsoid(0,-.016,.072,width,.043,.126,s.pale,11,7);
      m.ellipsoid(0,.017,.095,width*.751,.016,.089,0xdd4260,10,6);
      if(s.jade||s.mist||s.stone)jadeRuff(m,c,s);
      else if(s.long&&!s.night)for(let j=-1;j<=1;j++)tuft(m,j*.04,-.027,.131,j?.481:.648,j<0?-1:1,s.pale,s.pale,Math.PI+.292*j);
    },1,open);
    if(!chip)for(const d of sides){
      m.curve([[width*.711*d,0,.132,.023,snow],[width*.73*d,-.041,.152,.019,cream],
        [width*.74*d,-(s.glass?.118:.081),.172,.001,cream]],7);
    }
  });
  if(s.fire&&(drive>.31||p.windup)&&!p.spent)m.group(0,-.142,.324,0,()=>flame(m,0,0,0,.136+.379*drive,0xff8132,p.t),1,1.592);
}

export function dragonHead(m,p,s) {
  const {drive,prep,c,beat}=p;
  sculpture(m,'head/'+p.key+'/'+p.c,q=>profile(q,p,s));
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
