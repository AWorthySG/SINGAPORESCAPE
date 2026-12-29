import {undyed} from '../paint/palette.js';
import {finish,surface} from '../../preview-3d/surfaces.js';

// One edge of a slab torn from a wild hive. The wax has depth on both
// sides, the centres recede and a bead of honey hangs under the broken edge.
export function honeycomb(m,t){
  undyed(m,()=>{
    surface(m,finish.matte,()=>{
      m.group(0,0,0,0,()=>{
        for(const [i,j] of [[0,0],[0,2],[1,1],[-1,1],[1,-1],[-1,-1],[0,-2],[1,3],[-1,-3]]){
          const x=i*.087,z=j*.05;
          const cap=i===j||j===3||j===-1&&i===1,fill=cap?0xffcc5b:0xb94d0a;
          m.group(x,0,z,Math.PI/6,()=>{
            m.lathe([[-.039,0,0,0xee9120],[-.042,.049,.049,0xffd558],
              [-.028,.058,.058,0xd57818],[.031,.058,.058,0xe38c20],
              [.046,.052,.052,0xffe59d],[.046,.04,.04,0xffda65],
              [cap?.045:.028,.036,.036,fill],[cap?.052:.024,0,0,fill]],6,false);
          });
        }
      },1,Math.PI/2);
    });
    if(!m.coarse)surface(m,finish.wet,()=>{
      const y=-.196+.019*Math.cos(t*3);
      m.curve([[.087,-.052,.033,.018,0xf7a221],[.093,-.128,.018,.006,0xffbe41],
        [.101,y,0,.007,0xf7a221],[.103,y-.014,0,.013,0xf8b021],[.102,y-.028,0,0,0xffdb63]],6);
    });
  });
}
