import {sides,joint,shade,gold,gleam,red,cream,dark} from './forms.js';
import {pad,sculpture,coronet,frown,gaze,tau,plastron} from './finish.js';

const rind=0x789d27,stem=0x6b4131,olive=0x63803a,pith=0xffda6b,flesh=0xffbb28;
function burr(m,x,y,z,length,az,tilt,stub=false) {
  m.group(x,y,z,az,()=>{
    const r=.063,h=length*(stub?.361:1);
    m.frustum(0,.16*h,0,r,r*.849,h*.32,olive,6);
    m.frustum(0,.47*h,0,r*.849,r*.441,h*.341,stub?stem:0xc9d630,6);
    if(!stub){
      m.frustum(0,.813*h,0,r*.447,0,h*.385,pith,6);
      if(!m.coarse)m.tri([0,h,.001],[0,h*.229,r*.887],[r*.383,h*.432,r*.62],gleam);
    }
  },1,tilt);
}
function husk(m,chip){
  m.ellipsoid(0,.034,-.093,.399,.404,.366,rind,16,10);
  for(let j=-1;j<=3;j++){
    const n=(m.coarse?14:18)-2*Math.max(0,j-1);
    for(let i=0;i<n;i++){
      const a=tau*(i+.5*(j%2))/n;
      if(Math.cos(a)>.601&&j<=1)continue;
      const pitch=j*.334;
      const x=.356*Math.sin(a)*Math.cos(pitch);
      const z=.331*Math.cos(a)*Math.cos(pitch)-.087;
      const y=.08+.381*Math.sin(pitch);
      burr(m,x,y,z,.148+.033*Math.cos(5.419*i+j),a,1.391-pitch,chip&&j>0&&i%3);
    }
  }
  if(!chip){
    m.curve([[0,.363,-.124,.071,stem],[.026,.467,-.144,.054,stem],[.083,.492,-.134,.043,stem]],9);
    m.group(.019,.512,-.081,0,()=>coronet(m,.129,red),1,.236,-.176);
  }
}
function fist(m,d,damaged){
  m.ellipsoid(0,0,0,.157,.178,.146,rind,11,7);
  m.ellipsoid(0,-.069,.057,.123,.126,.106,flesh,12,7);
  for(let i=-1;i<=1;i++){
    const x=.063*i;
    m.ellipsoid(x,-.099,.122,.049,.069,.056,pith,9,6);
    if(!damaged)m.curve([[x,-.074,.137,.031,gold],[x,-.098,.182,.024,pith],
      [x,-.136,.219,.001,cream]],7);
  }
  for(let i=-2;i<=2;i++)burr(m,.082*d,.069,.047*i,.103+.033*Math.cos(i*2),d*(1.263-.526*i),.791,damaged);
}
function mask(m){
  m.ellipsoid(0,0,0,.249,.211,.202,0xe89732,14,9);
  burr(m,0,.173,.016,.147,0,.738);
  for(const d of sides){
    for(let i=-1;i<=1;i++)burr(m,d*.163,.023+i*.091,.098,.141+.043*i,d*.948,1.182-.381*i);
    gaze(m,d*.106,.011,.174,.037,1.231,dark,.482);
    m.curve([[d*.031,.014,.189,.024,stem],[d*.086,.058,.192,.038,pith],
      [d*.171,.127,.118,.051,gleam],[d*.211,.148,.063,.005,rind]],9);
  }
  m.ellipsoid(0,-.097,.134,.201,.116,.141,pith,15,9);
  frown(m,0,-.088,.26,.096);
  for(const d of sides){
    m.curve([[d*.131,-.143,.197,.026,gold],[d*.161,-.091,.236,.032,cream],
      [d*.143,-.051,.228,.017,cream],[d*.117,-.026,.224,.001,gleam]],9);
    m.ellipsoid(d*.064,-.016,.234,.011,.014,.007,stem,7,4);
  }
}
export function fruit(m,p) {
  const {step,beat,drive,prep}=p;
  const h=.57+.042*Math.abs(step)-.072*prep-.047*drive+.013*beat;
  const z=.127*drive;
  for(const d of sides){
    const a=d*step;
    const foot=.091+.07*Math.max(0,a);
    m.curve([[d*.167,h-.182,-.052,.139,rind],[d*.156,h-.263,.069,.145,olive],
      [d*.175,foot+.069,.036+a*.13,.118,rind],[d*.187,foot,.096+a*.13,.129,rind]],10);
    pad(m,d*.187,foot,.106+a*.133,.139,flesh,gold);
    burr(m,d*.232,h-.29,.057,.122,d*1.016,1.46);
  }
  m.group(0,h,z,.119*prep-.144*drive,()=>{
    joint(m,p,0,.201,.261,-.151,.213,chip=>sculpture(m,'durian/husk/'+chip,q=>husk(q,chip)));
    joint(m,p,2,0,-.128,.302,.152,chip=>{
      plastron(m,0,-.13,.19,.21,chip?stem:flesh,chip?olive:gleam);
      if(!chip)m.ellipsoid(0,-.124,.257,.099,.151,.066,pith,12,8);
    });
    for(const d of sides){
      const punch=d===-1?drive:.043*beat;
      const x=d*(.39-.106*punch),y=-.096+punch*.095+.172*prep,z=.109+.318*punch-.081*prep;
      m.curve([[d*.273,.043,-.033,.131,olive],[d*.369,.038,.041,.129,rind],[x,y,z,.117,rind]],10);
      m.group(x,y,z,d*.121,()=>{
        joint(m,p,1,d*.049,0,.114,.15,chip=>sculpture(m,'durian/'+d+'/'+chip,q=>fist(q,d,chip)));
      },1,-punch*.6+.247*prep,-d*.289);
    }
    m.group(.013*step,.151,.216,.074*beat,()=>sculpture(m,'durian/face',mask),1,.109*drive-.129*prep);
  },1,.055*drive);
}
