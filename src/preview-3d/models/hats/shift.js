import {finish,surface} from '../../surfaces.js';
import {sheet,piping,tint} from '../../modelling.js';
import {bead,gold,ink,pearl,silver,steel,sides} from '../figure.js';

function earset(m,sign,c,staff,defender=false){
  const trim=staff?0xffcc4f:silver;
  m.group(sign*.375,1.119,-.042,sign*1.57,()=>{
    surface(m,finish.leather,()=>{
      m.ellipsoid(0,0,.019,.101,.13,.046,ink,12,6);
      m.ellipsoid(0,0,.037,.094,.121,.051,0x373749,13,6);
    });
    surface(m,finish.metal,()=>{
      m.sweep([[-.048,.032,.093,.012,steel],[-.056,.149,.067,.016,ink],
        [-.014,.203,.027,.022,ink],[.046,.16,.043,.019,steel],[.054,.033,.091,.014,steel]],6);
      m.ellipsoid(0,.003,.073,.087,.109,.041,c,11,6);
      m.ellipsoid(0,.005,.099,.066,.083,.021,trim,10,5);
      m.ellipsoid(0,.005,.107,.059,.076,.021,c,10,5);
      if(!m.coarse)for(let j=-1;j<=1;j++){
        m.rod(-.034,.005+.024*j,.126,.027,.005+.024*j,.126,.007,ink,4);
      }
    });
  },defender?1.179:1);
  if(!staff||defender)return;
  const tip=[sign*.267,.848,.306];
  m.curve([[sign*.457,1.079,.003,.019,ink],[sign*.411,.96,.153,.015],
    [sign*.322,.883,.259,.014],[...tip,.015]],6);
  m.ellipsoid(...tip,.048,.034,.037,ink,10,6);
}

function capBand(m,id,colour,trim) {
  const at=(u,v,r=0)=>{
    const a=(u-.5)*3.41+.018*Math.sin(5*u);
    return [(.389+r)*Math.sin(a),1.276+.077*v+.012*Math.cos(2*a),-(.358+r)*Math.cos(a)];
  };
  surface(m,finish.leather,()=>{
    sheet(m,at,19,3,(u,v)=>tint(colour,.742+.241*v),true);
    for(const v of [0,.87])piping(m,t=>at(t,v,.003),16,.007,v===0?ink:trim,4);
    if(!m.coarse)for(let j=-2;j<=2;j++)bead(m,...at(.608+.041*j,.434,.008),.009,ink);
  });
  m.group(...at(.419,.467,.01),Math.PI+.273,()=>{
    m.block(0,0,0,.111,.087,.022,trim,.011);
    m.block(0,0,.016,.089,.058,.021,colour,.006);
    m.box(-.011,0,.032,.015,.057,.017,trim);
  });
  if(id==='policeman'||id==='mrt_controller')earset(m,1,colour,id==='mrt_controller');
  if(id==='policeman'){
    const path=t=>{
      const a=.194+t*1.139;
      return [.401*Math.cos(a)+.01*Math.sin(46*t),1.077-.305*t-.044*Math.sin(t*3.14),
        -.39*Math.sin(a)+.012*Math.cos(t*46)];
    };
    piping(m,path,m.coarse?9:28,.012,ink,5);
  }
}

function lamp(m){
  // Lamp clamp on an outward-facing rail, above the cloth shroud.
  m.group(-.427,1.396,-.011,-1.561,()=>{
    surface(m,finish.metal,()=>{
      m.block(0,0,0,.169,.126,.067,ink,.014);
      m.rod(-.129,.033,.049,.134,.033,.049,.047,steel,9);
      m.rod(.097,.033,.049,.143,.033,.049,.059,ink,9);
      m.rod(-.106,.033,.049,-.15,.033,.049,.063,ink,9);
      m.rod(-.152,.033,.049,-.164,.033,.049,.049,silver,10);
      m.rod(-.165,.033,.049,-.178,.033,.049,.039,pearl,10);
    });
  });
}

// The cap and hearing protection are a single rigid part. They stay out
// of the path of the arms and follow look direction, even while driving.
export function shiftGear(m,id,[dark,,edge,hat]) {
  if(hat==='officer'||hat==='bus')capBand(m,id,dark,id==='policeman'?silver:edge);
  if(id==='estate_technician')for(const d of sides)earset(m,d,0xf28823,false,true);
  if(id==='firefighter')lamp(m);
  if(id==='grab_driver')earset(m,-1,dark,true);
  if(id==='ns_regular'){
    earset(m,-1,0x4c5227,true);
    for(const d of sides)m.rod(d*.034,1.203,-.375,d*.038,1.15,-.393,.011,gold,6);
  }
}
