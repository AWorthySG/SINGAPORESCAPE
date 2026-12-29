import {finish,surface} from '../../preview-3d/surfaces.js';
import {contour} from '../creatures/contour.js';
import {paddedFoot} from '../creatures/paws.js';
import {vaneTip} from '../creatures/vanes.js';
import {sides,joint,gold,gleam,red,cream,dark} from './forms.js';
import {sculpture,coronet,frown,gaze,tau} from './finish.js';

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
// A durian thorn has a wide polygonal foot, a pronounced ridge and a
// much paler tip. Fit the base directly to the curved shell, then grow
// each point along its local surface normal rather than a world axis.
function thorn(m,skin,z,a,h,dx,arc,chip){
  const q=skin(z,a,.002);
  const peak=[q[0]+q[3]*h,q[1]+q[4]*h+.021,q[2]+q[5]*h-.047];
  let old;
  for(let i=0;i<=5;i++){
    const az=tau*i/5+.196;
    const base=skin(z+dx*Math.sin(az),a+arc*Math.cos(az),-.004).slice(0,3);
    const rim=base.map((x,k)=>.476*x+.524*peak[k]);
    if(old){
      m.quad(old.base,base,rim,old.rim,i%2?0x67931a:0x92ab24);
      m.tri(old.rim,rim,peak,chip?stem:i%2?0xffca51:0xffe47a);
    }
    old={base,rim};
  }
}
function husk(m,chip){
  const shell=contour(m,[[-.507,0,.054,.054],[-.421,.192,-.146,.245],
    [-.311,.333,-.249,.354],[-.181,.389,-.282,.427,.071],
    [-.055,.398,-.297,.45],[.064,.366,-.266,.423,.115],
    [.176,.329,-.193,.351,.18],[.244,.22,-.127,.224],
    [.311,0,.039,.039]],rind,{back:0xa0ac32,belly:olive,n:20});
  const count=m.coarse?7:10;
  for(let i=0;i<count;i++){
    const f=i/(count-1),z=-.439+.658*f;
    const span=m.coarse?5:7;
    for(let j=-span;j<=span;j++){
      const a=(j+.473*(i%2))*2.023/span+.034*Math.sin(3.12*j+1.012*i);
      // Keep a clear recess for the stalk, crown and moving face.
      if((Math.abs(a)<.45&&z>-.204&&z<.043)||(z>.105&&Math.abs(a)>.693))continue;
      const stub=chip&&(i+j)%3!==0;
      const height=(stub?.043:.128+.032*Math.cos(3.517*i+5.11*j))*(z>.156?.624:1);
      thorn(m,shell,z,a,height,.482/(count-1),1.543/span,stub);
    }
  }
  if(!chip){
    m.curve([[0,.363,-.124,.071,stem],[.026,.471,-.124,.065,stem],[.061,.533,-.104,.053,stem]],9);
    for(const d of sides)vaneTip(m,[.027,.473,-.104],[d*.127,.527,-.051],
      [d*.229,.498,-.131],[0,.017,.072],0x729d27,olive,[0,1,0]);
    m.group(.019,.539,-.081,0,()=>coronet(m,.147,red),1,.206,-.176);
  }
}
function fist(m,d,damaged){
  const scale=contour(m,[[-.172,0,.038,.038],[-.091,.133,-.086,.152],
    [.004,.164,-.159,.176],[.087,.146,-.14,.117],[.156,.084,-.113,.027],[.177,0,-.086,-.086]],
    rind,{belly:flesh,n:14});
  for(let j=-1;j<=1;j++)for(let t=-1;t<=1;t++){
    thorn(m,scale,.081*j,.703*t,damaged?.041:.078+.021*Math.cos(j+2.11*t),.061,.541,damaged);
  }
  m.ellipsoid(0,-.069,.057,.123,.126,.106,flesh,12,7);
  for(let i=-1;i<=1;i++){
    const x=.063*i;
    m.ellipsoid(x,-.099,.122,.049,.069,.056,pith,9,6);
    if(!damaged)m.curve([[x,-.074,.137,.031,gold],[x,-.098,.182,.024,pith],
      [x,-.136,.219,.001,cream]],7);
  }
  for(let i=-1;i<=1;i++)burr(m,.122*d,.027,.083*i,.088+.027*Math.cos(i*2),d*(1.49-.383*i),1.097,damaged);
}
function mask(m){
  contour(m,[[-.226,0,0,0],[-.124,.161,-.114,.173],[-.042,.215,-.179,.202],
    [.031,.241,-.188,.191],[.132,.204,-.137,.101],[.201,.104,-.077,.062],[.218,0,-.017,-.017]],
    0xe89732,{back:olive,n:16});
  burr(m,0,.173,.016,.147,0,.738);
  for(const d of sides){
    for(let i=-1;i<=1;i++)burr(m,d*.163,.023+i*.091,.098,.141+.043*i,d*.948,1.182-.381*i);
    gaze(m,d*.106,.011,.174,.037,1.231,dark,.482);
    m.curve([[d*.024,.026,.19,.013,stem],[d*.086,.067,.192,.028,pith],
      [d*.171,.127,.118,.039,gleam],[d*.211,.148,.063,.005,rind]],9);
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
// A ripe split fruit opens into two spine-covered valves. The cream
// sutures and the ochre seed pockets are visible through the split.
function valves(m) {
  for(const d of sides){
    m.group(.167*d,.271,-.129,d*.168,()=>{
      m.lathe([[-.129,0,0,stem],[-.042,.14,.109,rind],[.128,.171,.104,olive],
        [.309,.139,.068,0xc3c033],[.431,.063,.036,stem],[.48,0,0,stem]],11,true);
      m.lathe([[.008,0,0,cream,.056],[.129,.149,.069,cream,.064],
        [.267,.136,.041,pith,.054],[.415,0,0,cream,.041]],11,true);
      for(let i=0;i<3;i++){
        const y=.103+i*.099;
        m.ellipsoid(.021*d*(i%2?1:-1),y,.111-i*.017,.084-i*.009,.074,.053,flesh,9,5);
        for(const side of sides)burr(m,side*(.133-.017*i),y,-.041,.115-i*.009,side*1.941,1.384);
        burr(m,0,y,-.072,.109,Math.PI,1.191);
      }
      vaneTip(m,[0,.367,.036],[.104*d,.461,.08],[.218*d,.446,.014],[.018,.039,.059],olive,rind);
    },1.127,-.206,-.728*d);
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
    if(p.form?.lair&&!p.arm)sculpture(m,'durian/five-seams',valves);
    if(p.form?.lair&&!p.arm)for(const side of sides)for(let i=0;i<3;i++){
      const a=.142*i;
      m.curve([[side*.163,.166,-.154,.066,stem],[side*.312,.196-a,-.259,.077,olive],
        [side*.422,.211-a,-.23,.051,rind],[side*(.554+.043*i),.317-a,-.149,.016,flesh],
        [side*.546,.396-a,-.117,.002,pith]],8);
    }
    joint(m,p,0,.201,.261,-.151,.213,chip=>sculpture(m,'durian/husk/'+chip,q=>husk(q,chip)));
    joint(m,p,2,0,-.128,.302,.152,chip=>{
      surface(m,finish.matte,()=>{
        for(let i=0;i<3;i++){
          const w=.227-.031*i;
          const h=-.039-.084*i,z=.193-.019*i;
          m.lathe([[-.064+h,.011,.013,stem,z],[-.054+h,.796*w,.086,chip?olive:0xc06e1c,z, .026],
            [-.023+h,w,.119,chip?stem:flesh,z,.028],[h+.021,w,.115,chip?olive:pith,z,.019],
            [.069+h,w*.73,.052,chip?stem:gleam,z],[.071+h,.036,.001,olive,z]],18,true,true);
        }
      });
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
