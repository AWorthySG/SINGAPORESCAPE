import {vane,vaneTip} from './vanes.js';
import {web} from './hide.js';
import {gold,pearl,shade,sides} from './shapes.js';
import {crag} from './masonry.js';
import {plate,marking} from './contour.js';

// The wrists lead the downbeat. Each finger has a distinct span and the
// trailing edge curls back during recovery, keeping light under the folds.
export function drakeFlight(m,p,c,k){
  const {key,t,hit}=p;
  const {fan=1,reach=1,rays=3}=p.form||{};
  const beat=Math.sin(t*6.2),sweep=Math.sin(t*6.2-.81);
  const storm=key==='storm_drake',squall=key==='squall_drake',frost=key==='moonwake_drake';
  const comet=key==='comet_mane_drake',rift=key==='rift_wyvern',kiln=key==='kiln_dragonet';
  const r=(comet?.73:kiln?.372:storm?.913:rift?.59:squall?.829:.624)*(.64+.36*fan);
  const light=storm?0xa9faff:squall?0xffdf7f:rift?0xffaadf:frost?0x85faff:pearl;
  const sail=storm?0x2045b8:squall?0x4597bb:rift?0xbd61cc:kiln?0xffa238:frost?0x63ab97:shade(c,1.169);
  const bone=shade(c,.632);
  for(const d of sides)m.group(d*.113,.441,.049,d*(.096+.212*hit),()=>{
    const wrist=[r*.491*d,r*(comet?.219:.413),-.048];
    const tip=[r*1.123*d,r*((rift?.287:storm?.372:.499)+.107*sweep),-.118-.149*hit];
    if(comet){
      for(let layer=0;layer<3;layer++){
        const n=(layer===0?7:layer===1?5:4)+(rays>4?2:0);
        for(let j=0;j<n;j++){
          const u=j/(n-1);
          const x=r*(.29+.523*u)*d,y=r*(.112+.226*u),z=.031*layer;
          const l=(.294-layer*.073)*(.87+.216*u)*reach;
          const base=[x*.472,y*.434,z-.03];
          const bend=[x,y-.039,z-.121];
          const end=[x+l*(.23+.804*u)*d,y+l*(-.694+1.646*u)+.058*sweep,z-l];
          const color=layer===2?0xce355e:layer===1?0xff9f69:0xffdbb2;
          vaneTip(m,base,bend,end,[.053*d,-.086,.016],color,
            layer?0x9b2340:j%2?0xfd876e:0xffb777,[d*.291,.632,.717]);
        }
      }
      m.curve([[0,0,0,.069,c],[...wrist,.056,c],[r*.72*d,r*.336,.02,.053,0xda355e],
        [r*.96*d,r*.312+.053*sweep,.003,.004,k]],8);
      return;
    }
    const count=rift?5:kiln?3:4;
    const root=[-.016*d,-.067,-.297];
    const ribs=[root];
    for(let j=1;j<count;j++){
      const u=j/count,angle=u*1.504;
      const span=Math.sin(angle);
      const y=-.181+.415*u*u+.071*sweep;
      const z=-.179-.321*Math.cos(angle);
      ribs.push([d*r*(.062+.961*span),r*(y+(storm&&j%2?.133:0)),z-(squall?.087:.02)]);
    }
    ribs.push(tip);
    for(let j=0;j<count;j++){
      const a=ribs[j],b=ribs[j+1];
      if(!m.coarse)web(m,d,wrist,a,b,sail,bone,sweep);
      else{
        const edge=a.map((x,i)=>(x+b[i])*.5+(i===1?.043:i===2?.049:0));
        m.tri(wrist,a,edge,sail);m.tri(wrist,edge,b,shade(sail,.818));
        m.rod(...wrist,...a,.012,bone,5);
      }
      if(j&&(storm||squall||rift||frost)){
        const at=(u,v,y)=>a.map((x,i)=>wrist[i]+((x-wrist[i])*(1-u)+(b[i]-wrist[i])*u)*v+(i===1?y:i===2?.023:0));
        if(storm){
          const bends=[[.071,.609],[.221,.502],[.297,.637],[.453,.473],[.65,.598],[.811,.449],[.927,.522]];
          m.sweep(bends.map(([u,v])=>[...at(u,v,.026),.009,light]),5);
        }else if(squall||frost){
          const line=Array.from({length:9},(_,i)=>[...at(.166+i*.083,.659-.235*Math.sin(i*Math.PI/8),.023),
            .002+.014*Math.sin(i*Math.PI/8),light]);
          m.sweep(line,6);
        }else{
          const q=at(.57,.68,.021);
          m.sweep([[...wrist,.015,k],[...q,.009,light],[q[0]+.053*d,q[1]-.036,q[2]-.13,.001,bone]],6);
        }
      }
    }
    m.tri([0,0,0],wrist,root,shade(sail,.718));
    const edge=[r*.793*d,r*.463,.001];
    vane(m,[[wrist,wrist],[wrist.map((x,i)=>(x+tip[i])*.5),edge],[tip,tip]],
      shade(sail,.821),bone,{axis:[0,1,0],camber:.004});
    m.curve([[0,0,0,.042,bone],[r*.221*d,r*.138,.019,.027,c],
      [...wrist,.038,bone],[...edge,.021,c],[...tip,.001,k]],7);
    m.curve([[...wrist,.019,bone],[wrist[0]+.033*d,wrist[1]+.065,wrist[2]+.016,.016,k],
      [wrist[0]-.042*d,wrist[1]+.089,wrist[2]+.057,.001,pearl]],6);
  },1,.127*beat,d*(.317+(kiln?.293:.568)*beat+.331*hit));
}

export function mantleScales(m,p,skin,c,k){
  const {key}=p;
  const {rays=3,mane=1}=p.form||{};
  const ash=key==='chimney_wyrm',forge=key==='kiln_dragonet',stone=key==='timah_drake';
  const storm=key==='storm_drake',rift=key==='rift_wyvern'||key==='rift_tyrant';
  const leaf=key==='forest_drake'||key==='jade_dragon',moon=key==='moonwake_drake';
  const mer=key==='merlion_whelp',flames=key==='dragon_kiln_wyrm';
  const strip=storm?0xb5f5ff:rift?0x75f0ff:leaf?0xb6e869:moon?0xf9d696:0xffd886;
  const n=(ash||forge||stone?4:3)+Math.min(3,Math.max(0,rays-3));
  for(const d of sides)for(let j=0;j<n;j++){
    const z=-.331+j*.482/(n-1),a=(.815+.117*Math.cos(j*4))*d;
    const [x,y]=skin(z,a,.017);
    if(ash||forge||stone){
      const color=ash?j%2?0xb1572e:0x853427:stone?j%2?0x927941:0xc79752:0x653137;
      crag(m,x,y,z,.081,.066,.113,color,d*.29+j*.131);
      if(!m.coarse)for(let v=0;v<2;v++)m.curve([[x+d*.053,y+.022,z-.041,.002,strip],
        [x+d*.079,y-.01,z,.008,forge?0xff9633:k],[x+d*.048,y-.036,z+.062,.003,gold]],4);
    }else if(leaf||mer||flames){
      for(let i=0;i<2;i++){
        const h=a+.44*i*d;
        plate(m,skin,z+.036*i,h,.104,.312,i?shade(c,.746):k,.035);
      }
      if(!mer)vaneTip(m,[x*.61,y*.61,z+.022],[x+.052*d,y+.063,z-.043],
        [x+.114*d,y+.087*mane,z-.16],[d*.044,-.036,0],j%2?c:k,flames?gold:strip,[d*.73,.641,.09]);
    }else{
      marking(m,skin,[[z-.069,.43*d,.003],[z+.029,a,.039],[z-.023,d*1.226,.029],
        [z+.063,d*1.574,.003]],strip);
      if(rift||moon) {
        plate(m,skin,z,a,.064,.267,shade(k,.623),.031);
        plate(m,skin,z,a,.046,.182,strip,.043);
      }
    }
  }
}
