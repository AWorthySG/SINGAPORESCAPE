import {tuft} from '../creatures/tufts.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import {sheet} from '../../preview-3d/modelling.js';
import {shade,sides,cream} from './forms.js';

const tau=2*Math.PI;

// The thick roots stay with the existing mane joint. Fan the fine locks
// along its outer edge, including the nape seen from the playing camera.
export function ruffEdge(m,sun,star,broken){
  const n=sun?12:star?15:11;
  const body=star?0x244386:sun?0xf38022:0xb82418;
  const tip=star?0x84cdf9:sun?0xffe466:0xff7241;
  const k=star?.086:sun?.12:.162;
  surface(m,finish.fur,()=>{
    for(let j=0;j<n;j++){
      if(broken&&(j%3===0||!sun&&!star&&j===5))continue;
      const t=(j+.5)*tau/n,x=Math.sin(t),y=Math.cos(t);
      const sign=x<0?-1:1,flip=(j%2-.5)*.046;
      const long=(star?.162:sun?.2:.131)+flip;
      m.group(.274*x,.265*y,0,0,()=>{
        const bend=sign*(sun?.018:star?.049:.091);
        tuft(m,.021*sign,.018,k-.072,bend,long,-.146,.061,body,tip,[0,1,.521],.789);
        if(m.coarse===2) return;
        tuft(m,.076*sign,-.002,k-.112,
          bend+.05*sign,long*.841,-.169,.067,shade(body,.861),tip,[0,1,.111],.669);
        if(m.coarse)return;
        tuft(m,-.038*sign,.053,k-.091,bend*.42,long*.818,
          -.217,.037,body,tip,[0,1,.531],.737);
        if(!sun&&!star)tuft(m,.041*sign,-.007,-.043,-.027*sign,.057,-.219,
          .067,0x9e2316,0xf05d21,[0,1,-.153],.876);
      },1,0,-t);
    }
  });
}

export function muzzleHair(m,coat,light,star=false){
  for(const d of sides){
    for(let j=0;j<(star?1:m.coarse?2:4);j++){
      const h=.057-j*.039,r=.162+.026*Math.sin(j*2.686);
      tuft(m,d*.156,h,r,d*(star?.086:.147),-.066-j*.012,-.057,
        .043,coat,j%2?light:cream,[d,.113,.974],.636);
    }
    if(!m.coarse){
      tuft(m,.102*d,.104,.188,.084*d,.082,-.014,.029,
        coat,light,[0,.713,1],.66);
      tuft(m,.081*d,-.111,.207,.064*d,-.094,-.071,.037,coat,light,[d,0,1],.864);
    }
  }
}

// Join each crest to the mane with a carved marble wave. A fluted
// surface makes the silhouette and the groove work at the same scale.
export function marble(m,chip){
  const sky=0x9cbbdf,white=0xfffdf6,shade=0x759dc5;
  const colour=(u,v)=>v>.897?0xe9f6ff:u<.249||u>.73?shade:u<.382?0xc2d5ed:white;
  for(const d of sides){
    for(let j=0;j<4;j++){
      if(chip&&j%2===0)continue;
      const sweep=j*.667+1.082;
      const wave=(u,v)=>{
        // Closed, fluted section. Sink the root into the brow and
        // roll each end up and back in one unbroken carved fold.
        const phase=(u-.5)*tau;
        const span=.26*Math.sin(Math.PI*v**.677)**.62;
        const across=Math.sin(phase)*span;
        const a=sweep+across+.172*Math.sin(7.8*v)+.768*v**4;
        const h=.214-.026*j-.644*v+.333*v**5+.042*Math.cos(a);
        const f=span*(.245*Math.cos(phase)+.032*Math.cos(4*phase));
        const r=.231+.156*Math.sin(v*Math.PI*.837)+.129*v**4+f;
        return [d*r*Math.sin(a),h+.022*Math.cos(6.1*v+1.133*j)+.033*across,
          r*Math.cos(a)-.253*v**3+.026];
      };
      sheet(m,wave,m.coarse?7:12,m.coarse?9:15,colour,d<0);
      if(!m.coarse){
        const edge=[];
        for(let i=0;i<=13;i++){
          const t=i/13;
          const [x,h,z]=wave(.437,t);
          edge.push([x+.004*d,h+.004,z,.002+.012*Math.sin(Math.PI*t),white]);
        }
        m.sweep(edge,6);
      }
    }
    // Side burns break into small waves against the blue scales.
    tuft(m,d*.147,-.122,.236,d*.138,-.222,-.171,.072,sky,white,[d,0,1],.796);
    if(m.coarse!==2)tuft(m,d*.152,-.147,.197,d*.232,-.197,-.086,.067,sky,white,[d,0,1],.759);
  }
}
