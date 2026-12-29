import {vaneTip} from '../creatures/vanes.js';
import {crag} from '../creatures/masonry.js';
import {fin} from './fins.js';
import {sides,red,cream,brass,gold,gleam,leaf,bead,bell,shade} from './forms.js';

export function pagoda(m){
  // Eaves built on a hexagon, with a lifted ridge at every hip.
  m.frustum(0,.301,0,.179,.146,.179,0xad3537,6);
  for(let j=0;j<3;j++){
    const h=.344+.114*j,r=.237-.043*j;
    m.frustum(0,h,0,r,r*.56,.066,0xb7282b,6);
    m.frustum(0,h+.052,0,r*.551,r*.456,.086,cream,6);
    for(let i=0;i<6;i++){
      m.group(0,h,0,i*Math.PI/3,()=>{
        m.curve([[0,.061,r*.461,.013,red],[0,.011,r*.876,.021,brass],
          [0,.007,r*1.073,.017,gold],[0,.053,r*1.197,.004,gleam]],6);
        m.rod(0,-.064,r*.567,0,.004,r*.582,.014,red,6);
        if(!j)bell(m,0,-.072,r*1.057,.033,gold);
      });
    }
  }
  m.frustum(0,.723,0,.058,.008,.162,gold,8);
  bead(m,0,.807,0,.027,gleam);
}
export function seagrass(m){
  for(const d of sides){
    const rows=[];
    for(let j=0;j<9;j++){
      const a=(j-3)*.306,r=j%2?.326:.422;
      const x=d*(.264+r*Math.sin(a)),y=.226+r*Math.cos(a);
      rows.push([[d*.211,.143,-.044-.014*j],[x,y,-.193-.132*Math.sin(a)]]);
    }
    fin(m,rows,0x369798,0xc4814e,.017,0xe2ffbf);
    for(let j=1;j<7;j++){
      const [x,y,z]=rows[j][1];
      m.curve([[x*.823,y*.851,z+.037,.021,0xa45a35],[x,y,z,.024,0xc88055],
        [x+.033*d,y+.047,z-.021,.002,cream]],6);
    }
  }
}
export function fen(m,p,y,quarry){
  for(const d of sides){
    if(quarry){
      for(let j=0;j<4;j++){
        const x=d*(.158+.084*j),z=-.241+.026*j;
        const rise=.219+.143*Math.sin(j+1.07*d);
        const c=shade(p.c,1.13+j*.076);
        crag(m,x,y+.034,z,.127,.164,.133,c,.157*d*j);
        crag(m,x+.053*d,y+rise,z,.117,.187,.137,c,.242*d*j);
        if(j<3)for(let i=0;i<4;i++)
          leaf(m,x+.031*d,y+rise+.139,z,i*1.71,.092,i%2?0x6c9726:0xc9d248,-.412);
      }
    }else{
      // Pleated pads turn with the back. Keep the throat sac exposed.
      m.group(.173*d,y+.023,-.143,d*.46,()=>{
        const fan=[];
        for(let i=0;i<13;i++){
          const a=.157+.176*i,r=i%2?.397:.433;
          fan.push([[.029*d,.071,-.042],[d*r*Math.cos(a),r*Math.sin(a),-.112]]);
        }
        fin(m,fan,0x699c22,0xd1d94e,.009,0xb6d449);
      },1,-.211,d*(-.289+.101*p.beat));
    }
  }
}
export function frill(m,p,white){
  for(const d of sides){
    if(white){
      for(let j=0;j<3;j++){
        const x=d*(.063+.046*j);
        m.curve([[x,.061,-.021,.039,p.c],[x*1.194,.134,-.103,.041,cream],
          [x*1.593,.279-.047*j,-.18,.022,0xfcca53],[x*1.707,.337-.046*j,-.27,.001,cream]],7);
      }
    }else{
      const rays=[];
      for(let j=0;j<=10;j++){
        const a=(j-4.1)*.274,r=.21+.026*(j%2)+.031*p.prep;
        rays.push([[.088*d,.011,-.005],[d*(.126+Math.cos(a)*r),
          .017+Math.sin(a)*r,-.153-.051*p.drive]]);
      }
      fin(m,rays,p.c,0xffde76,.008,0x6fa333);
      for(let j=1;j<10;j+=2){
        const [x,y,z]=rays[j][1];
        vaneTip(m,[x*.81,y*.783,z*.791],[x,y,z],[x*1.116,y*1.211,z-.063],
          [.017*d,-.014,.006],cream,brass);
      }
    }
  }
}
export function spinal(m,p,white){
  for(let j=0;j<6;j++){
    const z=.171-.086*j,r=.084+.039*Math.sin(j*.674);
    if(white)for(const d of sides)m.curve([[.101*d,.115,z,.051,p.c],
      [.111*d,.187,z,.054,cream],[.147*d,.186+r,z-.068,.024,0xc3ece4],
      [.153*d,.221+r,z-.117,.001,cream]],7);
    else m.sweep([[0,.136,z,.037,p.c],[0,.218,z-.037,.055,p.k],
      [0,.187+r,z-.106,.001,gold]],6,true);
  }
}
