// Shared facial landmarks and fine modelling on close-up creatures. Cache
// only rigid parts in local coordinates so a moving jaw, tail or shoulder
// can always carry a real part marker.
import {finish,surface} from '../../preview-3d/surfaces.js';
import {iris} from '../creatures/shapes.js';
import {rigid} from '../../preview-3d/models/figure.js';
import {sides,cream,shade,dark,gold,gleam,brass,gem} from './forms.js';
export const ink=0x321f36,rouge=0xf67976,snow=0xfffcf1;
export const tau=2*Math.PI;
export function sculpture(m,key,draw){
  if(m.coarse)draw(m);
  else rigid(m,'portrait/beast/'+key,draw);
}
export function gaze(m,x,y,z,r,brow=1,hue=ink,turn=.223,pupil=0){
  const d=Math.sign(x)||1;
  m.group(x,y,z,d*turn,()=>{
    iris(m,0,0,0,r,hue,snow,pupil);
    if(brow) {
      m.curve([[-1.067*r*d,.322*r,.605*r,.116*r,dark],[-.66*r*d,.696*r,.618*r,.271*r,dark],
        [.534*r*d,(.833+.531*brow)*r,.263*r,.339*r,dark],
        [1.312*r*d,(1.133+.687*brow)*r,-.201*r,.107*r,dark]],7);
    }
  });
}
export function blush(m,x,y,z,r,turn=.47,pigment=rouge){
  const d=Math.sign(x);
  m.group(x,y,z,d*turn,()=>{
    m.ellipsoid(0,0,-.004,r,r*.666,r*.264,pigment,10,6);
    if(!m.coarse)for(let j=-1;j<=1;j++){
      const X=j*r*.369;
      m.rod(X-.09*r,-.244*r,.177*r,X+.101*r,.262*r,.183*r,.074*r,0xffbd9f,5);
    }
  },1,.147);
}
export function frown(m,x,y,z,w,c=ink){
  m.curve([[-w+x,y-w*.18,z,.081*w,c],[x-w*.787,y+.074*w,z+w*.123,.174*w,c],
    [x,y+.302*w,z+w*.217,.156*w,c],[x+w*.787,y+.074*w,z+w*.123,.174*w,c],
    [x+w,y-w*.18,z,.074*w,c]],7);
}
export function tuft(m,x,y,z,r,d,c,light,roll=0,tip=.018){
  m.group(x,y,z,0,()=>{
    m.curve([[0,-.012,-.031,.029,shade(c,.631)],[.03*d,.049,.009,.082,c],
      [.023*d,.132,.013,.069,c],[-.016*d,.21,-.017,.041,light],
      [d*tip,.297,-.068,.001,light]],8);
    if(!m.coarse)m.curve([[.052*d,.059,.068,.004,light],[.053*d,.102,.084,.011,light],
      [.031*d,.171,.058,.006,light],[.019*d,.188,.036,.001,light]],5);
  },r,0,roll);
}
export function coronet(m,r,jewel,top=gold,band=brass,n=5){
  m.group(0,0,0,0,()=>surface(m,finish.metal,()=>{
    m.lathe([[-.031,.119,.119,band],[-.026,.155,.155,top],[-.016,.162,.162,gleam],
      [-.005,.16,.16,top],[.001,.154,.154,band],[.009,.154,.154,top],
      [.042,.164,.164,top],[.048,.165,.165,band],[.051,.171,.171,top],
      [.059,.173,.173,gleam],[.067,.168,.168,band],[.068,.157,.157,band],
      [.012,.136,.136,band],[.009,0,0]],m.coarse?12:26,true);
    // Fold a continuous sheet of metal into points. Give the underside
    // a copper colour and roll a bright rim over the cut edge.
    const steps=m.coarse?4:8,back=shade(band,.738);
    surface(m,finish.cloth,()=>m.lathe([[.047,.151,.151,0x6b1927],
      [.074,.141,.141,0x991622],[.093,.096,.096,0xbc2f30],[.099,0,0,0xcd3631]],m.coarse?10:18,true,true));
    for(let i=0;i<n;i++){
      const a=tau*i/n,h=(i===0?.191:i%2?.148:.158)+(5-n)*.008;
      m.group(0,0,0,a,()=>{
        let prev;
        for(let j=0;j<=steps;j++){
          const u=j/steps-.5,b=u*tau/n,q=1-2*Math.abs(u);
          const rise=q*q*(.684+.316*q);
          const y=.068+(h-.068)*rise,r=.167+.037*rise;
          const pos=(radius,height)=>[radius*Math.sin(b),height,radius*Math.cos(b)];
          const lip=pos(r+.003,y),face=pos(r,y-.011);
          const base=pos(.164,.049),inner=pos(r-.013,y-.002),foot=pos(.151,.038);
          if(prev){
            m.quad(prev.base,base,face,prev.face,j>steps*.5?top:shade(top,.918));
            m.quad(prev.face,face,lip,prev.lip,gleam);
            m.quad(prev.lip,lip,inner,prev.inner,top);
            m.quad(foot,prev.foot,prev.inner,inner,back);
          }
          prev={lip,face,base,inner,foot};
        }
        const tip=i===0?.025:.019;
        m.ellipsoid(0,h,.203,tip,tip,tip,top,7,4);
        if(!m.coarse){
          m.ellipsoid(-.006,h+.008,.216,.007,.006,.006,cream,5,3);
          m.ellipsoid(0,.019,.161,.012,.012,.009,gleam,7,4);
          m.sweep([[0,.055,.164,.008,band],[0,.088,.18,.011,gleam],
            [0,h-.009,.207,.002,top]],5);
        }
        if(i===0)gem(m,0,.069,.179,.068,jewel);
        else if(!m.coarse) m.ellipsoid(0,.056,.166,.016,.024,.011,jewel,7,4);
      });
    }
  }),r/.171);
}
export function pad(m,x,y,z,r,c,tip,cut=false){
  m.group(x,y,z,0,()=>{
    m.ellipsoid(0,0,0,.118,.087,.14,c,11,7);
    for(let j=-1;j<=1;j++){
      const u=.065*j,v=.073-.015*j*j;
      m.ellipsoid(u,-.014,v,.053,.067,.091,c,9,6);
      if(tip&&!cut)m.curve([[u,-.031,v+.047,.026,shade(tip,.745)],
        [u,-.017,v+.078,.027,tip],[u*1.04,-.024,v+.117,.016,tip],
        [u*1.039,-.04,v+.151,.001,cream]],7);
    }
  },r/.118);
}
export function plastron(m,x,y,z,r,c,k) {
  m.group(x,y,z,0,()=>{
    m.ellipsoid(0,0,0,.151,.173,.061,c,13,8);
    for(const d of sides){
      for(let i=0;i<3;i++){
        const a=-.087+i*.082;
        m.curve([[d*.024,a+.014,.057,.009,k],[d*.078,a+.011,.048,.009,k],
          [d*.122,a-.008,.022,.005,k]],5);
      }
    }
  },r/.151);
}
