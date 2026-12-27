// Shared facial landmarks and fine modelling on close-up creatures. Cache
// only rigid parts in local coordinates so a moving jaw, tail or shoulder
// can always carry a real part marker.
import {rigid} from '../../preview-3d/models/figure.js';
import {sides,cream,shade,dark,gold,gleam,brass,gem} from './forms.js';
export const ink=0x321f36,rouge=0xf67976,snow=0xfffcf1;
export const tau=2*Math.PI;
export function sculpture(m,key,draw){
  if(m.coarse)draw(m);
  else rigid(m,'portrait/beast/'+key,draw);
}
export function gaze(m,x,y,z,r,brow=1,hue=ink,turn=.223){
  const d=Math.sign(x)||1;
  m.group(x,y,z,d*turn,()=>{
    m.ellipsoid(0,0,-.001,r*.945,r*1.071,.691*r,hue,11,7);
    if(!m.coarse){
      m.ellipsoid(0,-.358*r,.482*r,.641*r,.426*r,.189*r,shade(hue,1.404),9,5);
      m.ellipsoid(.257*r,-.331*r,.634*r,.104*r,.104*r,.071*r,gleam,5,3);
    }
    m.ellipsoid(-.258*r,.373*r,.567*r,.336*r,.319*r,.193*r,snow,8,5);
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
  m.group(0,0,0,0,()=>{
    m.lathe([[-.027,.119,.119,band],[-.022,.155,.155,top],[.004,.156,.156,gleam],[.019,.152,.152,top],
      [.07,.167,.167,band],[.074,.151,.151,band],[.035,.126,.126,band],[.027,0,0]],18);
    for(let i=0;i<n;i++){
      const a=tau*i/n;
      m.group(0,0,0,a,()=>{
        const h=i===0?.153:.129;
        m.sweep([[0,.05,.147,.077,band],[0,.071,.15,.072,top],[0,h,.17,.013,top]],7);
        m.ellipsoid(0,h,.171,.029,.029,.029,top,9,6);
        if(!m.coarse)m.ellipsoid(-.008,h+.012,.192,.008,.008,.006,cream,6,4);
      });
    }
    gem(m,0,.041,.208,.054,jewel);
  },r/.171);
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
