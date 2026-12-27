import {joint,sides,shade,bead,gem,gold,gleam,brass,leaf,rosette,blossom,pink,red,teal,dark,cream,loop} from './forms.js';
import {blush,coronet,frown,pad,gaze,sculpture,tau,ink,rouge} from './finish.js';

const moss=0x7cb526,light=0xbcde39,lichen=0x669529,plum=0x6b2e72,rope=0xc64128;
function lawn(m,x,y,z,w){
  m.group(x,y,z,0,()=>{
    m.ellipsoid(0,0,0,.118,.061,.093,lichen,11,6);
    for(let j=0;j<7;j++){
      const a=tau*j/7;
      m.ellipsoid(.084*Math.sin(a),.028+.017*(j%2),.057*Math.cos(a),.056,.04,.052,j%2===0?light:moss,9,5);
    }
  },w);
}
function tadpole(m,d,x,z,r){
  m.group(x,.05,z,.328*d,()=>{
    m.curve([[0,0,0,.05,moss],[.043*d,.006,-.041,.031,lichen],[.061*d,.041,-.096,.014,moss],
      [.119*d,.066,-.121,.001,light]],7);
    m.ellipsoid(0,0,.016,.062,.053,.062,0xb7c735,9,6);
    m.ellipsoid(0,-.005,.024,.062,.045,.066,cream,9,6);
    for(const j of sides)gaze(m,.027*j,.014,.083,.011,0);
    blush(m,-.032,-.003,.078,.014,.463);
  },r);
}
function drum(m,p,chip){
  m.group(0,.171,.342,0,()=>{
    m.lathe([[-.127,0,0,ink],[-.113,.122,.12,brass],[-.061,.191,.151,plum],
      [.031,.203,.183,red],[.096,.204,.187,gold],[.119,.211,.19,cream],[.129,0,0]],15);
    if(!chip)for(let i=0;i<10;i++){
      const a=tau*i/10;
      m.group(0,0,0,a,()=>{
        m.rod(-.052,.091,.191,0,-.07,.166,.011,gold,5);
        m.rod(0,-.07,.166,.052,.091,.191,.011,gold,5);
        bead(m,0,-.063,.171,.017,gleam);
      });
    }
  },chip?.786:1,.191);
  if(!chip)for(const d of sides)m.curve([[d*.103,.234,.372,.046,plum],[d*.152,.181,.411,.033,plum],
    [d*.257,.041,.462,.018,0x703c89],[d*.299,.062,.439,.001,gleam]],8);
}
function bronze(m,p,chip) {
  if(chip) {
    m.frustum(0,0,0,.111,.124,.061,brass,11);
    return;
  }
  m.lathe([[-.137,.104,.102,brass],[-.116,.197,.183,gold],[-.087,.194,.181,gleam],
    [-.061,.157,.16,brass],[.019,.156,.154,0xe69327],[.115,.121,.119,gold],[.129,.111,.108,brass],
    [.159,.053,.049,brass],[.166,0,0]],16,true);
  loop(m,0,.201,0,.046,.059,.014,gold,11);
  for(let j=0;j<7;j++){
    const a=tau*j/7;
    m.group(.147*Math.sin(a),.034,.142*Math.cos(a),a,()=>blossom(m,0,0,0,.041,gold,brass));
  }
  m.ellipsoid(0,-.141,0,.047,.048,.048,dark,8,5);
}
function cheeks(m,p,s,chip){
  const face=s.quarry?0x72747c:s.stone?0xc1b192:s.jade?0x83c297:s.pond?0xbaca31:p.c;
  const lip=s.stone?0xe1cfad:0xffe49c;
  m.ellipsoid(0,.039,-.021,.272,.186,.195,face,16,8);
  m.ellipsoid(0,-.017,.027,.316,.17,.226,face,16,9);
  m.ellipsoid(0,-.097,.061,.26,.115,.18,lip,15,8);
  for(const d of sides){
    m.ellipsoid(.154*d,.137,.021,.121,.126,.116,face,13,7);
    if(s.quarry&&!chip){
      m.ellipsoid(.184*d,.199,-.01,.114,.059,.118,moss,9,5);
      m.curve([[.063*d,.201,.012,.041,0x5f8822],[.092*d,.301,-.091,.031,lichen],
        [.127*d,.329,-.156,.002,light]],7);
      for(let i=0;i<3;i++)bead(m,(.187+.039*i)*d,.182,.084,.024,i===2?0xe6ba34:lichen);
    }
    if(s.drum)m.ellipsoid(d*.141,.093,.133,.114,.122,.074,plum,11,6);
    gaze(m,d*.134,.087,s.drum?.192:.178,s.drum?.083:.038,s.drum?.981:1,ink,.427);
    const brow=s.jade?0x407c54:shade(face,.771);
    if(s.jade||s.pond)m.curve([[d*.047,.11,.181,.024,brow],[d*.116,.178,.155,.042,face],
      [d*.194,.19,.083,.038,brow],[d*.251,.158,.011,.007,face]],9);
    if(!s.drum)blush(m,.209*d,-.014,.196,s.pond?.068:.058,.763);
    bead(m,.043*d,.047,.239,.009,ink);
  }
  if(s.stone&&!chip)lawn(m,0,.207,-.081,.983);
  if(s.drum||s.pond)m.group(0,.209,0,0,()=>coronet(m,s.pond?.103:.127,s.pond?0xb76629:0xb76bd0),1,.281);
  if(s.pond){
    for(const d of sides)for(let j=0;j<4;j++)bead(m,d*.201,.163-.034*j,-.034,.034,j%2?light:moss);
  }
}
function tongue(m,p,stone,pond,chip){
  const t=p.drive;
  if(t<.06){
    if(pond){
      m.ellipsoid(0,-.022,.223,.109,.073,.048,ink,12,6);
      m.ellipsoid(0,-.056,.254,.076,.033,.022,rouge,10,5);
    }else frown(m,0,-.016,.239,.101);
    return;
  }
  m.ellipsoid(0,-.026,.218,.116,.046+t*.048,.049,dark,13,7);
  const reach=(chip?.193:stone?.647:.538)*t;
  m.curve([[0,-.034,.25,.031,red],[.039,-.073,.309,.036,rouge],[0,-.071,.273+reach*.651,.022,red],
    [-.032,-.042,.304+reach,.041,rouge]],8);
  m.ellipsoid(-.029,-.049,.305+reach,.06,.038,.056,rouge,9,6);
}
const frogs={
  jade_bellkeeper:{jade:1},nipa_drummer:{drum:1},kranji_bullfrog_emperor:{pond:1},ubin_stone_frog:{stone:1},
};
export function frog(m,p){
  const s=p.art==='lair_ubin_stone_frog'?{stone:1,quarry:1}:frogs[p.key];
  const bob=.031*Math.max(0,p.beat);
  const jump=Math.max(0,p.step*.137)+Math.sin(Math.PI*p.swing)*.121;
  const base=.317+.42*bob-.066*p.prep;
  m.group(0,jump,.158*p.drive,0,()=>{
    const lift=base+.196+.043*p.prep;
    joint(m,p,0,.093,s.jade?lift+.112:base+.117,s.jade?.217:-.119,.153,chip=>{
      m.ellipsoid(0,base,-.062,.298,.312,.291,p.c,15,8);
      if(s.quarry&&!chip)for(const d of sides){
        for(let j=0;j<4;j++){
          const x=d*(.311+.05*Math.sin(j)),z=-.249+.148*j;
          m.ellipsoid(x,.146,z,.152,.137,.13,j%2?0x666269:0x95958b,8,5);
          lawn(m,x,.228,z,.784);
        }
      }
      if(s.stone&&!chip)lawn(m,.162,base+.017,-.246,.938);
      if(s.pond||s.drum)for(const d of sides){
        if(!chip||d<0)for(let i=0;i<3;i++)leaf(m,d*.052,base+.173,-.052,d*(1.643+i*.46),.474,
          i%2?moss:lichen,-.183,.493);
      }
      if(s.pond&&!chip){
        m.curve([[-.207,.289,-.137,.013,moss],[-.372,.542,-.133,.022,moss],
          [-.397,.753,-.109,.009,lichen]],7);
        blossom(m,-.392,.741,-.113,.117,pink,gold,8);
        blossom(m,-.231,.364,.149,.061,pink,gleam,7);
      }
      m.group(0,lift,.104,.067*p.step,()=>{
        sculpture(m,p.key+'/brow/'+p.c+'/'+chip,q=>cheeks(q,p,s,chip));
      },1,-.115*p.prep);
    });
    m.group(0,lift,.104,.067*p.step,()=>{
      if(s.jade)tongue(m,p,false,false,false);
      else joint(m,p,1,0,-.038,.241+p.drive*.481,.119,chip=>tongue(m,p,s.stone,s.pond,chip));
    },1,-.115*p.prep);
    const belly=chip=>{
      const draw=s.pond?(chip?.007:.071+.057*p.prep+.027*p.beat):.024;
      m.ellipsoid(0,base-.061,.103,.219+draw*.411,.212+draw*.451,.162+draw,chip?0xc29765:0xffe7b4,14,8);
    };
    if(s.pond)joint(m,p,2,0,base-.029,.311,.143,belly);
    else belly(false);
    for(const d of sides){
      const leg=chip=>{
        m.ellipsoid(d*.221,.181,-.101,.161,.179,.211,chip?p.k:p.c,13,8);
        pad(m,d*.293,.066,.031,.101,p.c,null);
        if(s.stone&&!chip)lawn(m,.241*d,.337,-.056,.844);
        if(s.pond)for(let i=-1;i<=1;i++)bead(m,d*.329,.176+.047*i,-.011+.085*i,.038,lichen);
      };
      if(s.stone)joint(m,p,2,.246*d,.209,-.106,.146,leg);
      else leg(false);
      const front=chip=>{
        const impact=Math.max(0,1-Math.abs(p.swing-.511-.099*d)*7.867);
        const y=s.drum?.311+.169*p.prep-.089*impact:.047+.115*Math.max(0,d*p.step);
        const x=d*(s.drum?.086:.242),z=s.drum?.382:.201;
        m.curve([[d*.143,base+.043,.021,.059,p.c],[d*.242,base-.026,.122,.071,p.c],
          [x,y+.047,z-.04,.058,p.c],[x,y,z,.039,p.c]],9);
        for(let i=-1;i<=1;i++) {
          m.ellipsoid(x+.034*i,y,z+.029,.027,.036,.067,chip?p.k:s.drum?cream:p.c,8,5);
        }
      };
      if(s.jade)joint(m,p,1,.233*d,.064,.229,.103,front);else front(false);
    }
    if(s.drum)joint(m,p,2,0,.166,.386,.149,chip=>drum(m,p,chip));
    if(s.jade){
      for(let j=0;j<=28;j++){
        const a=tau*j/28;
        bead(m,.3*Math.sin(a),.31-.086*Math.cos(a),.341*Math.cos(a),.037,j%2===0?rope:0xdf7347);
      }
      gem(m,0,.219,.345,.077,gold);
      m.group(.217,.597,-.202,.416,()=>{
        joint(m,p,2,0,0,.136,.147,chip=>bronze(m,p,chip));
      },1.355,-.059+.36*p.drive,.103*p.beat+.251);
    }
  });
  if(s.pond)for(const d of sides){
    tadpole(m,d,d*.343,.248,.993);
    tadpole(m,d,d*.442,.117,.779);
  }
}
