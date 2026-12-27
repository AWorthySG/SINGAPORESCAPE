import { bead, badge } from '../../preview-3d/models/figure.js';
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
    const x=(.282+.032*i)*d;
    const z=.033-i*.06;
    bead(m,x,h,z,.042,shade(c,.721));
    bead(m,x+d*.012,h+.014,z,.034,glider?art==='wildform_malayan_flying_frog'?0xff7893:gold:shade(c,1.54));
  }
}

export function hood(m,p,c,gilt) {
  const cobra=p.key==='spitting_cobra',edge=gilt?0xf9b327:0xad6530;
  for (const d of sides) {
    m.group(.174*d,-.114,-.062,d*.187,()=>{
      m.ellipsoid(0,0,0,.196,.286,.089,shade(c,.568),14,8);
      m.ellipsoid(0,.003,.013,.189,.277,.091,edge,14,8);
      m.ellipsoid(-d*.023,-.019,.032,.159,.247,.089,c,12,7);
      for(let i=0;i<5;i++){
        const u=.213-i*.086;
        m.curve([[d*.005,u-.093,.094,.016,shade(c,.511)],
          [d*(.096-.013*Math.abs(2-i)),u-.04,.088,.022,gilt?0x4ec999:0xf4c469],
          [d*(.142-.014*Math.abs(2-i)),u-.039,.065,.007]],5);
      }
      if (gilt) m.curve([[0,.019,0,.067,edge],[.056*d,.198,-.082,.054,gold],
        [-.073*d,.287,-.174,.035,0xffe584],[-.23*d,.267,-.236,.001]],8);
      if(!m.coarse)badge(m,d*.041,.054,-.09,.072,cobra?0xfee199:gold,5);
    },1,.221,-d*.351);
  }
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
