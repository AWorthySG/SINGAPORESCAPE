import {carryGuard,starterShield} from './shields.js';
import { arm } from './joints.js';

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
  const relaxed=kit?.shield&&side===1?0:1-a;
  const hand=[side*(.477-.222*raise-.041*relaxed),.532+.157*a+.067*r-.134*relaxed,
    .239+.526*raise+(.074+.084*relaxed)*stride*side-.127*relaxed];
  arm(m,side,hand,trim);
  if (side===1&&kit?.shield&&!carryGuard(m,kit,hand,.52-.38*a)) m.group(...hand,.52-.38*a,()=>{
    starterShield(m,'backup',kit.guard);
  });
}
