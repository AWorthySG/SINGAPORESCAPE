import {vane,vaneTip} from '../creatures/vanes.js';
import {bead,brass,gold,gleam,red,cream,leaf,sides} from './forms.js';

const moss=0x608720,reed=0x96b72e;
function pool(m,d){
  // Broad, cupped lily pads. Open a slit over one radial vein.
  const span=d===1?.261:.212;
  for(let j=0;j<13;j++){
    const at=(i,t)=>{
      const a=i*.441+.713;
      return [d*(.259+span*t*Math.cos(a)),.103+.083*t+.062*t*Math.cos(a)+.016*t*t*Math.sin(3*a),-.176+span*t*Math.sin(a)];
    };
    const rows=[.039,.549,.79,1].map(t=>[at(j,t),at(j+1,t)]);
    vane(m,rows,j%2?0x689925:0x568223,0x2f6f22,{camber:.019,vein:reed});
    m.sweep(rows.map(([q],i)=>[...q,.012-.003*i,0xacc532]),5,true);
  }
  if(d===1){
    for(let i=0;i<3;i++)bead(m,.408,.194,-.165+.044*i,.023-i*.005,0xb1eeac);
  }
}
function outcrop(m,d){
  for(let i=0;i<4;i++){
    const x=d*(.19+i*.047),y=.039*(i%2),z=-.343+.089*i;
    const r=.112-i*.009;
    const a=i%2?0x726b61:0x8f8985;
    m.group(x,y,z,i*1.327,()=>{
      m.lathe([[-.129,0,0,a],[-.074,r,r,a],[.025,1.26*r,1.1*r,a],
        [.127,r*.78,r*.94,0xa6a197],[.182,r*.629,r*.513,0xb6ada3],[.196,0,0,0xbcb6a6]],6,false);
      leaf(m,0,.169,.031,.45*i,r*1.339,moss,.224);
    },1,-.294,-d*.36);
  }
}
function keys(m,d){
  // The drummer wears a row of hollow nipa pipes lashed across its back.
  const strap=[];
  for(let i=0;i<4;i++){
    const x=d*(.181+i*.066),z=-.267+.017*i,h=.336-.052*i;
    m.group(x,.082,z,-.113*d,()=>{
      m.lathe([[-.176,.045,.045,brass],[.079,.054,.054,0x715431],[h-.041,.054,.054,0xa66529],
        [h-.036,.059,.059,gold],[h-.019,.057,.057,gold],[h,.052,.052,cream],
        [h,.033,.033,0x683019],[h-.058,.033,.033,0x321622],[h-.063,0,0,0x321622]],8);
    },1,-.235,-d*(.143+.158*i));
    strap.push([x+.064*d,.16-.026*i,z+.034,.014,red]);
  }
  m.curve(strap,7);
}
function scrolls(m,d){
  const rows=[];
  for(let i=0;i<=14;i++){
    const t=i/14,a=-.634+8.344*t,r=.123-.094*t;
    rows.push([d*(.317+r*Math.cos(a)),.004+r*Math.sin(a),-.108,.056-.043*t,i<8?0x1d9973:0x88de92]);
  }
  m.curve(rows,9);
  m.curve(rows.map(([x,y,z,r])=>[x,y,z+r,.006,gleam]),5);
  for(let i=0;i<3;i++)vaneTip(m,[d*.277,.03,-.112],[d*.398,.086-i*.064,-.172],
    [d*.497,.127-i*.048,-.332],[d*.022,.058,0],0x48b07b,0x136748);
}
export function carriages(m,p,s){
  for(const d of sides){
    if(s.pond)pool(m,d);
    else if(s.stone)outcrop(m,d);
    else if(s.drum)keys(m,d);
    else if(s.jade)scrolls(m,d);
  }
}
