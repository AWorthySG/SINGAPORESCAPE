import {undyed} from '../paint/palette.js';
import { contour,marking,rosette,plate } from './contour.js';
import { bead} from '../../preview-3d/models/figure.js';
import {vaneTip} from './vanes.js';
import { blossom } from '../field/details.js';
import { dark, gold, pearl, shade, sides } from './shapes.js';

export function shellTiles(m,p,cap,rim) {
  const {key,art}=p;
  if(art==='breakwater_shellback') {
    // The layered breakwater on its back is also the shell.
    for(let i=0;i<4;i++){
      const r=.414-.074*i;
      m.group(.027*Math.sin(i*2.1),.179+.131*i,-.041,i*.72,()=>{
        const rock=[0x705374,0x957696,0xb789a1,0xd1a7bd][i];
        m.lathe([[-.126,0,0,cap],[-.083,r*.81,r*.787,cap],[-.038,r,r*.926,rock],
          [.066,r*.916,r*.813,rock,-.028],[.112,r*.719,r*.536,shade(rock,1.114),-.029,0,r*.074],
          [.136,0,0,rim,-.041]],7);
        if(!m.coarse) {
          for(const d of sides){
            const barnacle=(x,y,z,s,tone)=>{
              m.rod(r*x*.663,.014,r*z*.697,r*x,y,r*z,s*.796,0xb69365,6);
              bead(m,r*x,y,r*z,s,tone);
            };
            barnacle(.788*d,.074,.34,.024,0xf8cf76);
            barnacle(.847*d,.052,.283,.016,0xffe5ad);
            barnacle(.611*d,.083,-.424,.023,0xffe5ad);
          }
          m.rod(-r*.289,-.017,r*.506,-r*.44,.063,r*.751,.022,0xaa8651,6);
          blossom(m,-r*.44,.063,r*.751,.058,0xf9bf59);
        }
      },1,0,Math.cos(2.3*i)*.108);
    }
    return;
  }
  const rose=key==='rose_reef_turtle',sky=key==='cloudstep_tortoise',tile=key==='my_tile_terrapin';
  if(tile)for(let i=0;i<6;i++){
    const a=i*1.0472;
    m.group(.259*Math.sin(a),.276,.278*Math.cos(a),a,()=>{
      m.group(0,0,0,0,()=>blossom(m,0,0,0,.101,i%2?0xf6609b:0xeac56c),1,-1.571);
    },1,.564);
  }
  if(sky)for(const d of sides) {
    // Wind rolls over the shell rim, then curls back on itself. The
    // upper wisp catches the light even on the small instance mesh.
    for(let i=0;i<2;i++){
      const h=.159+.087*i,z=.054-.147*i;
      const w=.362+.107*i;
      m.ellipsoid(w*d,h+.083,z-.091,.126,.129,.132,pearl,9,6);
      m.ellipsoid((w+.136)*d,h+.129,z-.171,.092,.081,.109,0xdaf7ff,9,6);
      m.curve([[.246*d,h,z,.072,0x719ed3],[w*d,h+.029,z-.053,.089,pearl],
        [(w+.133)*d,h+.076,z-.158,.076,0xc1ecff],
        [(w+.213)*d,h+.143,z-.208,.053,pearl],
        [(w+.186)*d,h+.232,z-.176,.039,0xa6cfe9],
        [(w+.104)*d,h+.233,z-.133,.029,pearl],
        [(w+.127)*d,h+.163,z-.114,.007,0x9fbee6]],9);
    }
    vaneTip(m,[d*.141,.069,.212],[d*.324,.126,.297],
      [d*.533,.298,.078],[.023,.057,.047],gold,pearl);
  }
  if(rose)for(const d of sides){
    // The tips split into rounded branchlets around a clear centre.
    m.group(.11*d,.223,-.22,-d*.452,()=>{
      const stem=(a,b,r,c)=>{m.rod(...a,...b,r,c,7);bead(m,...b,r,c);};
      const a=[d*.131,.213,-.031],b=[d*.18,.299,-.03],c=[d*.276,.325,.032];
      stem([0,-.051,.048],a,.057,0xae3246);
      stem(a,b,.049,0xd14457);
      stem(b,[d*.143,.461,-.013],.038,0xf9737f);
      stem(b,c,.041,0xe5566b);
      stem(c,[d*.319,.411,.051],.034,0xf38592);
      stem(a,[d*.338,.179,-.074],.043,0xda4356);
      stem([d*.253,.193,-.055],[d*.287,.257,-.078],.031,0xf78093);
      stem([d*.08,.127,-.013],[d*.022,.273,-.092],.039,0xe24b6a);
    },d<0?1:.799);
  }
  if(rose) for(let j=0;j<7;j++) {
    const a=.898*j,x=.246*Math.cos(a),z=.216*Math.sin(a);
    m.group(x,.258,z,0,()=>{
      for(let i=0;i<3;i++) m.curve([[0,0,0,.027,0xfa7a86],[(i-1)*.066,.087,0,.027,0xffaaa0],
        [(i-1)*.092,.13+.022*(i%2),.037,.02]],6);
    });
  }
}

// Keep each shingle seated on the moving back. Staggered rows leave
// visible gaps between the overlapping needles, scales and fronds.
export function frogCloak(m,p,c,back) {
  const {key}=p,{stage,habitat}=p.form||{};
  const moss=key==='moss_cape_frog',pine=key==='pinepool_toad',bull=key==='bullfrog';
  const glider=key==='malayan_flying_frog',ember=key==='cauldron_toad',drain=key==='drainpipe_croaker';
  if(moss||pine)for(const d of sides){
    for(let j=0;j<4;j++){
      const z=.024-.089*j;
      for(let i=0;i<(m.coarse?2:3);i++){
        const u=(.216+.457*i+.131*(j%2))*d;
        const [x,y]=back(z,u),a=i*.52;
        const h=.196-.072*a+.018*Math.sin(3*p.t+j+i);
        const tip=[x+d*(.104+.075*a),y+(moss?-.051:h*.337)-a*.118,z-(moss?.224:.177)];
        const k=moss?(i%2?0x70a225:0x9bb93c):shade(c,1.248-.161*(j%2));
        if(pine)plate(m,back,z,u,.077,.449,c,.051);
        vaneTip(m,[x*.874,y-.028,z],[x+d*.106,y+h*.64,z-.087],tip,
          [.098,.011*d,.023*d],k,shade(c,.681),[d*a,1-a,0]);
        if(moss&&!m.coarse)m.curve([[x,y,z,.011,0x85ac21],
          [x+.102*d,y+h*.731,z-.086,.007,0xc8de4d],[...tip,.001,0xbccc42]],5);
      }
    }
    if(moss){
      const x=d*.106;
      m.curve([[x,.192,-.106,.014,c],[x*1.31,.334,-.142,.011,0x72a412],
        [x*2.12,.474,-.083,.004,0xaec533]],6);
      for(let i=0;i<5;i++){
        const r=i/5,s=i%2?-1:1,a=x*1.35+.079*d*r,y=.327+.143*r,z=-.14+.055*r;
        vaneTip(m,[a,y,z],[a+.047*d*s,y+.047,z-.022],
          [a+d*s*(.121-.074*r),y+.074,z-.066],[.009,.031,.016],
          i%2?0xa7c739:0x8ab417,0x3c600c);
      }
    }
  }
  if(ember){
    // A lip of cooled rock with short volcanic vents and a molten centre.
    m.group(0,.133,-.154,0,()=>{
      m.lathe([[-.088,.186,.192,c],[.053,.246,.209,0x552328],
        [.137,.199,.167,0x722729],[.178,.231,.181,0x392330],
        [.193,.152,.127,0x542229],[.158,.137,.118,0xfe5d16],
        [.176,0,0,gold]],13,true,true);
      for(let i=0;i<6;i++){
        const a=i*1.0472,x=Math.cos(a)*.177,z=Math.sin(a)*.151;
        m.sweep([[x,.081,z,.063,0x492130],[x*1.142,.174,z*1.051,.051,c],
          [x*1.161,.224+(i%2)*.054,z*1.181,.006,0xffab21]],6,true);
      }
    });
  }
  for(const d of sides){
    if(bull&&habitat&&stage==='elder'){
      const inflating=.5+.5*Math.sin(5*p.t);
      const x=d*(.251+.012*inflating);
      // An older caller has a pair of pleated cheek sacs. Their
      // lower folds soften as they draw breath for the next call.
      m.group(x,.059,.169,d*.429,()=>{
        const sac=contour(m,[[-.137,0,.013,.013],[-.108,.064,-.067,.067],
          [-.034,.111,-.128,.094],[.039,.123,-.133,.084],[.098,.093,-.109,.04],
          [.138,.067,-.096,-.027],[.163,0,-.061,-.061]],
          0xeeac2f,{n:16,belly:0xbc7143,back:0xffdc78,bib:-.34});
        if(!m.coarse)for(const a of [.72,1.118,1.592,2.067]){
          marking(m,sac,[[-.098,a*d,.001],[.009,a*d,.007+.005*(1-inflating)],[.132,a*d,.001]],0xae602b);
        }
      },.863+inflating*.226+.091*p.hit);
    }
    if(bull&&stage){
      const old=stage==='ancient',w=old?(habitat?.112:.189):habitat?.061:.132;
      for(let i=0;i<(old?5:3);i++){
        const z=.047-i*.077,[x,y]=back(z,d*(old?.84:.527));
        const h=(old?(habitat?.308:.125):habitat?.129:.235)*(1-.124*i);
        m.curve([[x,y-.04,z,w*.64,c],[x+d*w*.411,y+h*.449,z-.033,w*.471,shade(c,1.195)],
          [x+d*w,y+h,z-(old&&!habitat?.197:.103),.004,0xf6d986]],7);
      }
    }
    if(drain||bull&&habitat&&stage!=='elder'){
      const r=(drain?.079:.094)+.012*Math.cos(p.t*5);
      m.ellipsoid(d*.241,.029,.161,r,r*.852,r*.838,drain?0xffce4c:0xe3d477,10,6);
    }
    if(!m.coarse)for(let i=0;i<5;i++){
      const [x,y,z]=back(.046-i*.059,1.298*d);
      bead(m,x,y,z,.029,shade(c,.721));
      bead(m,x+d*.008,y+.011,z,.023,glider?habitat?0xff7893:gold:shade(c,1.54));
    }
  }
}

export function hood(m,p,c,gilt){
  const edge=gilt?0xf9b327:0xc68c4d;
  // Spread from the ribs at the base of the neck. A single tapered hood
  // lies behind the throat in the alert pose and folds back into the strike.
  m.group(0,0,-.143,0,()=>{
    const field=p.form?.habitat,rank=p.form?.stage;
    const royal=gilt&&field&&rank==='ancient';
    const w=(royal?.411:gilt?.337:field?(rank==='elder'?.32:.369):.238)*(.116+.884*(p.form?.fan??1));
    const hood=contour(m,[[-.338,0,.071,.071],[-.283,w*.368,.013,.099],
      [-.226,w*.713,.006,.107],[-.158,w*.94,-.032,.099],
      [-.071,w,-.034,.063],[.009,w*.879,-.039,.059],
      [.063,w*.566,-.021,.051],[.089,0,.026,.026]],
      c,{side:shade(c,.869),belly:shade(c,1.146),back:shade(c,.809),n:20});
    for(const d of sides){
      for(let i=0;i<4;i++){
        const z=.006-.065*i;
        marking(m,hood,[[z-.076,2.809*d,.002],[z-.029,d*2.294,.012],
          [z,1.944*d,.017],[z+.027,1.497*d,.012],[z+.041,d*1.068,.002]],edge);
      }
      rosette(m,hood,-.073,d*.689,.053,.287,edge,dark);
      if(royal)undyed(m,()=>{
        // The paired gold fins pivot with the hood. The red stones are
        // seated on both faces, including the back visible when chased.
        for(let j=0;j<4;j++){
          const u=.119+.054*j,h=.047-.042*j;
          const x=.217+.117*j,k=.374-.059*j;
          const blade=vaneTip(m,[d*u,.046,h],[d*(u+.061),.066,(k+h)*.57],
            [d*x,-.016,k],[d*.078,.022,-.019*j],gold,0xa05215,[0,1,0]);
          const [a,b,z]=blade(.5,.5,.005);
          for(const face of sides){
            m.ellipsoid(a,b+face*.014-.019,z,.04,.034,.055,0xad1631,8,5);
            if(!m.coarse)bead(m,a-.009,b+.043*face-.019,z+.021,.012,pearl);
          }
        }
        const h=hood(-.083,1.652*d).slice(0,3);
        m.curve([[...h,.031,edge],[d*(w+.053),.073,-.174,.021,gold],
          [d*(w-.041),.107,-.297,.017,edge],[d*.162,.081,-.289,.014,gold],
          [d*.113,.076,-.224,.009,edge]],7);
        const ax=d*(w+.04),az=-.213;
        m.ellipsoid(ax,.101,az,.051,.034,.07,0xca2649,9,7);
        bead(m,ax,.129,az+.029,.016,pearl);
      });
      if(gilt)m.curve([[d*.213,-.117,0,.023,edge],[d*.277,.023,.023,.036,gold],
        [d*.216,.146,.111,.019,0xffd260],[d*.084,.186,.186,.001,edge]],8);
    }
  },1-.207*p.hit,-Math.PI/2+.187*p.hit);
}
export function scalePattern(m,p,x,y,z,r,a,c) {
  if(m.coarse)return;
  const {key}=p;
  m.group(x,y,z,1.571-a,()=>{
    if(key==='cloudscale_viper'){
      m.curve([[-.076,.016,.079,.023,pearl],[-.019,.049,.082,.043],
        [.049,.018,.084,.027],[.019,-.021,.097,.022],[-.007,.012,.101,.009]],6);
    }else if(key==='porcelain_krait') {
      for(let i=0;i<4;i++)m.ellipsoid(.025*Math.sin(i*1.571),.025*Math.cos(i*1.571),r,.017,.018,.009,0x3349b6,6,4);
    }else {
      const stripe=key==='paradise_tree_snake'?0xefa01b:key==='sunlit_bronzeback'?pearl:shade(c,.57);
      for(let i=-1;i<=1;i++)
        m.ellipsoid(i*.038,r*.744,r*.638-i*i*.009,.028,.027,.019,i===0?stripe:shade(stripe,1.173),6,4);
    }
  });
}
