// The Colossus' skeleton is a cage with its own cold light. Keep space
// between the ribs and expose more of the core when the chest breaks.
import {illuminated,surface} from '../../preview-3d/surfaces.js';
import {bead,sides,pearl,cream,ice,gold,gem} from './forms.js';
import {ink,coronet} from './finish.js';
const amber=0xaa693e,ivory=0xffd995,light=0xfff1c7,deep=0x063860,blue=0x008eee;
function littleSkull(m,x,y,z,d,r) {
  m.group(x,y,z,d,()=>{
    m.ellipsoid(0,0,0,.078,.077,.067,ivory,9,6);
    m.ellipsoid(0,.02,.011,.073,.066,.063,light,10,5);
    for (const k of sides){
      m.ellipsoid(.031*k,-.006,.065,.026,.032,.019,ink,8,5);
      m.ellipsoid(.016*k,-.064,.053,.013,.031,.016,pearl,7,5);
    }
    m.tri([-.01,-.045,.073],[0,-.023,.075],[.014,-.045,.073],ink);
  },r);
}
export function ribcage(m,p,chip){
  const {c}=p;
  m.ellipsoid(0,.014,-.012,.173,.215,.144,deep,13,9);
  m.ellipsoid(0,.009,.047,.164,.197,.134,0x0060b3,13,9);
  for(let j=0;j<5;j++){
    const y=(j-2)*.073;
    m.ellipsoid(0,y,.081,.149-.008*(j-2)**2,.036,.107,blue,12,6);
    surface(m,illuminated.sign,()=>m.ellipsoid(0,y,.119,.094,.021,.076,ice,10,6));
  }
  m.curve([[0,-.161,-.119,.042,amber],[0,-.004,-.183,.043,c],[0,.27,-.117,.051,ivory]],8);
  for(let j=0;j<6;j++){
    const y=j*.067-.135,r=.037+.02*Math.sin(j*.51);
    m.ellipsoid(0,y,-.176,r,.032,r,ivory,9,6);
    if(j>2)m.curve([[0,y,-.182,.028,c],[0,y+.023,-.228,.022,ivory],[0,y+.048,-.265,.003,light]],7);
  }
  for(const d of sides){
    for(let j=0;j<5;j++){
      const y=-.132+.074*j,x=(.218-.006*(j-3)**2)*d;
      const split=chip&&d===-1&&j<4;
      const rib=[[0,y+.025,-.183,.017,amber],[x*.83,y+.043,-.115,.024,c],[x,y+.033,.012,.027,light],
        [x*.882,y-.019,.141,.023,ivory],[d*.091,y-.023,.201,.024,light],[d*.016,y+.016,.215,.019,ivory]];
      if(split){
        m.curve(rib.slice(0,3).concat([[x*.937,y+.013,.066,.002,amber]]),7);
      }else m.curve(rib,9);
    }
    m.curve([[.02*d,.201,.174,.031,light],[.12*d,.187,.115,.043,ivory],
      [.221*d,.222,.048,.037,cream],[.257*d,.196,.021,.022,amber]],8);
    m.group(.278*d,.15,.014,0,()=>{
      m.ellipsoid(0,0,0,.133,.127,.154,amber,11,6);
      m.ellipsoid(.006*d,.022,0,.134,.119,.15,c,12,7);
      for(let j=-1;j<=1;j++){
        const y=j===0?.106:.073,x=(j===0?.086:.066)*d;
        m.curve([[x*.79,.018,.093*j,.059,c],[x,y,.112*j,.044,pearl],
          [x+.022*d,y+.077,.14*j,.021,light],[x-.018*d,y+.117,.142*j,.001,light]],8);
      }
      littleSkull(m,d*.037,.002,.117,d*.421,.99);
    },1,0,-d*.224);
    m.curve([[0,-.151,.183,.028,amber],[d*.123,-.134,.15,.033,ivory],
      [d*.201,-.119,.051,.036,light],[d*.17,-.132,-.097,.023,c]],8);
    for(let i=0;i<3;i++){
      const x=d*(.114+.038*i);
      m.curve([[x,-.145,.089-.056*i,.032,amber],[x+.036*d,-.194,.093-.054*i,.041,c],
        [x+.047*d,-.263,.112-.042*i,.009,light]],8);
    }
    littleSkull(m,d*.131,-.169,.137,d*.671,.761);
    for(let j=0;j<3;j++) {
      const x=.048*j*d;
      m.curve([[x,-.14,.019,.044,ink],[x*1.12,-.211,.077,.042,j===1?0x493855:0x26233d],
        [x*1.24,-.325+.06*j,.092,.003,0x50264d]],7);
    }
  }
  m.group(0,-.156,.188,0,()=>{
    gem(m,0,0,0,.056,blue);
    const rows=[[0,-.032,.014,.008,amber],[-.008,-.073,.022,.022,ice],[0,-.111,.017,.001,deep]];
    if(!m.coarse)surface(m,illuminated.sign,()=>m.sweep(rows,5,true));
  });
  m.curve([[0,-.158,.141,.012,light],[0,-.081,.22,.021,ivory],[0,.052,.229,.019,light],[0,.17,.214,.037,pearl]],8);
}
export function crownedSkull(m,p,chip){
  const {c}=p;
  m.ellipsoid(0,.033,-.03,.168,.157,.169,c,14,9);
  m.ellipsoid(0,.046,.013,.167,.135,.172,light,15,8);
  m.ellipsoid(0,-.089,.093,.123,.091,.094,ink,12,7);
  m.ellipsoid(0,-.081,.123,.116,.076,.072,deep,12,7);
  for(const d of sides){
    m.group(.078*d,.019,.158,.412*d,()=>{
      m.ellipsoid(0,.006,0,.068,.064,.032,ink,10,6);
      m.ellipsoid(.001,.011,.014,.047,.045,.024,deep,10,6);
      if(!chip){
        surface(m,illuminated.sign,()=>{
          bead(m,-.007*d,.008,.031,.031,blue);
          bead(m,-.013*d,.013,.052,.019,ice);
        });
        bead(m,-.015*d,.017,.063,.008,pearl);
      }
      m.curve([[-d*.077,.027,.012,.017,ivory],[-d*.035,.048,.037,.029,light],
        [d*.047,.087,.031,.031,cream],[d*.071,.11,.003,.007,light]],8);
    });
    m.curve([[.058*d,-.041,.161,.032,ivory],[.14*d,-.026,.125,.033,pearl],
      [.151*d,-.014,.003,.021,c]],7);
    m.curve([[.127*d,-.052,.064,.022,amber],[.104*d,-.137,.139,.024,ivory],
      [.046*d,-.157,.18,.021,light],[0,-.151,.187,.02,cream]],7);
    m.ellipsoid(.011*d,-.019,.181,.012,.021,.013,ink,8,5);
  }
  for(let j=-2;j<=2;j++){
    if(chip&&j<0)continue;
    const x=j*.038,z=.193-j*j*.007;
    m.frustum(x,-.065,z,.012,.022,.048+.006*Math.abs(j),light,7);
    m.frustum(x,-.126,z,.02,.011,.038,ivory,7);
  }
  if(!chip)m.group(0,.139,-.003,0,()=>coronet(m,.142,ice,gold,0xb6530a),1,0,-.122);
  else m.curve([[-.09,.115,.108,.008,ink],[0,.075,.175,.005,amber],[.008,.106,.15,.011,ink],[.082,.125,.119,.002,ink]],6);
}
export function knucklePlates(m,d){
  // Branch along the metacarpals. Each plate terminates just above a
  // finger joint so a chipped gauntlet can still close around the wrist.
  for(let j=0;j<4;j++) {
    const x=d*(j-1.5)*.061;
    m.curve([[x*.31,.07,-.071,.017,amber],[x*.784,.103,-.011,.031,ivory],
      [x,.081,.079,.022,light],[x*1.086,.053,.111,.029,ivory],
      [x*1.092,.034,.146,.016,amber]],7);
    if(j===1||j===3)m.curve([[x,.066,.021,.024,ivory],[x+.007*d,.128,.019,.017,pearl],
      [x+.018*d,.159,-.019,.001,light]],7);
  }
  for(const y of [.032,.073])m.curve([[d*.124,y,-.103,.012,amber],[d*.145,y-.019,.026,.026,ivory],
    [d*.087,y-.019,.092,.019,light],[d*.026,y+.022,.116,.008,pearl]],7);
  littleSkull(m,d*.119,.012,.029,d*1.19,.72);
}
export function shinPlates(m,x,y,z,d,scale){
  m.group(x,y,z,d*.12,()=>{
    littleSkull(m,0,.009,.058,0,.681);
    for(const v of sides)m.curve([[v*.062,.056,.044,.012,amber],
      [v*.074,.019,.081,.023,ivory],[v*.068,-.058,.087,.019,light],
      [v*.021,-.116,.076,.002,pearl]],8);
  },scale);
}
export function jointsOfBone(m,x,y,z,d,k){
  m.group(x,y,z,.211*d,()=>{
    for(const j of sides){
      m.ellipsoid(.056*j,0,.061,.064,.071,.056,j===d?light:ivory,9,6);
      m.curve([[.045*j,.048,.047,.029,amber],[.061*j,.103,.038,.026,pearl],[.097*j,.146,.028,.006,light]],6);
    }
    m.ellipsoid(0,-.007,.074,.043,.062,.052,amber,8,5);
    bead(m,-.017,.018,.111,.017,light);
  },k);
}
