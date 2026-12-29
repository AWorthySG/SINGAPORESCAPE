import {vaneTip} from './vanes.js';
import {contour,marking} from './contour.js';
import {gold,pearl,dark,sides,iris} from './shapes.js';
import {surface,finish} from '../../preview-3d/surfaces.js';

const blue=0x475472;

export function runner(m){
  const fur=0x414051,tip=0x8f8ba0;
  const face=contour(m,[[-.249,0,0,0],[-.167,.162,-.139,.154],[-.049,.214,-.191,.198],
    [.079,.206,-.171,.169],[.166,.169,-.141,.096],[.241,.096,-.11,.023],
    [.334,.051,-.092,-.047],[.349,0,-.057,-.057]],fur,{n:16,belly:tip});
  for(const d of sides){
    marking(m,face,[[-.084,1.138*d,.001],[.054,d*1.051,.024],
      [.168,1.033*d,.043],[.24,1.193*d,.001]],dark);
    m.group(.119*d,.013,.179,.571*d,()=>{
      m.ellipsoid(0,0,-.011,.061,.048,.024,dark,10,6);
      iris(m,-.008*d,0,.007,.044,gold,pearl,.776);
      m.curve([[-.061*d,.044,.018,.003,tip],[0,.052,.024,.013,fur],
        [.064*d,.078,-.013,.006,tip]],6);
    });
    for(let i=0;i<3;i++)vaneTip(m,[d*.129,-.073,.154],[d*.204,-.069-.031*i,.073],
      [d*(.312-.021*i),-.038-i*.059,-.099],[.031*d,.042,.012],fur,i%2?tip:blue);
    for(let j=0;j<3;j++)m.sweep([[d*.037,-.087,.311,.004,pearl],
      [d*.116,-.086-.014*j,.339-j*.019,.003,tip],[d*.224,-.057-.041*j,.363-j*.038,0,tip]],4,true);
  }
  m.ellipsoid(0,-.052,.323,.063,.038,.044,dark,9,6);
}

export function burlap(m){
  surface(m,finish.cloth,()=>{
    m.lathe([[-.201,0,0,0xbb7634],[-.167,.146,.143,0xc38040,.029],
      [-.089,.223,.204,0xebae59,.023],[.076,.236,.219,0xeeb666],
      [.184,.179,.147,0xd69447],[.201,0,0,0xfacd79]],12,true,true);
    for(const d of sides){
      m.group(.091*d,.014,.206,.376*d,()=>{
        m.ellipsoid(0,0,0,.046,.044,.018,dark,10,6);
        for(const i of sides)m.rod(.019*i,-.019,.016,-.019*i,.019,.017,.005,pearl,4);
      });
      const seam=Array.from({length:6},(_,j)=>{
        const x=j*.034;
        return [x*d,-.078+.002*j*j,.023+.206*Math.sqrt(1-(x/.225)**2),.007,dark];
      });
      m.sweep(seam,6);
      for(const [x,y,z] of seam.slice(1)){
        m.rod(x-.003,y+.014,z-.002,x+.004,y-.015,z+.003,.006,dark,5);
      }
      for(let j=0;j<6;j++){
        const f=j/5;
        m.sweep([[.102*d,.046,.095,.023,0xae743c],[.224*d,.024,.114-.044*j,.027,0xc88c3d],
          [d*(.314-.031*f),-.158+.048*(j%2),.164-.047*j,.001,0xffe59c]],5,true);
      }
    }
  });
}
