import {sides,pearl,gold,shade} from '../creatures/shapes.js';
import {leaf,blossom} from '../field/details.js';
import {bead} from '../../preview-3d/models/figure.js';

// Use the same pestle endpoints for the tool and the paw. The opposite
// paw stays on the mortar, even on the forward swing.
function pestle(p){
  const [u,v]=[p.t*4.38,.105*p.hit];
  const lift=.5+.5*Math.cos(u);
  return [p.form?.habitat?-1:1,.167+.047*Math.sin(u)+.036*lift,.107+.106*lift+v];
}
function toss(p){
  const phase=p.t*3.45;
  const arc=Math.sin(phase);
  return [.143*Math.cos(phase),.318*arc*arc*(1-.811*p.hit)];
}
export function grasp(p,h,d,arm){
  if(p.key==='jade_hare'){
    const [side,a,b]=pestle(p);
    arm[0]=d===side?d*a*.92:.164*d;
    arm[1]=h+(d===side?b*.84-.061:-.081)+.036*p.hit;
    arm[2]=.393+.182*p.hit;
  }else if(p.key==='dawn_mochi_hare'){
    const [x,lift]=toss(p);
    arm[0]=.146*d;
    arm[1]=h+.059+x*d*.374+lift*.218;
    arm[2]=.415+.166*p.hit;
  }
}

export function moonSnack(m,p,h){
  if(p.key==='dawn_mochi_hare'){
    const [x,lift]=toss(p);
    const flat=Math.max(0,1-lift*19);
    m.group(x,h+.218+lift,.523+.166*p.hit,0,()=>{
      const w=.099+.017*flat;
      m.lathe([[-.099,0,0,0xca4163],[-.088,.62*w,.64*w,0xf75a82],
        [-.042,w,w,0xfb7994],[.026,w,w,0xff95b5],[.081,w*.674,w*.648,0xffadc2],
        [.098,0,0,0xffc9cc]].map(([y,...rest])=>[y*(1-.218*flat),...rest]),13,true,true);
      if(!m.coarse)for(let i=0;i<5;i++){
        const a=.522*i;
        bead(m,.076*Math.sin(a),.064+.007*Math.sin(4*a),.076*Math.cos(a),.009,0xffead3);
      }
    },1,.341*Math.sin(p.t*3.45),x*1.72);
    return;
  }
  const {habitat,stage}=p.form||{};
  const [d,w,lift]=pestle(p);
  const low=habitat?0x20495c:0x0d584c,high=habitat?0x56c4c9:0x43bc84;
  const mid=shade(high,.748),old=stage==='ancient',band=stage==='elder'||old?gold:0xbaf7cb;
  m.group(0,h-.061+.036*p.hit,.42+.182*p.hit,0,()=>{
    // Glazed foot, hollow well and overhanging lip.
    m.lathe([[-.153,0,0,low],[-.143,.104,.089,low],[-.124,.113,.094,high],
      [-.097,.086,.079,low],[-.081,.115,.091,mid],[-.031,.151,.117,high],
      [.033,.162,.126,mid],[.047,.18,.144,low],[.066,.182,.14,band],
      [.081,.147,.119,high],[.052,.141,.106,mid],[.022,.119,.092,low],
      [.009,0,0,low]],16,true,true);
    const n=old?9:stage?6:4;
    for(let j=0;j<n;j++){
      const a=2*Math.PI*j/n;
      m.group(.152*Math.sin(a),-.019,.12*Math.cos(a),a,()=>{
        m.ellipsoid(0,0,0,.035,.038,.011,low,8,5);
        m.ellipsoid(0,.001,.005,.025,.028,.011,band,8,4);
        bead(m,.003,.004,.016,.012,high);
      });
    }
    if(habitat||old)for(let j=-1;j<=1;j++)
      leaf(m,j*.046,.047,.002,j===0?-1.346:1.73*j,old?.221:.162,j?0x7fa425:0x64b24a,.679+.173*j);
    if(old)blossom(m,-.096*d,.079,.063,.068,pearl);
    m.curve([[0,.019,0,.036,low],[.051*d,.044,0,.048,mid],[w*d*.444,.377*lift,0,.032,high],
      [w*d,lift,0,.03,mid],[(w+.036)*d,lift+.044,0,.037,band],
      [(w+.048)*d,lift+.059,0,.006,high]],9);
  });
}

export function crescent(m){
  const path=[];
  for(let j=0;j<=13;j++){
    const a=(j/13-.5)*4.282;
    path.push([.067*Math.sin(a),-.047*Math.cos(a),.013,.03*Math.cos(a*.725),gold]);
  }
  m.curve(path,7);
}

// A bank of cloud rolls that narrows where it wraps behind the nape.
export function cloudFrill(m,h){
  for(let i=-5;i<=5;i++){
    const a=i*.417,x=.196*Math.sin(a),z=.184*Math.cos(a);
    const r=i%2?.069:.084;
    m.ellipsoid(x,h+.054+.041*(1-Math.cos(a)),z+.046,r,r*.841,r*.959,
      i%2?0xd9edff:pearl,10,6);
  }
  for(const d of sides){
    m.ellipsoid(d*.076,h-.016,-.45,.073,.081,.074,pearl,9,5);
    m.ellipsoid(d*.043,h+.051,-.389,.083,.078,.107,0xdce7ff,9,5);
  }
}
