import { contour,marking,rosette } from './contour.js';
import { bead} from '../../preview-3d/models/figure.js';
import { blossom, leaf } from '../field/details.js';
import { dark, gold, pearl, shade, sides } from './shapes.js';

export function shellTiles(m,p,cap,rim) {
  const {key,art}=p;
  if(art==='breakwater_shellback') {
    // The layered breakwater on its back is also the shell.
    for(let i=0;i<4;i++){
      const r=.414-.074*i;
      m.group(.027*Math.sin(i*2.1),.179+.131*i,-.041,i*.72,()=>{
        m.ellipsoid(0,0,0,r,.142-i*.011,r*.935,[0x705374,0x957696,0xb789a1,0xd1a7bd][i],11,6);
        if(!m.coarse) {
          for(const d of sides){
            bead(m,r*.788*d,.074,r*.34,.024,0xf8cf76);
            bead(m,r*.894*d,.052,r*.283,.016,0xffe5ad);
            bead(m,r*.611*d,.083,-r*.424,.023,0xffe5ad);
          }
          blossom(m,-r*.44,.063,r*.81,.057,0xf9bf59);
        }
      },1,0,Math.cos(2.3*i)*.108);
    }
    return;
  }
  const rose=key==='rose_reef_turtle',sky=key==='cloudstep_tortoise',tile=key==='my_tile_terrapin';
  if(!sky&&!rose){
    for(let i=0;i<7;i++) {
      const a=i*1.0472,top=i===6;
      m.group(top?0:.271*Math.sin(a),top?.326:.241,top?0:.31*Math.cos(a),a,()=>{
        const c=shade(cap,1.026+(i%3)*.062);
        m.frustum(0,0,0,.168,.151,.065,rim,6);
        m.frustum(0,.039,0,.149,.118,.055,c,6);
        if(tile){
          m.group(0,.073,0,0,()=>blossom(m,0,0,0,.107,i%2?0xf6609b:0xeac56c),1,-1.571);
        }else if(!m.coarse) {
          m.ellipsoid(.026,.065,-.008,.096,.023,.089,shade(c,1.16),8,4);
          if (key==='hawksbill_turtle'||art==='wildform_tideline_terrapin') {
            bead(m,.074,.088,0,.014,pearl);
            bead(m,.054,.084,-.047,.019,gold);
          }
        }
      },1,top?0:.523);
    }
  }
  if(sky)for(const d of sides) {
    const x=d*.36;
    m.curve([[x,.168,.033,.034,gold],[x,.24,.186,.021],[x,.267,.093,.016],
      [x,.232,.066,.016],[x,.213,.112,.006]],6);
  }
  if(rose) for(let j=0;j<7;j++) {
    const a=.898*j,x=.246*Math.cos(a),z=.216*Math.sin(a);
    m.group(x,.258,z,0,()=>{
      for(let i=0;i<3;i++) m.curve([[0,0,0,.027,0xfa7a86],[(i-1)*.066,.087,0,.027,0xffaaa0],
        [(i-1)*.092,.13+.022*(i%2),.037,.02]],6);
    });
  }
}

export function frogCloak(m,p,c) {
  const {key,art}=p;
  const moss=key==='moss_cape_frog',pine=key==='pinepool_toad';
  const glider=key==='malayan_flying_frog';
  if(moss||pine)for(let j=0;j<9;j++){
    const a=j*.681;
    m.group(0,.284,-.144,a,()=>{
      m.curve([[0,0,0,.062,shade(c,.824)],[0,.047,.151,.098,c],
        [0,.024,.255,.076,shade(c,1.27)],[0,-.126,.327,.008]],7);
      if(moss) leaf(m,0,.042,.208,0,.142,0xc1df3f,.31);
    });
  }
  if(!m.coarse)for(const d of sides)for(let i=0;i<5;i++){
    const h=.087-.038*i;
    const x=(.254+.012*i)*d;
    const z=.033-i*.06;
    bead(m,x,h,z,.031,shade(c,.721));
    bead(m,x+d*.008,h+.009,z,.024,glider?art==='wildform_malayan_flying_frog'?0xff7893:gold:shade(c,1.54));
  }
}

export function hood(m,p,c,gilt){
  const king=p.key==='king_cobra';
  const edge=gilt?0xf9b327:king?0xf6b94b:0xc68c4d;
  // Spread from the ribs at the base of the neck. A single tapered hood
  // lies behind the throat in the alert pose and folds back into the strike.
  m.group(0,0,-.143,0,()=>{
    const w=gilt?.323:king?.259:.246;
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
