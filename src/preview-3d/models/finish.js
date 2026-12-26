import {carryGuard} from './shields.js';
import { arm } from './joints.js';
import { gold, badge, pearl } from './figure.js';

// Shade only the metal, retaining the original facet highlights and leather
// grips. Scoped spans leave skin and shared rigid geometry untouched.
export function metal(m,start,colour) {
  if (!colour) return;
  const v=m.data,r=(colour>>16&255)/255,g=(colour>>8&255)/255,b=(colour&255)/255;
  for (let i=start*9+6;i<m.count*9;i+=9) {
    const red=v[i],green=v[i+1],blue=v[i+2];
    if (blue<.29 || green>blue+.04 || red>blue || blue-red>.31) continue;
    const a=(red+green+blue)/3;
    const white=Math.max(0,(a-.67)*2);
    const shade=Math.min(1,.15+a*1.55)*(1-white);
    v[i]=r*shade+white; v[i+1]=g*shade+white; v[i+2]=b*shade+white;
  }
}

export function freeHand(m,p,side) {
  const {trim,kit,active:a,ready:r,release:k,stride}=p;
  const raise=side===p.side?k:0;
  const hand=[side*(.495-.24*raise),.553+.136*a+.067*r,.244+.521*raise+.069*stride*side];
  arm(m,side,hand,trim);
  if (side===1&&kit?.shield&&!carryGuard(m,kit,hand,.52-.38*a)) m.group(...hand,.52-.38*a,()=>{
    m.ellipsoid(0,0,.086,.242,.277,.072,gold,12,6);
    m.ellipsoid(0,0,.114,.214,.249,.067,kit.guard||0x344881,12,6);
    badge(m,0,0,.188,.123,pearl,6);
  });
}
