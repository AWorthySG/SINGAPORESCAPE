import {finish,surface} from '../../preview-3d/surfaces.js';
import {contour} from '../creatures/contour.js';
import {claw} from '../creatures/detail.js';
import {paddedFoot} from '../creatures/paws.js';
import {vaneTip} from '../creatures/vanes.js';
import {piping,sheet} from '../../preview-3d/modelling.js';
import {shade,sides,joint,gold,gleam,red,cream,dark} from './forms.js';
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
  const cant=.5+.5*Math.sin(a*6.1+z*41);
  const peak=[q[0]+q[3]*h,q[1]+q[4]*h+.009+.025*cant,q[2]+q[5]*h-.022-.048*cant];
  const point=chip?stem:cant<.37?0xd2822a:cant<.69?0xffce50:0xfff195;
  const butt=chip?0x442620:0x31511a;
  let old;
  for(let i=0;i<=5;i++){
    const az=tau*i/5+.196;
    const base=skin(z+dx*Math.sin(az),a+arc*Math.cos(az),-.004).slice(0,3);
    const rim=base.map((x,k)=>x*.583+peak[k]*.417+q[k+3]*.021);
    if(old){
      const shell=shade(i%2?0x779429:0xacc926,.785+.183*cant+(i===4?.213:0));
      if(m.coarse)m.quad(old.base,base,rim,old.rim,shell);
      else{
        const pad=base.map((x,k)=>x*.768+rim[k]*.232);
        const prior=old.base.map((x,k)=>x*.768+old.rim[k]*.232);
        m.quad(old.base,base,pad,prior,chip?butt:shade(butt,i%2?.931:1.276));
        m.quad(prior,pad,rim,old.rim,shell);
      }
      m.tri(old.rim,rim,peak,i%2?shade(point,.83):point);
    }
    old={base,rim};
  }
}
function husk(m,chip){
  const shell=contour(m,[[-.507,0,.054,.054],[-.421,.192,-.146,.245],
    [-.311,.333,-.249,.354],[-.181,.389,-.282,.427,.071],
    [-.055,.398,-.297,.45],[.064,.366,-.266,.423,.115],
    [.176,.329,-.193,.351,.18],[.244,.22,-.127,.224],
    [.311,0,.039,.039]],rind,{back:0x536d14,side:0x506117,belly:0x654322,n:20});
  // Furrows run between the five natural sections of the shell. Keep
  // shadows near the stem, where the inner thorns are smaller.
  if(!m.coarse)for(let i=-2;i<=2;i++){
    const line=(t,j)=>{
      const z=-.468+.655*t;
      return shell(z,.871*i+.048*Math.sin(t*5.56+i)+j,.009).slice(0,3);
    };
    piping(m,t=>line(t,0),14,.015,0x40570b,5);
    piping(m,t=>line(t,.041),14,.011,0xbaaf25,5);
  }
  const count=m.coarse?7:11;
  for(let i=0;i<count;i++){
    const f=i/(count-1),z=-.439+.658*f;
    const span=m.coarse?5:7;
    for(let j=-span;j<=span;j++){
      const a=(j+.473*(i%2))*2.023/span+.034*Math.sin(3.12*j+1.012*i);
      // Keep a clear recess for the stalk, crown and moving face.
      if((Math.abs(a)<.45&&z>-.204&&z<.043)||(z>.105&&Math.abs(a)>.693))continue;
      const stub=chip&&(i+j)%3!==0;
      const height=(stub?.043:.136+.042*Math.cos(3.517*i+5.11*j)+.024*Math.sin(8.3*a+z*5))*(z>.156?.687:1);
      thorn(m,shell,z,a,height,.498/(count-1),1.424/span,stub);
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
    gaze(m,d*.106,.011,.186,.043,1.211,0x5b211a,.462,.586);
    m.curve([[d*.024,.026,.19,.013,stem],[d*.086,.067,.192,.028,pith],
      [d*.171,.127,.118,.039,gleam],[d*.211,.148,.063,.005,rind]],9);
  }
  contour(m,[[-.046,0,-.074,-.074],[.041,.17,-.177,-.014],[.119,.212,-.228,.003],
    [.201,.161,-.206,.021],[.244,.114,-.169,-.017],[.274,0,-.073,-.073]],pith,
    {n:16,belly:0xe18016});
  for(const d of sides){
    m.sweep([[.006*d,.059,.139,.013,0x6d6c26],[.086*d,.113,.125,.034,0x97a322],
      [.157*d,.158,.041,.025,rind],[.209*d,.191,-.048,.002,0xf8cc4f]],8,true);
    m.sweep([[.115*d,-.033,.202,.008,0xd08a20],[.152*d,-.016,.179,.019,flesh],
      [.184*d,-.039,.141,.012,pith],[.202*d,-.074,.144,.005,stem]],7,true);
    m.curve([[.016*d,-.141,.235,.017,0xcf8020],[.089*d,-.165,.213,.02,pith],
      [.151*d,-.157,.177,.012,0xba6723],[.179*d,-.109,.16,.006,stem]],7);
  }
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
    paddedFoot(m,d*.193,foot,.121+a*.133,.138,0xe7982a);
    for(let j=-1;j<=1;j++){
      const offset=.106+a*.133-.029*j*j;
      claw(m,.193*d+.091*j,foot-.017,offset+.195,.036,.096,0xffda9f,.029*j);
    }
    if(!m.coarse)for(let j=0;j<3;j++){
      const h=foot+.13-.038*j;
      vaneTip(m,[d*.249,h,.121+a*.131],[d*.306,h+.03,.059+a*.13],
        [d*.369,h-.011,-.023+a*.121],[.011,.032,.006],rind,olive,[d,0,0]);
    }
    m.group(d*.197,foot+.167,.086+a*.131,.43*d,()=>{
      burr(m,.071*d,.06,.048,.156,d*.792,1.316);
      m.sweep([[0,.111,.019,.06,0x5a6016],[0,.049,.083,.064,0xd19c18],
        [.007*d,-.016,.105,.041,0xffdf56],[0,-.066,.109,.002,olive]],7,true);
    });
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
          const w=.242-.029*i,h=-.039-.084*i,z=.193-.019*i;
          const plate=(u,t)=>{
            const a=(u-.5)*2.751;
            const depth=.122+.026*Math.sin(3.123*t)+.018*Math.cos(7*a);
            const bend=.062*Math.cos(1.6*a)*(1.097-.529*t);
            return [(w+.028*t)*Math.sin(a),h+.143*t-.082-bend,z+Math.cos(a)*depth];
          };
          sheet(m,plate,m.coarse?10:20,6,(_,t)=>chip?t<.4?stem:olive:
            t<.083?0x9a4518:t<.351?0xe48612:t>.892?0xc2771e:pith);
          piping(m,t=>plate(t,.082),14,.009,chip?stem:0xe08223,4);
          if(!chip&&!m.coarse)piping(m,t=>plate(t,.253),18,.006,gleam,4);
        }
      });
    });
    for(const d of sides){
      const punch=d===-1?drive:.043*beat;
      const x=d*(.39-.106*punch),y=-.096+punch*.095+.172*prep,z=.109+.318*punch-.081*prep;
      m.curve([[d*.273,.043,-.033,.131,olive],[d*.369,.038,.041,.129,rind],[x,y,z,.117,rind]],10);
      if(!p.maim){
        for(const a of [-.64,.28,1.02]){
          const u=.131*punch;
          burr(m,.37*d,.101+.071*Math.cos(a)+.067*prep,-.012+.109*Math.sin(a)+u,
            .138,d*(1.54-a),.817);
        }
      }
      m.group(x,y,z,d*.121,()=>{
        joint(m,p,1,d*.049,0,.114,.15,chip=>sculpture(m,'durian/'+d+'/'+chip,q=>fist(q,d,chip)));
      },1,-punch*.6+.247*prep,-d*.289);
    }
    m.group(.013*step,.151,.216,.074*beat,()=>sculpture(m,'durian/face',mask),1,.109*drive-.129*prep);
  },1,.055*drive);
}
