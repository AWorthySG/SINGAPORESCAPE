import {sides,shade,pearl,lock} from './shapes.js';
import {rigid,bead,tau} from '../../preview-3d/models/figure.js';

function hawser(m){
  // Each twist climbs to the next coil at the back of the pile.
  for(let j=0;j<(m.coarse?1:2);j++){
    const steps=m.coarse?31:73,points=[];
    for(let i=0;i<=steps;i++) {
      const a=(i/steps)*tau*2.42-1.73;
      const roll=a*10+j*Math.PI;
      const r=.364+.042*Math.cos(a*.43)+.011*Math.cos(roll);
      points.push([Math.sin(a)*r,.041+.026*a/tau+.016*Math.sin(roll),Math.cos(a)*r*1.177,
        m.coarse?.04:.023,j?0xae5c24:0xe9973b]);
    }
    m.sweep(points,m.coarse?5:7);
  }
  m.curve([[.281,.074,.244,.042,0x90502b],[.285,.073,.372,.039,0xd38a3b],
    [.389,.031,.451,.035,0xe19745],[.481,.028,.442,.039,0xad5622]],7);
  for(let j=-1;j<=1;j++)m.rod(.476,.031,.44,.531,.017,.44+.038*j,.012,0xffb960,6);
}
export function gather(m,p,c,k,h){
  const dock=p.key==='dock_rat',reach=.134*p.hit;
  if(dock){
    if(m.coarse)hawser(m);else rigid(m,'dock/coil',hawser);
  }
  m.ellipsoid(0,h,-.019,.261,.256,.311,c,13,8);
  m.ellipsoid(0,h-.033,.082,.229,.212,.213,k,13,8);
  for(const d of sides){
    const z=.079*p.step*d;
    m.ellipsoid(.161*d,h-.097,-.078+z,.133,.179,.203,c,11,7);
    m.ellipsoid(.171*d,h-.228+Math.max(0,z),.052+z,.079,.048,.147,0xf8a392,10,5);
    const y=h+(dock?-.187:.059)+reach*.172;
    const hand=[d*(dock?.13:.062),y,.327+reach];
    m.curve([[.167*d,h+.117,.024,.071,c],[.222*d,h+.007,.108,.062,c],
      [d*.149,y,.257+reach,.043,shade(c,1.226)],hand.concat(.026,0xe28d78)],8);
    for(let i=-1;i<2;i++){
      m.ellipsoid(hand[0]+(dock?.02*i:0),y+(dock?0:.023*i),hand[2],.024,.019,.046,0xf99685,7,4);
      if(!m.coarse)bead(m,.173*d+.032*i,h-.233+Math.max(0,z),.178+z,.018,0xfca792);
      lock(m,.221*d,h+.067+i*.048,-.019,d*.05,-.099,-.137,.047,c,shade(c,1.208));
    }
  }
  if(!dock){
    m.group(0,h+.07,.338+reach,0,()=>{
      m.ellipsoid(0,0,0,.049,.093,.041,0xf8b74c,10,6);
      m.ellipsoid(.003,0,.016,.039,.087,.039,pearl,10,6);
      m.curve([[.01,-.074,.029,.003,0xa7763e],[-.003,-.016,.056,.008,0xe3ab5a],
        [.017,.067,.039,.003,0xf5ce78]],5);
    },1,.19,.315);
  }
}
export function tailCurl(m,p,c,k){
  const sway=.048*Math.sin(p.t*4);
  if(p.key==='rat'){
    m.curve([[0,.237,-.27,.046,0xcc7452],[.179,.108,-.449,.044,0xee7a74],
      [.352+sway,.138,-.416,.046,0xf8848b],[.459+sway,.251,-.37,.041,0xf89891],
      [.421+sway,.382,-.329,.037,0xfa9799],[.306+sway,.381,-.34,.034,0xff9e8c],
      [.289+sway,.302,-.328,.024,0xfd8c89],[.327+sway,.303,-.289,.004,0xf78878]],8);
    return;
  }
  if(p.key==='field_rat'||p.key==='dock_rat') {
    const dock=p.key==='dock_rat';
    m.curve([[0,.233,-.18,.048,0xca666f],[.085,.081,-.359,.044,0xde7b7c],
      [.269,.037,-.369,.042,0xff9c8c],[.431,.046,-.21,.037,0xf78e7c],
      [.462+sway,.061,0,.029,0xfca090],[.391+sway,dock?.057:.217,.151,.021,0xf68b85],
      [.304+sway,dock?.034:.324,.199,.002,0xffc699]],8);
    return;
  }
  const fox=p.key==='wild_dog';
  if(fox) {
    m.curve([[0,.298,-.226,.076,c],[.183,.296,-.437,.105,c],[.253+sway,.443,-.54,.13,c],
      [.262+sway,.623,-.466,.122,k],[.224+sway,.656,-.349,.091,k],
      [.181+sway,.578,-.264,.057,k],[.208+sway,.541,-.304,.003,c]],11);
  }else{
    m.curve([[0,.297,-.297,.076,c],[.128,.383,-.489,.086,c],[.237+sway,.476,-.506,.099,c],
      [.253+sway,.661,-.441,.129,k],[.211+sway,.749,-.314,.087,k],[.098+sway,.798,-.236,.004,pearl]],10);
    for(const d of sides)lock(m,.203+sway,.512,-.444,.16*d,.223,-.03,.071,c,k);
  }
}
export function mane(m,d,c,k,h){
  for(let j=0;j<4;j++){
    const y=h+.114-j*.047;
    lock(m,.181*d,y,.201,.061*d,-.137,-.079,.059,c,shade(c,1.112));
    lock(m,.039*d,y,.291,.066*d,-.137,.04,.066,k,pearl);
    if(!m.coarse)lock(m,.211*d,h-.031,.138-.11*j,.07*d,-.11,-.118,.052,c,shade(c,.731));
  }
}
