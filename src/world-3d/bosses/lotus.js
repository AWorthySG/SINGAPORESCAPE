import {sides,cream,gleam,gold,shade} from './forms.js';
import {vane,vaneTip} from '../creatures/vanes.js';

const green=0x74bb28, lime=0xabe234, leaf=0xf2fa78;
function petal(m,x,y,z,roll,rise,wide,outer,inside) {
  m.group(x,y,z,0,()=>{
    const at=vane(m,[[[-.009,0,0],[.009,0,0]],
      [[-wide*.677,rise*.207,.021],[wide*.677,rise*.207,.021]],
      [[-wide,rise*.492,.029],[wide,rise*.492,.029]],
      [[-wide*.67,rise*.783,.017],[wide*.67,rise*.783,.017]],
      [[0,rise,-.014],[.002,rise,-.014]]],inside,outer,{vein:shade(inside,1.149),camber:.029});
    if(!m.coarse)m.sweep([.1,.29,.511,.707,.88].map(t=>[...at(t,.44,.002),.005*Math.sin(t*3.141),outer]),4,true);
  },1,.169,roll);
}

export function lotus(m,broken) {
  for(const d of sides){
    for(let i=0;i<3;i++){
      const angle=(i-1)*.626;
      petal(m,.144*d,.034,-.041,d*(angle-1.578),.238,.079,green,leaf);
      if(!m.coarse)petal(m,.141*d,.041,.01,d*(angle-1.593),.185,.047,0x77a62b,lime);
    }
    petal(m,.024*d,.121,0,-d*.812,.187,.071,green,lime);
  }
  if(broken)return;
  // Open the calyx around a raised yellow centre with a ring of
  // stamens. The entire flower is part of the breakable joint.
  m.ellipsoid(0,.31,-.017,.083,.053,.074,0xffae22,10,6);
  if(!m.coarse)for(let i=0;i<8;i++){
    const a=i*Math.PI*.25,x=.064*Math.cos(a),z=.064*Math.sin(a)-.012;
    m.rod(x*.68,.313,z*.68,x,.373,z,.006,gold,5);
    m.ellipsoid(x,.375+.011*(i%2),z,.013,.021,.012,gleam,6,4);
  }
  petal(m,0,.141,-.081,0,.254,.107,0xcf3967,0xf4778e);
  for(const d of sides) {
    petal(m,d*.041,.161,-.04,-d*.779,.247,.099,0xdc4463,0xff849e);
    petal(m,d*.038,.156,.029,-d*1.307,.221,.094,0xe14170,0xffa5b1);
    petal(m,d*.011,.154,.062,-d*.429,.169,.071,0xdd5778,0xff9eb7);
  }
  petal(m,0,.139,.104,0,.124,.068,0xf35072,0xffb7aa);
}

// Spread from sloping ribs behind the jaw. Sharply tapered below the
// throat, rounded at the temples. The cable serpent has a jointed rim.
export function cobraFrill(m,p,s,d){
  const edge=s.wire?0x55c4c0:s.pine?0x9665ce:s.jade?gold:p.k;
  const base=s.pine?0x47782c:s.wire?0x29447c:p.c;
  const tall=s.krait?.944:s.chilli?.732:s.hydra?.754:.862;
  const fan=(s.hydra?.737:s.wire?.961:s.pine?.776:s.jade?.965:.826)*(p.form?.lair?1.187:1);
  const rim=[[.047,-.291,-.053],[.187,-.221,-.041],[.306,-.11,-.026],
    [.363,.007,-.031],[.351,.081,-.055],[.282,.154,-.066],[.18,.174,-.093],[.034,.108,-.138]];
  const rows=rim.map(([x,y,z],i)=>[[0,y*.776*tall,-.106-.009*i],[x*d*fan,y*tall-.047,z-.061-.022*(i%2)]]);
  const leaf=vane(m,rows,base,edge,{camber:.039,vein:s.wire?0x387abb:shade(base,1.296)});
  const ridge=rows.map(([a,b],i)=>[...b,i===0||i===7?.001:s.wire?.025:.013,edge]);
  m.curve(ridge,7);
  if(m.coarse)return;
  for(let j=1;j<=6;j++){
    const f=j/7;
    m.curve([.33,.508,.815,.986].map((u,i)=>[...leaf(f,u,.004),i===2?.006:.003,i===1?edge:shade(edge,.774)]),5);
    if(p.form?.lair||s.hydra){
      const [x,y,z]=leaf(f,.97);
      vaneTip(m,[x*.79,y*.856,z],[x,y,z+.012],
        [x+d*.056,y+.063,z-.089],[.009*d,.038,0],base,edge);
    }
  }
  if(s.jade||s.krait||s.pine){
    const [x,y,z]=leaf(.476,.684,.008);
    m.group(x,y,z,.193*d,()=>{
      m.ellipsoid(0,0,0,.042,.061,.014,edge,9,6);
      m.ellipsoid(0,.003,.009,.027,.048,.012,shade(p.c,.432),9,6);
      m.ellipsoid(.004,.016,.018,.011,.021,.006,cream,6,4);
    });
  }
}
