import {vaneTip} from '../creatures/vanes.js';
import {sides,bead,brass,gold,gleam,cream,ice,shade} from './forms.js';

// Displace the neck itself. Its end carries the skull, lower jaw and
// targeting anchors in exactly the same frame, even at full extension.
export function poise(s,p,bite){
  if(p.form?.lair)return;
  const f=1-bite*.72;
  if(s.jade)return [-.208*f,-.081*f,.103*f,.232*f,-.174,.148*f];
  if(s.chilli)return [.171*f,-.154*f,.049*f,-.253*f,.222,.127*f];
  if(s.pine)return [-.124*f,.069*f,-.007,.138*f,-.204,-.112*f];
  if(s.krait)return [.108*f,.133*f,-.043*f,-.116*f,.204,-.053*f];
  if(s.wire)return [-.076*f,-.024*f,.092*f,.078*f,.225,.071*f];
}

// A narrow head with lacquer-like gilded scales around the eyes of the
// jetty serpent leaves the ascending spiral of its tail in full view.
export function gills(m,s,p,d){
  if(s.jade){
    for(let i=0;i<3;i++){
      const y=.033-.052*i;
      vaneTip(m,[d*.082,y,-.018],[d*.157,y+.031,-.077],
        [d*(.214-.021*i),y+.129-.04*i,-.242],[d*.015,.039,.009],0x0c5637,i===0?gold:0x91bf30);
    }
    return true;
  }
  if(s.pine){
    // Needle tufts, the exposed ribs are purple like the markings
    // on the crest. Stagger the tips to avoid a circular cobra hood.
    for(let i=0;i<8;i++){
      const x=.228+Math.sin(.38*i)*.094,y=.131-.052*i;
      vaneTip(m,[d*.074,y*.45,-.081],[d*.196,y*.931,-.105],
        [d*x,y*1.36,-.167],[.008*d,.055,.018],i%2?0x312952:0x6a3a9f,p.c);
      if(!m.coarse)m.curve([[d*.133,y*.65,-.077,.008,0x382347],[d*.194,y*.93,-.089,.009,0xa473c2],
        [d*x,y*1.36,-.167,.001,0xefd1fa]],5);
    }
    return true;
  }
  if(s.wire) {
    for(let i=0;i<3;i++){
      const x=.381-.033*i,y=.088-i*.088;
      const tube=[[d*.113,y*.47,-.054,.022,brass],[d*.263,y,-.109,.029,p.c],
        [d*x,y+.017,-.081,.027,0x163456],[d*(x+.039),y+.057,-.069,.023,gold],
        [d*(x+.057),y+.089,-.112,.013,ice]];
      m.curve(tube,7);
      bead(m,...tube[4].slice(0,3),.018,ice);
    }
  }
  if(s.krait){
    for(let i=0;i<3;i++){
      vaneTip(m,[d*(.059+i*.039),.066,-.097],[d*(.143+i*.04),.151,-.123],
        [d*(.084+i*.082),.278-i*.047,-.163],[d*.053,.005,.002],i%2?brass:shade(p.c,1.12),gleam,[0,0,1]);
    }
  }
  if(s.chilli){
    // Replace the round cobra hood by a broad swept viper cheek.
    for(let i=0;i<3;i++){
      const y=.051-i*.063;
      vaneTip(m,[d*.066,y,.011],[d*.179,y+.035,-.049],
        [d*(.296-.023*i),y+.042-.06*i,-.24],[d*.04,.068,.018],0x852a26,i===2?gold:0xe94d1a);
    }
    m.curve([[d*.077,.063,.024,.033,0xab3423],[d*.158,.124,-.008,.032,p.k],
      [d*.209,.194,-.083,.014,0xfb9929],[d*.196,.232,-.106,.001,cream]],7);
    return true;
  }
  return false;
}

export function pineTail(m,p){
  const wave=.064*Math.sin(p.t*4);
  const x=.538+wave,y=.474+.073*p.beat;
  const base=0x6a348d;
  m.curve([[.287,.118,-.087,.096,p.c],[.393,.165,-.236,.099,p.c],[.529,.23,-.259,.074,p.c],
    [x,y-.102,-.21,.056,base],[x,y,-.155,.043,0x423469]],9);
  for(let i=-2;i<=2;i++){
    vaneTip(m,[x,y-.081,-.191],[x+.047*i,y+.061,-.135],[x+.068*i+.12,y+.211-.024*Math.abs(i),-.097],
      [.068,-.013,.007],i%2?0xa44ece:base,gleam);
  }
}
