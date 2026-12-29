import {bracket,gyre} from './clockwork.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import {joint,bead,loop,shade,sides,gold,brass,gleam,cream,pink,ice,amethyst} from './forms.js';
import {gaze,blush,coronet,ink,sculpture,tau} from './finish.js';

const stones=[0xffbd3b,0x34d598,0x5086f1,0xff6446,0xe749aa,0xff7641,0x39cbef,0xa450fa];
function shard(m,x,y,z,r,c){
  m.group(x,y,z,0,()=>{
    for(const [a,b,tone] of [[1.08,0,ink],[.953,.013,gold],[.746,.023,brass],[.677,.031,c]]){
      const points=[[0,a,b],[-.71*a,0,b],[0,-a,b],[.71*a,0,b]];
      for(let j=0;j<4;j++)m.tri(points[j],points[(j+1)%4],[0,0,b+(tone===c?.29:.016)],shade(tone,[1.38,1,.656,.893][j]));
    }
  },r);
}
function rim(m,p,night,chip){
  const {c,k}=p;
  m.group(0,0,0,0,()=>surface(m,finish.bronze,()=>{
    m.lathe([[-.157,0,0,ink],[-.131,.147,.147,k],[-.093,.331,.331,brass],
      [-.041,.38,.38,k],[.013,.413,.413,ink],[.063,.364,.364,k],
      [.087,.306,.306,brass],[.092,0,0,k]],night?24:16,false,true);
  }),1,1.571);
  const ring=night?0x501057:0x147fac;
  if(!night)for(let i=0;i<8;i++){
    if(chip&&i>=1&&i<=3)continue;
    m.group(0,0,0,0,()=>{
      const span=i%2?.207:i===0?.249:.153;
      shard(m,0,.403,-.019,span,i%2?0x317096:0x14bed6);
      if(!m.coarse)for(const sign of sides)
        m.rod(.086*sign,.444,.027,0,.403+span,.016,.006,ice,5);
    },1,0,i*tau/8);
  }
  for(const [r,b,z,tone] of [[.399,.032,0,ink],[.364,.049,.061,ring],[.321,.019,.106,gold],[.297,.021,.108,k]]){
    loop(m,0,0,z,r,r,b,tone,26);
  }
  for(let i=0;i<16;i++){
    if(chip&&i>=1&&i<=5)continue;
    m.group(0,0,0,0,()=>{
      if(night||i%2){
        m.sweep([[0,.354,-.011,.082,ink],[0,.412,.006,.065,k],[0,.478,0,.022,brass],[0,.51,0,.001,gold]],7);
        bead(m,0,.392,.084,.034,night?pink:0xff867c);
        if(!m.coarse)bead(m,-.007,.401,.111,.011,cream);
      }else shard(m,0,.409,.104,i===0?.171:.117,stones[i/2]);
    },1,0,i*tau/16);
  }
  if(chip)for(let i=1;i<5;i++)m.group(0,0,0,0,()=>{
    m.rod(-.02,.326,.129,.006,.374,.109,.011,ink,6);
  },1,0,i*.479);
  if(night){
    m.curve([[-.31,-.17,-.016,.091,c],[-.247,-.329,.016,.127,k],
      [-.077,-.39,.041,.089,c],[.158,-.422,.039,.047,k],[.306,-.346,.062,.001,amethyst]],8);
    // Two curled gilded brackets hold the moon and its circlet.
    for(const d of sides){
      m.curve([[d*.066,-.382,.082,.032,brass],[d*.191,-.443,.043,.037,gold],
        [d*.283,-.429,.001,.031,brass],[d*.333,-.361,-.014,.029,gold],
        [d*.296,-.306,.018,.017,gleam],[d*.274,-.341,.034,.003,gold]],8);
      if(!chip)shard(m,.171*d,.452,.065,.066,amethyst);
    }
    m.group(0,.411,.121,0,()=>coronet(m,.218,pink));
  }
}
export function mirror(m,p){
  const {key,c,drive,prep,beat,step}=p;
  const night=key==='midnight_mirror';
  m.group(0,.636+.048*beat-.074*prep,.182*drive,.17*step,()=>{
    if(!p.arm&&!p.form?.lair){
      if(night)sculpture(m,'midnight/stand',bracket);
      else gyre(m,p);
    }
    joint(m,p,0,-.291,.226,.087,.162,chip=>sculpture(m,key+'/rim/'+c+'/'+chip,q=>rim(q,p,night,chip)));
    joint(m,p,2,0,0,.213,.161,chip=>{
      if(!chip)for(const d of sides){
        m.curve([[-.217*d,.047*d,.211,.002,cream],[-.187*d,.14*d,.202,.011,night?pink:ice],
          [-.101*d,.217*d,.183,.015,cream],[-.031*d,.232*d,.169,.003,cream]],7);
        bead(m,.169*d,-.093*d,.231,.014,cream);
      }
      const film=chip?0x614c78:c;
      m.group(0,0,.062,0,()=>surface(m,finish.crystal,()=>{
        m.lathe([[0,0,0,ink],[.012,.284,.284,shade(film,.743)],
          [.056,.297,.297,film],[.103,.279,.279,film],
          [.164,.219,.219,film],[.199,.139,.139,film],[.212,0,0,film]],night?26:12,night,true);
      }),1,1.571);
      if(chip){
        m.sweep([[-.14,.228,.171,.009,ink],[-.107,.115,.243,.013,ink],[-.018,.102,.269,.009,ink],[.014,-.092,.266,.003,ink]],6);
      }else{
        m.ellipsoid(-.092,.17,.222,.062,.023,.008,night?0xe495ff:ice,9,5);
        bead(m,-.018,.155,.245,.011,gleam);
      }
      for(const d of sides){
        m.group(.103*d,.014,.263,0,()=>m.ellipsoid(0,0,0,.048,.058,.023,night?0xea89ff:0xed4258,11,7));
        gaze(m,d*.103,.017,.284,.041,1.324,ink,.29);
        blush(m,d*.16,-.041,.245,.043,.559,night?0xff74b8:0xff8893);
        m.curve([[0,-.05,.274,.006,ink],[.013*d,-.069,.279,.009,ink],[.037*d,-.068,.276,.009,ink],
          [.048*d,-.054,.272,.004,ink]],6);
      }
    });
    for(const d of sides){
      const z=.144+.364*drive-.116*prep;
      const x=((night?.409:.477)-.218*drive+.057*prep)*d,y=(night?-.093:.061)+d*.089*beat+.154*prep;
      const hand=chip=>{
        if(chip)return;
        m.group(x,y,z,-.49*d,()=>{
          m.group(0,0,0,0,()=>surface(m,night?finish.bronze:finish.crystal,()=>{
            const tint=night?0xf2cfff:0xcefcff;
            m.lathe([[-.121,0,0,c],[-.067,.067,.067,tint],[-.019,.092,.092,tint],
              [.052,.076,.076,tint],[.089,.043,.043,tint],[.097,0,0,cream]],night?9:6,false,true);
          }),1,1.571);
          if(night)for(const v of sides)m.curve([[.046*v,-.047,.021,.019,brass],
            [.103*v,-.072,.037,.021,gold],[.109*v,-.007,.091,.012,gleam],[.088*v,.036,.102,.003,brass]],6);
          else shard(m,0,.081,-.034,.082,stones[d>0?5:7]);
          loop(m,0,0,-.019,.096,.097,.014,night?brass:gold,14);
          bead(m,-.023,.031,.082,.021,cream);
        });
      };
      if(d===-1)joint(m,p,1,x,y,z,.101,hand);else hand(false);
    }
  },1,(night?-.11:-.236)+.258*drive,.189*step+(night?.058:-.098)*beat);
}
