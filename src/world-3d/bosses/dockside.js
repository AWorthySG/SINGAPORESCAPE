import {keel,grille,gallery} from './shipyard.js';
import {joint,bead,loop,gem,shade,sides,brass,red,gold,gleam,slate,ice,cream,pearl,flame} from './forms.js';
import {gaze,blush,frown,ink,sculpture,tau} from './finish.js';

const night=0x263348, dark=0x384256, high=0xaab5ce, iron=0x596481, ember=0xff7423;
function bolt(m,x,y,z,r,hue=high){
  m.group(x,y,z,0,()=>{
    m.frustum(0,0,0,r*1.16,r,.012,ink,8);
    m.frustum(0,.011,0,r*.866,r*.776,.017,hue,6);
  },1,1.571);
}
function bars(m,x,y,z,w,h){
  m.block(x,y,z,w,h,.028,night,.007);
  const n=Math.max(2,Math.floor(w/h*.62)),dx=w/(n+.5);
  for(let j=0;j<n;j++){
    const u=x-w*.5+dx*j;
    m.quad([u,y-h*.466,z+.015],[u+dx*.557,y-h*.466,z+.015],
      [u+dx,y+h*.466,z+.015],[u+dx*.433,y+h*.466,z+.015],gold);
  }
}
function hook(m,chip,r){
  m.frustum(0,-.057,0,.044,.024,.066,iron,9);
  if(chip)return;
  if(r)m.group(0,0,0,0,()=>{
    for(const d of sides)m.curve([[0,-.044,0,.032,iron],[0,-.187,0,.026,iron],
      [.101*d,-.16,0,.021,brass],[.149*d,-.083,0,.002,gold]],7);
    m.rod(-.113,-.074,0,.113,-.074,0,.016,gold,7);
    loop(m,0,-.012,0,.033,.033,.011,brass,12);
  },1.113);
  else m.curve([[0,-.077,0,.031,iron],[-.041,-.124,0,.027,dark],[0,-.166,0,.029,iron],
    [.079,-.146,0,.022,high],[.097,-.091,0,.001,steel]],8);
}
const steel=0xbbc7cf;
function derrick(m,p,s){
  const {prep,drive,beat,c}=p;
  const h=.892,z=s.rail?.019:-.061;
  const port=p.art==='lair_tuas_crane_colossus';
  const angle=(s.rail?.566:port?.329:.088)+(s.rail?.419:.716)*prep-(s.rail?.71:.33)*drive;
  const length=s.rail?.827:port?.671:.562;
  const radius=s.rail?.084:.058;
  const tackle=()=>joint(m,p,1,0,-.058,.026,.106,chip=>{
    m.block(0,0,0,.146,.106,.099,iron,.017);
    bars(m,0,0,.066,.131,.074);
    if(port){
      // Twin cargo claws turn on their pins and close on the hit.
      for(const d of sides){
        m.group(.039*d,-.034,0,0,()=>{
          m.curve([[0,.018,0,.027,iron],[.036*d,-.061,0,.031,gold],
            [.073*d,-.134,0,.022,c],[.046*d,-.161,0,.018,iron],
            [0,-.166,0,.001,high]].slice(0,chip&&d>0?2:5),8);
          bolt(m,0,0,.048,.028);
        },1,0,d*(.29+.42*prep-.559*drive));
      }
      bead(m,0,-.046,.044,.042,gold);
    }else if(s.rail)m.group(0,-.006,.004,.103*beat,()=>hook(m,chip,false),1.369);
    else hook(m,chip,false);
  });
  // Breaking a line should never take the second target with it.
  if(p.spent)m.group(.427,.186,.25,-.401,tackle,1,.414,.31);
  const handle=chip=>{
    const l=length*(chip?.616:1);
    for(const d of sides){
      m.block(l*.5,radius*d,0,l,.036,.16,c,.008);
      if(!chip)m.rod(0,(radius+.015)*d,.071,l,(radius+.015)*d,.071,.008,gold,6);
    }
    if(port){
      m.rod(.069,.026,0,-.033,.243,0,.039,iron,8);
      m.rod(-.033,.242,-.08,-.033,.242,.08,.046,gold,9);
      for(const d of sides){
        m.rod(-.033,.261,.045*d,l,.083,.052*d,.011,iron,6);
        m.rod(-.033,.261,.045*d,-.212,-.007,.053*d,.012,iron,6);
      }
      m.block(-.138,-.029,0,.319,.063,.122,c,.019);
      m.block(-.243,-.071,0,.13,.172,.212,iron,.022);
      bars(m,-.24,-.088,.108,.104,.069);
    }
    if(s.rail){
      // A plated port crane with an angled hazard band and hoist drum.
      m.block(l*.5,0,0,l,.159,.133,ember,.022);
      for(const d of sides){
        for(let i=0;i<4;i++){
          const x=.088+i*l*.225,z=.07*d;
          m.quad([x,-.061,z],[x+.068,-.061,z],[x+.133,.061,z],[x+.065,.061,z],i%2?gold:night);
        }
        m.rod(.037,.104,d*.04,l-.074,.118,d*.033,.009,iron,5);
      }
      m.rod(.092,0,-.114,.092,0,.115,.095,iron,12);
      bolt(m,.092,0,.108,.073);
    }else{
      // A lighter triangulated lattice, visible from both sides.
      for(let i=0;i<5;i++)for(const d of sides){
        m.rod(i*l/5,.057*(i%2?-1:1),d*.057,(i+1)*l/5,.057*(i%2?1:-1),d*.057,.016,night,6);
      }
      m.rod(.036,0,-.091,.036,0,.091,.074,brass,9);
    }
    if(!chip){
      m.block(l,0,0,.121,.162,.183,s.rail?ember:gold,.017);
      bolt(m,l,0,.091,.043);
    }
  };
  const whole=()=>{
    handle(false);
    m.group(length,0,0,0,()=>{
      const long=(s.rail?.473:port?.406:.283)+.081*prep+(s.rail?.143:.246)*drive;
      const lift=chip=>{
        for(const d of sides)m.rod(d*.035,0,0,d*.029,-long*(chip?.347:1),0,.011,night,6);
      };
      joint(m,p,2,0,-long*.539,0,.093,lift);
      if(p.spent)return;
      m.group(0,-long,0,0,tackle);
    },1,-.634*drive,-angle+(s.rail?.19:.068)*beat+.417*drive);
  };
  m.group(s.rail?-.11:.099,h,z,(s.rail?-.159:.063)-.913*drive,whole,1,0,angle);
}
function tread(m,p,d,s){
  const {step,c}=p;
  if(s.rail) {
    const x=d*.294;
    m.block(x,.097,0,.123,.169,.674,night,.043);
    for(let i=-1;i<=1;i++)m.group(x,.087,.217*i,d*1.571,()=>{
      m.group(0,0,.019,0,()=>{
        m.frustum(0,0,0,.108,.108,.149,iron,12);
      },1,1.571);
      bolt(m,0,0,.097,.066);
    },1,0,step*.97);
    return;
  }
  for(const j of sides){
    const x=.273*d,h=.076+Math.max(0,j*step*d)*.083,z=.176*j+.079*d*j*step;
    m.rod(.149*d,.376,.124*j,x,h,z,.079,iron,9);
    m.rod(x,h,z,.261*d,.264,.161*j,.103,s.ship?slate:c,8);
    m.block(x,h,z+.037,.173,.131,.21,s.ship?night:iron,.029);
    m.block(x,h-.034,z+.026,.193,.061,.248,night,.018);
    if(j>0)bolt(m,x,h+.126,z+.093,.033,s.ship?brass:high);
  }
}
function pilot(m){
  // Sloped pilot and paired buffers on a broad rail undercarriage.
  for(const d of sides){
    m.rod(d*.254,.312,.286,d*.254,.312,.397,.032,night,8);
    m.rod(d*.254,.312,.388,d*.254,.312,.425,.068,iron,10);
    bolt(m,d*.254,.312,.428,.032);
    m.block(d*.301,.451,.277,.137,.089,.071,night,.016);
    m.rod(d*.301,.451,.304,d*.301,.451,.331,.033,gleam,9);
    for(let i=0;i<7;i++){
      const x=(i+.22)*.063*d,z=.459-.017*i;
      m.rod(x*.836,.244,z-.082,x,.079,z,.028,i%2?ember:dark,6);
    }
    m.rod(0,.073,.473,d*.423,.073,.349,.022,high,7);
    m.rod(0,.263,.381,d*.36,.263,.273,.026,ember,7);
    m.frustum(d*.243,.864,-.187,.044,.044,.372,dark,10);
    m.frustum(d*.243,1.043,-.187,.061,.061,.043,iron,10);
    m.frustum(d*.243,1.061,-.187,.047,.047,.014,night,10);
  }
}
function stays(m){
  // Twin A-frames, counterweight and diagonal bracing.
  for(const d of sides){
    const x=d*.236-.111;
    m.rod(x,.731,.141,x,1.071,-.118,.026,red,7);
    m.rod(x,.713,-.231,x,1.071,-.118,.027,brass,7);
    for(let i=0;i<3;i++)m.rod(x,.849+i*.064,.041-i*.049,x,.849+i*.064,-.181+i*.024,.009,night,6);
    bolt(m,x,1.072,-.097,.041,gold);
  }
  m.rod(-.362,1.07,-.116,.131,1.07,-.116,.035,night,8);
  m.block(-.117,.637,-.289,.578,.185,.152,dark,.027);
  bars(m,-.117,.637,-.204,.529,.117);
}
function cab(m,p,s,chip){
  const {c}=p;
  const base=s.rail?.351:.283,frame=s.rail?ember:c;
  m.block(0,.26,0,base*2.38,.177,.514,night,.046);
  m.block(0,.336,0,base*2.253,.116,.543,frame,.024);
  bars(m,0,.31,.28,base*1.923,.106);
  m.block(-.042,.539,.018,base*1.92,.363,.458,frame,.042);
  m.block(-.042,.551,.116,base*1.744,.274,.293,s.rail?night:cream,.052);
  if(chip)return;
  for(const d of sides){
    const x=d*base*.816;
    m.rod(x,.343,.251,x-.05,.757,.169,.033,frame,7);
    m.rod(x,.344,-.201,x-.05,.747,-.173,.033,frame,7);
    const side=d*base-.05;
    m.group(side,.571,-.014,d*1.571,()=>{
      m.block(0,0,0,.28,.222,.026,0x29435a,.012);
      m.block(0,.026,.016,.244,.137,.02,0x446d8c,.009);
      if(!m.coarse){
        m.rod(-.091,-.022,.029,-.041,.081,.029,.006,0xacdfee,5);
        m.rod(-.062,-.022,.029,-.019,.065,.029,.003,0xddf8ff,5);
        m.block(.063,-.071,.024,.081,.019,.019,iron,.008);
        for(const sign of sides)bolt(m,.11*sign,-.079,.021,.011);
      }
    });
    if(!m.coarse)for(let i=0;i<4;i++)m.rod(d*base, .346,-.186+i*.079,d*base,.293,-.186+i*.079,.012,iron,6);
    if(!s.rail)bolt(m,x,.384,.249,.042);
  }
  grille(m,p,s,base);
  if(p.art==='lair_tuas_crane_colossus'){
    m.block(-.031,.73,0,.611,.055,.465,gold,.02);
    m.ellipsoid(-.067,.747,-.051,.226,.163,.171,0x27b7ac,14,8);
    for(const d of sides){
      m.block(d*.309,.392,.116,.17,.136,.323,0xf0c954,.021);
      m.block(d*.311,.414,.282,.101,.072,.031,0x8e4023,.01);
      m.ellipsoid(.327*d,.419,.284,.036,.032,.036,gleam,8,5);
    }
    for(let i=-1;i<=1;i++)m.curve([[-.263,.339+.019*i,.301,.009,0xc4faf3],
      [-.102,.377+.019*i,.302,.014,cream],[.001,.315+.019*i,.302,.012,0xd5ffef],
      [.13,.35+.016*i,.298,.008,cream]],6);
    return;
  }
  m.block(-.057,.732,0,base*2.08,.091,.494,gold,.024);
  if(s.rail){
    pilot(m);
    m.block(-.263,.619,-.144,.276,.426,.306,c,.014);
    for(const d of sides){
      const y=.581+.087*d,steel=d>0?0x2778ad:0x973b2d;
      m.block(-.428,y,-.167,.201,.172,.291,steel,.014);
      for(let j=-2;j<=2;j++)m.box(-.428+j*.036,y,-.019,.016,.147,.018,shade(steel,1.471));
    }
    for(const x of [-.438,-.29])m.rod(x,.164,.316,x+.049,.804,.23,.013,shade(gold,.816),6);
    if(!m.coarse)for(let i=0;i<9;i++){
      const x=-.438+.0054*i,y=.172+.078*i,z=.316-.01*i;
      m.rod(x,y,z,x+.148,y,z,.009,cream,5);
    }
    for(let j=0;j<=4;j++)m.rod(-.392,.153+.091*j,.16,-.249,.153+.091*j,.16,.012,high,5);
    for(const x of [-.399,-.249])m.rod(x,.089,.149,x,.749,.149,.015,high,6);
    for(let i=0;i<3;i++)m.rod(-.361+.109*i,.813,.087,-.361+.109*i,.921,.087,.009,gold,6);
    m.rod(-.381,.921,.087,-.136,.921,.087,.011,gold,6);
  }else{
    stays(m);
    m.block(-.111,.864,-.014,.551,.207,.286,0xcc2828,.013);
    for(let i=-3;i<=3;i++)m.box(-.105+i*.064,.864,.137,.022,.177,.024,0xf34432);
    for(const h of [.763,.964])m.box(-.111,h,.131,.579,.026,.037,0x8c2326);
    for(const d of sides){
      m.rod(d*.327,.29,.089,d*.321,.718,.016,.032,iron,8);
      m.rod(d*.327,.29,.089,d*.324,.501,.051,.048,gold,8);
      m.block(d*.333,.35,.126,.106,.087,.185,c,.018);
      bolt(m,d*.33,.347,.203,.028);
    }
  }
}

function hull(m,p,chip){
  const {c,k}=p;
  keel(m,p,chip);
  if(chip)return;
  for(const d of sides){
    m.rod(.217*d,.691,.106,.208*d,.817,.097,.011,high,5);
    m.rod(.218*d,.691,-.314,.208*d,.817,-.314,.011,high,5);
    m.rod(.208*d,.817,.097,.208*d,.817,-.314,.009,cream,6);
  }
  for(let i=0;i<2;i++){
    const z=-.224-i*.201;
    m.frustum(0,.831,z,.086,.077,.25,k,11);
    m.frustum(0,.941,z,.082,.077,.069,night,11);
  }
  m.block(0,.772,.147,.367,.132,.328,cream,.018);
  m.block(0,.861,.142,.246,.081,.233,cream,.008);
  for(let i=-2;i<=2;i++)m.box(i*.061,.782,.314,.041,.052,.009,night);
  m.frustum(0,.976,.161,.019,.014,.226,brass,8);
  m.rod(-.115,1.034,.164,.115,1.034,.164,.014,night,7);
  bead(m,0,1.097,.159,.019,red);
}
function lighthouse(m,p,chip){
  const {c}=p;
  m.lathe([[.016,.371,.361,night],[.056,.341,.336,c],[.107,.337,.333,cream],[.377,.291,.289,c],
    [.496,.271,.264,cream],[.599,.249,.238,night],[.631,.317,.306,brass],[.654,.311,.307,gold],
    [.677,.258,.241,cream],[.694,.229,.228,cream],[.697,0,0]],16,true);
  if(!chip)gallery(m,p);
  m.block(0,.208,.326,.129,.139,.034,brass,.012);
  m.ellipsoid(0,.277,.326,.064,.066,.019,brass,9,6);
  m.block(0,.219,.351,.084,.106,.021,gold,.009);
  m.rod(0,.158,.368,0,.317,.368,.007,brass,6);
  m.rod(-.061,.244,.368,.061,.244,.368,.009,brass,6);
  if(!chip)for(let i=0;i<12;i++) {
    const a=i*tau/12;
    m.group(0,0,0,a,()=>{
      m.rod(0,.638,.291,0,.751,.294,.008,brass,5);
      m.rod(0,.753,.294,.147,.753,.254,.009,brass,5);
      m.rod(0,.673,.219,0,.959,.219,.011,brass,6);
      if(i%2===0)m.rod(0,.681,.219,.111,.933,.191,.008,brass,5);
    });
  }
  m.lathe([[.919,.256,.256,brass],[.951,.283,.283,red],[.974,.279,.279,c],[1.098,.069,.069,brass],[1.112,0,0]],16,true);
  bead(m,0,1.127,0,.044,red);
}
function gantry(m,p,s){
  const {drive,prep,beat,c,k}=p;
  joint(m,p,0,0,.573,.112,.204,chip=>sculpture(m,p.key+'/gantry/'+c+'/'+chip,q=>{
    if(s.beacon)return lighthouse(q,p,chip);
    if(s.ship)return hull(q,p,chip);
    return cab(q,p,s,chip);
  }));
  const y=s.beacon?.48:s.ship?.535:.539;
  if(s.beacon&&!p.arm){
    // The Fresnel lens turns behind the brass mullions.
    m.group(0,.812,0,p.t*1.87+.31*drive,()=>{
      for(const d of sides){
        m.ellipsoid(0,0,.174*d,.084,.091,.036,gold,11,7);
        m.ellipsoid(0,0,.193*d,.052,.073,.028,gleam,10,6);
      }
    });
  }
  for(const d of sides){
    const x=s.rail||!s.ship&&!s.beacon?-.047:0;
    const z=s.beacon?.258:s.ship?.534:.274;
    m.group(x,0,0,0,()=>{
      gaze(m,d*.099,y,z,.037,1.18,s.rail?0xa1e2ff:ink,s.ship?.548:.214);
      if(!s.rail)blush(m,d*.148,y-.071,z-(s.beacon||s.ship?.021:0),.043,.299);
    });
  }
  if(!s.ship)frown(m,s.beacon?0:-.047,y-.067,s.beacon?.289:.268,.052);
  if(s.beacon){
    joint(m,p,2,0,.834,.081,.142,chip=>{
      m.frustum(0,.807,0,.214,.213,.219,chip?0x635561:p.windup?0xff9335:0xffda55,12);
      if(!chip&&!m.coarse)for(let j=0;j<5;j++)
        m.frustum(0,.731+.037*j,0,.218,.216,.008,0xfff39e,14);
      if(!chip)m.group(0,.812,0,p.t*2.182,()=>{
        m.ellipsoid(0,0,.177,.074,.093,.057,gleam,11,6);
        m.ellipsoid(0,0,.219,.046,.067,.024,cream,10,6);
      });
    });
  }
  if(!s.beacon&&!s.ship)return derrick(m,p,s);
  for(const d of sides)m.group(d*.274,.446,0,-d*.211,()=>{
    const swing=d<0?drive:drive*.681;
    const x=d*((s.beacon?.279:.226)+.069*prep);
    const y=-.143+(s.beacon?.102*d+.05*beat:0)+.162*prep+.119*swing;
    const z=.094+.339*swing;
    const arm=chip=>{
      m.rod(0,0,0,d*.183,.014,.047,.097,night,10);
      m.rod(d*.183,.014,.047,x,y,z,.066,chip?iron:brass,10);
      m.ellipsoid(.133*d,.012,.049,.093,.102,.095,brass,10,7);
      bolt(m,.137*d,.019,.139,.047);
    };
    if(s.beacon)for(let i=0;i<5;i++){
      const u=i/4;
      m.group(d*.161*(1-u)+u*x,(1-u)*.003+u*y-.071*Math.sin(Math.PI*u),z*u+.073,i%2*1.11,()=>
        loop(m,0,0,0,.033,.041,.009,i%2?night:brass,8));
    }
    const catchArm=d<0;
    if(catchArm)joint(m,p,1,d*.159,.009,.081,.117,arm);else arm(false);
    m.group(x,y,z,0,()=>{
      if(!catchArm&&s.ship)joint(m,p,2,0,-.13,.021,.122,chip=>hook(m,chip,true));
      else hook(m,catchArm&&p.maim,true);
    },1,-swing*1.327,d*.117*beat);
  });
}
export function crane(m,p) {
  const key=p.key;
  const s={rail:key==='railstorm',beacon:key==='beacon_keeper',ship:key==='titan_of_the_strait'};
  if(!s.beacon)for(const d of sides)tread(m,p,d,s);
  m.group(0,.017*Math.abs(p.step),.094*p.drive,.084*p.beat,()=>gantry(m,p,s),1,.107*p.drive-.097*p.prep,.016*p.step);
}
