import {contour} from '../creatures/contour.js';
import {paddedFoot} from '../creatures/paws.js';
import {vaneTip} from '../creatures/vanes.js';
import {sides,joint,shade,gold,gleam,red,cream,dark} from './forms.js';
import {sculpture,coronet,frown,gaze,tau,plastron} from './finish.js';

const rind=0x789d27,stem=0x6b4131,olive=0x63803a,pith=0xffda6b,flesh=0xffbb28;
function burr(m,x,y,z,length,az,tilt,stub=false) {
  m.group(x,y,z,az,()=>{
    const r=Math.min(.091,.048+length*.191),h=length*(stub?.361:1);
    m.lathe([[-.026,r*.892,r*.953,0x456519],[.027*h,r,r,olive],[h*.238,r*.802,r*.736,rind],
      [h*.57,r*.52,r*.438,stub?stem:0xb9c82f,0,0,.014],[h*.863,r*.192,r*.159,pith,-.011,0,.019],
      [h,0,0,stub?stem:gleam,-.022,0,.023]],m.coarse?4:5,false,true);
    if(!stub&&!m.coarse)m.tri([.023,h,-.022],[0,h*.228,r*.742],[r*.362,h*.439,r*.61],gleam);
  },1,tilt);
}
function husk(m,chip){
  contour(m,[[-.507,0,.054,.054],[-.421,.192,-.146,.245],
    [-.311,.333,-.249,.354],[-.181,.389,-.282,.427,.071],
    [-.055,.398,-.297,.45],[.064,.366,-.266,.423,.115],
    [.176,.329,-.193,.351,.18],[.244,.22,-.127,.224],
    [.311,0,.039,.039]],rind,{back:0xa0ac32,belly:olive,n:20});
  for(let j=-2;j<=3;j++){
    const n=(m.coarse?14:18)-2*Math.max(0,j-1);
    for(let i=0;i<n;i++){
      const a=tau*(i+.5*(j%2))/n;
      if(Math.cos(a)>.601&&j<=1)continue;
      const pitch=j*.334;
      const x=.356*Math.sin(a)*Math.cos(pitch);
      const z=.331*Math.cos(a)*Math.cos(pitch)-.087;
      const y=.08+.381*Math.sin(pitch);
      burr(m,x,y,z,.168+.041*Math.cos(5.419*i+j),a,1.391-pitch,chip&&j>0&&i%3);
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
  contour(m,[[-.226,0,0,0],[-.124,.161,-.114,.173],[-.042,.215,-.179,.202],
    [.031,.241,-.188,.191],[.132,.204,-.137,.101],[.201,.104,-.077,.062],[.218,0,-.017,-.017]],
    0xe89732,{back:olive,n:16});
  burr(m,0,.173,.016,.147,0,.738);
  for(const d of sides){
    for(let i=-1;i<=1;i++)burr(m,d*.163,.023+i*.091,.098,.141+.043*i,d*.948,1.182-.381*i);
    gaze(m,d*.106,.011,.174,.037,1.231,dark,.482);
    m.curve([[d*.031,.014,.189,.024,stem],[d*.086,.058,.192,.038,pith],
      [d*.171,.127,.118,.051,gleam],[d*.211,.148,.063,.005,rind]],9);
  }
  contour(m,[[-.046,0,-.074,-.074],[.041,.17,-.177,-.014],[.119,.212,-.228,.003],
    [.201,.161,-.206,.021],[.244,.114,-.169,-.017],[.274,0,-.073,-.073]],pith,
    {n:16,belly:0xe18016});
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
    paddedFoot(m,d*.187,foot,.106+a*.133,.118,flesh,.29);
    if(!m.coarse)for(let j=0;j<3;j++){
      const h=foot+.13-.038*j;
      vaneTip(m,[d*.249,h,.121+a*.131],[d*.306,h+.03,.059+a*.13],
        [d*.369,h-.011,-.023+a*.121],[.011,.032,.006],rind,olive,[d,0,0]);
    }
    burr(m,d*.232,h-.29,.057,.122,d*1.016,1.46);
  }
  m.group(0,h,z,.119*prep-.144*drive,()=>{
    if(p.form?.lair&&!p.arm)for(const side of sides)for(let i=0;i<3;i++){
      const a=.142*i;
      m.curve([[side*.163,.166,-.154,.066,stem],[side*.312,.196-a,-.259,.077,olive],
        [side*.422,.211-a,-.23,.051,rind],[side*(.554+.043*i),.317-a,-.149,.016,flesh],
        [side*.546,.396-a,-.117,.002,pith]],8);
    }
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
