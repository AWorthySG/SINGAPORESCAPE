import {vaneTip} from '../creatures/vanes.js';
import {streamer} from '../creatures/vapours.js';
import {sides,bead,badge,gem,loop,brass,gold,red,cream,ice,gleam,teal,leaf,blossom} from './forms.js';
import {sculpture} from './finish.js';

function fabric(m,d,t){
  const x=.217*d;
  const h=.126+.037*Math.sin(t*4+d);
  m.curve([[.131*d,.105,.026,.021,gold],[x,.029,-.092,.034,0xcd3434],
    [x+.055*d,-.026,-.204,.042,red],[x+.111*d,h-.21,-.509,.022,0xde1b26],
    [x+.146*d,h-.122,-.581,.003,gold]],7);
  for(let j=0;j<3;j++)vaneTip(m,[x,.043,-.04-.073*j],[x+.083*d,-.107,-.07-.096*j],
    [x+.061*d,-.19+.02*j,-.106-.111*j],[.029,.012,.051],j%2?red:0xd12435,brass);
}
function gear(m){
  m.frustum(0,0,0,.113,.116,.036,brass,12);
  m.frustum(0,.022,0,.09,.057,.03,teal,12);
  bead(m,0,.043,0,.046,red);
  for(let i=0;i<8;i++)m.group(0,0,0,i*.7854,()=>{
    m.block(0,0,.117,.044,.038,.047,gold,.008);
  });
}
function vanes(m,s,d){
  if(s.moon){
    // Offset the moon side with a longer sweep and a silver edge.
    for(let j=-2;j<=2;j++){
      const x=d*(.299-.017*j*j);
      m.curve([[x*.56,.043*j,-.051,.036,d>0?0x372479:brass],
        [x,.083*j,-.107,.058,d>0?0x6241a7:0xffb240],
        [x*1.265,.091*j+.071,-.184,.046,d>0?0x836be2:gold],
        [x*1.419,.077*j+.121,d>0?-.327:-.257,.024,d>0?0xa295ff:0xffb637],
        [x*1.444,.079*j+.117,d>0?-.439:-.311,.002,cream]],7);
    }
  }else if(s.nian){
    m.curve([[.103*d,.136,-.049,.062,brass],[.192*d,.278,-.062,.069,gold],
      [.306*d,.319,-.132,.042,cream],[.372*d,.478,-.063,.003,cream]],9);
  }else if(s.jasper){
    for(let j=0;j<3;j++)m.curve([[d*.162,.007+j*.06,-.116,.042,red],
      [d*.287,.059+j*.079,-.173,.059,0xf26318],[d*.369,.117+j*.086,-.206,.041,gold],
      [d*.336,.162+j*.094,-.138,.022,0xff951e],[d*.274,.176+j*.086,-.153,.003,cream]],7);
  }else if(s.matron){
    for(let j=0;j<3;j++){
      const x=(.159+.047*j)*d;
      m.curve([[.062*d,-.093,.115,.027,brass],[x,-.143,.107,.023,gold],
        [x+.042*d,-.139,.012,.021,0xb76428],[x+.077*d,-.059,-.136,.009,brass],
        [x+.031*d,-.034,-.229,.001,gold]],7);
    }
    if(d>0)for(let j=0;j<3;j++)blossom(m,.209+.042*j,.157-.058*j,.112-.041*j,.056,ice);
  }else if(s.jackal){
    m.group(.187*d,.067,-.068,.273*d,()=>{
      const base=[0,-.112,-.041];
      for(let j=0;j<3;j++)vaneTip(m,base,[.064*d,.077+.026*j,-.032*j],
        [.111*d,.304-.057*j,-.101*j],[.047,.022,.036],j===0?brass:0x44547a,0xffdaa6);
    });
  }else if(s.sultan){
    for(let i=-1;i<=1;i++){
      leaf(m,.173*d,.152,-.02*i,d*(.829+.387*i),.216,i?0x447b2c:0x81b02e,.294);
    }
    blossom(m,.175*d,.171,.091,.067,0xfed258,0x7f5117);
  }
}
export function newMane(m,p,s){
  if(p.form?.lair||p.arm)return;
  if(s.sultan&&p.spent)return;
  if(s.ash){
    // Wisps of ash frame the shoulders and taper away behind the
    // rounded ears. Short cheek tufts move with the skull.
    sculpture(m,'ash/ruff',q=>{
      for(const d of sides)for(let j=0;j<9;j++){
        const a=.12+.371*j,z=-.131-.022*Math.sin(2*a);
        const x=d*Math.sin(a),h=Math.cos(a);
        const r=.398+.039*(j%2)+.034*Math.sin(2.32*a);
        vaneTip(q,[x*.129,h*.117,-.019],[x*.282,h*.289,z+.082],
          [r*x+d*.022,r*h+.053,z-.152],[.119*h,-.127*x,.059],j%2?0xb977db:0x9454ab,0x582266);
        vaneTip(q,[x*.147,h*.116,.052],[x*.261,h*.233,.076],
          [x*.349,h*.361+.038,z],[.082*h,-.083*x,.012],j%2?0xe7bbf4:0x9954be,0x713884);
      }
    });
  }
  if(s.royal&&!s.clock||s.matron||s.jackal||s.sultan)sculpture(m,'tresses/'+p.key,q=>{
    for(const d of sides)vanes(q,s,d);
  });
}
export function runner(m,p,s){
  if(p.form?.lair||p.arm)return;
  for(const d of sides){
    if(s.harimau)fabric(m,d,p.t);
    if(s.clock){
      m.group(d*.252,.09,-.109,0,()=>sculpture(m,'clock/gear',gear),1,2*p.t+1.9*p.drive,-d*1.374);
    }
    if(s.storm||s.ash||s.cloud||s.shadow){
      const smoke=s.cloud?cream:s.ash?0xd592ee:s.storm?0x649aea:0xa369eb;
      const under=s.cloud?0x9cb1d0:s.ash?0x5b2a84:s.storm?0x253755:0x391d54;
      const h=s.cloud?-.121:s.ash?.192:s.shadow?.086:.163;
      for(let j=0;j<(s.cloud?2:3);j++){
        const x=d*(.171+.02*j),z=.159-.154*j,y=h-j*.042;
        const raise=s.shadow?.23:s.ash?.14:s.storm?.106:.048;
        streamer(m,p,[[x,y,z,.028],[x+.081*d,y+.074,z-.072,.044],
          [x+.123*d,y+.016,z-.186,.05],[x+.113*d,y+.039,z-.318,.026],
          [x+.153*d,y+raise,z-.351,.021],[x+.196*d,y+raise+.013,z-.479,.001]],under,smoke,j*1.53+d);
      }
    }
  }
}
export function sunLocks(m,p,sun,star){
  if(p.arm||p.form?.lair)return;
  if(star){
    for(const d of sides)for(let i=0;i<4;i++){
      const x=d*(.206+.035*i),y=-.128+i*.089;
      const f=.019*Math.cos(p.t*4+i);
      vaneTip(m,[.122*d,y,-.077],[x+.128*d,y+.052,-.242],
        [x+.209*d,y+.224+f,-.522-.042*i],[.029,.079,.031],i%2?0x4464d7:0x1448a3,i%2?gold:ice);
      if(i===1)badge(m,x+.086*d,y+.061,-.144,.045,cream,4);
    }
  }else if(sun){
    for(let i=-5;i<=5;i++){
      const a=.413*i;
      m.group(0,0,-.063,0,()=>{
        m.sweep([[0,.185,0,.033,brass],[0,.346,0,.051,gold],[0,i%2?.411:.489,-.079,.001,gleam]],7);
      },1,0,a);
    }
  }else for(const d of sides){
    m.curve([[.144*d,-.152,.128,.041,red],[.276*d,-.129,.104,.048,0xb62734],
      [.339*d,-.072,.029,.028,gold],[.371*d,.047,-.039,.004,cream]],8);
    loop(m,.282*d,-.193,.123,.046,.056,.009,gold,11);
    gem(m,.282*d,-.247,.128,.042,ice);
  }
}
