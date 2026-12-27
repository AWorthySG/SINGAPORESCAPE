import {joint,sides,shade,gem,badge,blossom,rosette,loop,bead,cream,brass,gleam,gold,ice,dark,teal,pink,pearl} from './forms.js';
import {gaze,tuft,coronet,sculpture,blush,rouge,ink,pad} from './finish.js';

const rice=0xfff3dc,bun=0xffe4a1,orange=0xfc922d,herb=0x59b341,berry=0xb83951;
const wood=0xb96731;

// Each grain grows out from the stalk. The outside row catches the light.
export function earOfCorn(m,x,y,z,angle,size,bend=.237){
  m.group(x,y,z,0,()=>{
    const end=.112*bend;
    m.curve([[0,-.188,0,.012,brass],[0,.071,0,.012,gold],[end,.198,0,.008,gleam],
      [end*2,.266,0,.001,gold]],6);
    for(let i=0;i<4;i++){
      const d=i%2?1:-1;
      m.group(end*i*.241,.007+i*.052,0,0,()=>{
        m.ellipsoid(d*.018,.028,0,.023,.052,.026,i%2?0xf0a33b:0xffd958,8,5);
        if(!m.coarse)m.ellipsoid(d*.014,.033,.021,.007,.023,.007,gleam,6,3);
      },1,0,-d*.534);
    }
  },size,-.094,angle);
}
function meal(m,p,jade,broken,down){
  const z=.348,base=jade?0x397b3a:berry;
  m.group(.038,.006,z,0,()=>{
    m.lathe([[.009,0,0,brass],[.013,.158,.145,base],[.043,.148,.142,base],[.074,.121,.11,brass],
      [.091,.143,.131,base],[.169,.205,.184,gold],[.188,.213,.19,gleam],[.207,.203,.176,base],[.198,.174,.143,base],[.103,.11,.086,base],[.094,0,0]],15,true);
    gem(m,0,.126,.166,.053,gleam);
    if(broken)return;
    for(let i=-1;i<=1;i++)m.ellipsoid(.09*i,.173+.048*down+.016*Math.abs(i),.043,.066,.061-.028*down,.076,
      jade?rice:[0xffbfae,pearl,0xd6f197][i+1],10,6);
  });
}
function ribbon(m,p,h,chip){
  const trail=.044*Math.sin(p.t*3.741);
  for(const d of sides) {
    const cols=[cream,0x9cd547,0x87d635,gold];
    for(let i=0;i<3;i++){
      if(chip&&i>0)continue;
      const y=h+.051*i;
      m.curve([[.107*d,h,.161,.079,gold],[.209*d,y-.084,.062,.081,cols[i]],
        [.268*d,y-.183,-.101,.092,cols[i]],[.232*d,y-.183+trail,-.277,.056,cols[i+1]],
        [d*(.259+.034*i),y-.199+trail,-.453,.022,gleam],[d*.314,y-.241,-.519,.002,gold]],8);
    }
  }
  blossom(m,-.184,h-.04,.202,.079,herb,gleam);
}
function otterCatch(m,p,y,z) {
  m.group(0,y,z,-.13,()=>{
    const end=.025*Math.sin(8*p.t);
    m.curve([[0,-.162,end,.012,0x4f809a],[0,-.113,0,.043,0x52b3be],
      [0,.022,0,.085,0x87cff6],[0,.096,0,.066,0xaeedff],[0,.153,0,.001,0x74b3ea]],13);
    for(const d of sides){
      m.tri([0,-.126,0],[d*.074,-.197,end-.024],[0,-.182,end],0x60bed1);
      bead(m,d*.039,.099,.042,.016,dark);
      m.curve([[d*.041,.037,.01,.024,0x297fbd],[d*.094,.023,.028,.02,ice],[d*.115,-.018,.016,.004,ice]],7);
    }
  },1,-.146,-.354-.331*p.drive);
}
function cheeks(m,p,otter,harvest,jade){
  const {c,k}=p;
  const regent=!jade&&!otter&&!harvest;
  const face=otter?0xb56538:jade?0xfff5cc:harvest?0xffcb70:0xf6a0b8;
  m.lathe([[-.193,0,0,face],[-.158,.177,.142,face,.024],[-.088,.273,.202,face,.021],
    [-.016,.282,.228,face,.008],[.086,.243,.218,face],[.166,.171,.149,face],
    [.196,.089,.089,face],[.21,0,0]],18,true);
  for(const d of sides){
    if(!otter){
      for(let i=0;i<3;i++)m.curve([[.183*d,.011-i*.041,.027,.062,face],
        [.242*d,-.009-i*.04,-.021,.053,c],[.288*d,-.077-i*.026,-.067,.002,k]],7);
    }
    gaze(m,d*.117,.03,.203,regent?.052:.036,otter?0:1,regent?0x154761:ink,.418);
    blush(m,.174*d,-.041,.189,.047,.668);
  }
  m.ellipsoid(0,-.061,.148,.178,.094,.112,otter?0xffdcab:rice,12,8);
  if(otter||jade) {
    m.ellipsoid(0,-.061,.25,.069,.049,.023,dark,11,7);
    m.ellipsoid(0,-.081,.267,.044,.022,.01,rouge,8,5);
    if(!otter)for(const d of sides)m.block(.016*d,-.041,.277,.03,.029,.009,pearl,.004);
  }
  for(const d of sides){
    m.curve([[0,-.037,.264,.007,ink],[d*.033,-.047,.262,.01,ink],[d*.073,-.031,.247,.004,ink]],6);
    if(otter)for(let i=-1;i<=1;i++) {
      m.curve([[d*.126,-.084+.019*i,.213,.005,dark],[d*.252,-.081+.051*i,.241,.006,ink],
        [d*.327,-.102+.081*i,.178,.002,ink]],5);
    }
  }
  m.ellipsoid(0,-.016,.257,.033,.026,.019,otter?dark:regent?berry:0x693535,9,6);
  if(otter){
    rosette(m,0,.149,-.005,.286,0x468b27,9,.188);
    blossom(m,-.167,.189,.139,.121,0xeb7db0,gold);
    blossom(m,-.167,.19,.169,.079,pink,gleam,4);
  }else if(jade){
    m.frustum(0,.209,.016,.069,.095,.039,gold,13);
    m.ellipsoid(0,.266,.01,.076,.081,.076,0x58d269,10,6);
    gem(m,0,.306,.071,.026,gleam);
    badge(m,0,.107,.211,.066,herb);
    for(const d of sides)m.ellipsoid(.041*d,.104,.217,.019,.008,.01,teal,7,4);
  }else{
    if(regent){
      m.group(0,.198,.011,0,()=>coronet(m,.149,ice),1,-.034);
      for(let i=-1;i<=1;i++)m.group(i*.03,.155,.107,i*.253,()=>tuft(m,0,0,0,.287,i||1,face,0xffcecf),1,1.715);
    }
  }
}

function flick(m,p,d,otter,jade,regent){
  const l=otter?.069:regent?.198:.261;
  const size=otter?.078:.106;
  m.group(d*.146,.093,-.063,.237*d,()=>{
    m.ellipsoid(0,l*.718,0,size,l+.049,.076,jade?herb:p.c,13,9);
    m.ellipsoid(0,l*.711,.023,size*.893,l+.032,.068,otter?0xd89d57:rice,11,7);
    m.ellipsoid(0,l*.753,.06,size*.693,l*.864,.047,otter?wood:regent?0xcc4979:0xfc9689,11,6);
    if(!otter)m.ellipsoid(-d*.017,l*.744,.097,.024,l*.641,.019,0xffc6ac,9,6);
  },1,-.192-.205*p.drive+.071*p.beat,-d*(.538+.069*p.beat-.304*p.prep)+.079*p.drive);
}
export function critter(m,p) {
  const {key,c,k,drive,beat,step,prep}=p;
  const otter=key==='datin_berang',harvest=key==='harvest_moon',jade=key==='jade_moon_hare',regent=key==='ricecake_regent';
  const y=.34+.018*beat+.031*Math.abs(step);
  const lift=.065*prep-.039*drive;
  if(otter)joint(m,p,2,-.439,.338,-.219,.157,chip=>{
    const path=[[0,.311,-.137,.152,c],[-.197,.192,-.279,.131,k],[-.356,.189,-.276,.118,c],
      [-.487,.344,-.184,.087,k],[-.481,.429+.064*beat,-.119,.074,c],
      [-.361,.516+.044*beat,-.126,.068,k],[-.284,.48,-.132,.023,c]];
    m.curve(path.slice(0,chip?4:7),12);
  });
  else m.ellipsoid(0,.202,-.318,.138,.123,.119,rice,12,8);
  joint(m,p,0,.189,y+.027,-.042,.159,chip=>{
    m.ellipsoid(0,y-.042,-.079,.309,.311,.296,chip?shade(c,.764):c,15,9);
    m.ellipsoid(0,y-.063,.051,.251,.227,.212,harvest?rice:otter?0xffdca5:rice,12,8);
    if(jade){
      ribbon(m,p,y+.171,chip);
      if(!chip)for(const d of sides)for(let i=0;i<3;i++){
        m.curve([[.108*d,y+.144,.121,.031,herb],[.23*d,y+.127,.034-.067*i,.043,0xb8db67],
          [.301*d,y+.036,.034-.084*i,.034,herb],[.358*d,y+.139,.067-.071*i,.007,0xcfe978]],8);
      }
    }
    if(otter&&!chip)for(const d of sides)for(let j=0;j<3;j++)
      tuft(m,.237*d,y+.139-.072*j,.093,.456,d,0xe2a061,bun,-d*(1.031+j*.36));
    if(harvest)for(const d of sides){
      m.ellipsoid(d*.277,y+.014,-.136,.057,.123,.12,chip?wood:orange,10,7);
      if(!chip)m.group(.307*d,y-.011,-.137,d*1.571,()=>{
        loop(m,0,0,0,.057,.058,.009,bun,12);
        m.curve([[-.069,-.022,0,.011,bun],[-.102,-.041,0,.018,rice],[-.135,.023,0,.006,bun]],6);
      });
    }
  });
  const armY=y-.063+.074*prep-.032*drive;
  const reach=.348+.107*drive;
  if(otter)otterCatch(m,p,armY+.033,reach);
  else joint(m,p,2,0,harvest?.362:.174,.349,.144,chip=>{
    if(harvest){
      m.group(0,armY,reach,0,()=>{
        for(let j=-3;j<=3;j++)earOfCorn(m,.029*j,.122,0,-.17*j,chip?.54:1.249+.121*Math.cos(j*3.9),j*.216);
        m.frustum(0,-.056,0,.061,.066,.044,berry,10);
      },1,-.241+1.164*drive-.622*prep,-.279);
    }else {
      meal(m,p,jade,chip,drive);
      if(!chip){
        const h=armY+.058+.087*prep-.047*drive;
        m.group(-.027,h,.339,0,()=>{
          m.frustum(0,.041,0,.039,.054,.259,jade?herb:brass,9);
          m.ellipsoid(0,-.079,0,.068,.053,.066,jade?herb:gold,10,6);
        },1,.056,-.261);
      }
    }
  });
  for(const d of sides) {
    const foot=chip=>{
      const high=.034*Math.max(0,d*step)+.094*(regent&&d===1?drive:0);
      m.ellipsoid(.193*d,.161+high,-.049,.145,.157,.192,c,12,8);
      pad(m,d*.194,.084+high,.087+.116*d*step+.266*(regent&&d===1?drive:0),chip?.081:.112,otter?c:k,null);
    };
    if(!otter&&!harvest)joint(m,p,1,d*.209,.103,.141,.126,foot);
    else foot(false);
    const x=(otter?.087:harvest?.078:.071)*d;
    const z=otter||harvest?reach:.349;
    const h=otter||harvest?armY:armY+.053+.087*prep-.047*drive;
    const fore=chip=>{
      m.curve([[d*.166,y+.091,.04,.078,c],[d*.201,y-.014,.157,.071,c],
        [x*1.31,h,z-.072,.069,c],[x,h,z,.053,c]],10);
      m.ellipsoid(x,h,z,.068,.057,.076,chip?shade(k,.739):otter?0xd39254:rice,10,6);
      if(!m.coarse&&!chip)for(let i=-1;i<=1;i++)bead(m,x+.031*i,h-.012,z+.052,.026,otter?0xe79a67:rice);
    };
    if(otter||harvest)joint(m,p,1,x,h,z,.091,fore);
    else fore(false);
  }
  m.group(.037*step,y+.292+lift,.073+.066*drive,.062*step,()=>{
    for(const d of sides)flick(m,p,d,otter,jade,regent);
    sculpture(m,p.key+'/muzzle/'+p.c,q=>cheeks(q,p,otter,harvest,jade));
  },regent?1.137:otter?1.029:1.06,drive*.125-prep*.18,.033*beat);
}
