import { badge, brass, gleam, gold, pearl, sides, tau } from '../figure.js';
import { sheet, piping, tint } from '../../modelling.js';
import { finish, surface } from '../../surfaces.js';
import { blossom } from '../garland.js';
import { jewel, knot, leaf, mount, panel } from './trim.js';

function crescent(m,x,y,z,size,c) {
  const at=(t,v)=>{
    const a=t*4.51+.887,b=a-.203*Math.sin(Math.PI*t);
    const h=Math.sin(t*Math.PI)*Math.sin(v*Math.PI);
    return [x+size*(Math.cos(a)*(1-v)+(.727*Math.cos(b)+.342)*v),
      y+size*(Math.sin(a)*(1-v)+.84*Math.sin(b)*v),z+size*(.082+.236*h)];
  };
  sheet(m,at,18,4,(t,v)=>v===.5?gleam:tint(c,.84+.21*v+.091*Math.sin(t*7)));
  for(const v of [0,1])piping(m,t=>at(t,v),18,.006,brass,4);
}
function flame(m,x,y,z,size) {
  m.group(x,y,z,0,()=>{
    for(const d of sides){
      leaf(m,[0,0,0],[d*.399,.987,.011],.238,0xf08a20,{lift:.101,bend:-d*.231});
    }
    leaf(m,[0,-.09,.053],[.09,1.362,0],.359,0xffc235,{lift:.126,bend:.109});
    leaf(m,[.013,.033,.123],[-.014,.795,.224],.231,0xffeda2,{lift:.098});
  },size);
}

function astrology(m,witch,c,edge){
  const d=witch?-1:1;
  const band=(u,v)=>{
    const a=tau*u,r=.377-.037*v+.006*Math.sin(3*a);
    return [r*Math.sin(a),.058+.083*v-.013*Math.sin(a*2+.673)+.018*Math.sin(a),.926*r*Math.cos(a)];
  };
  sheet(m,band,28,4,(u,v)=>tint(witch?0xe764ac:0xf1b742,.747+.347*Math.sin(Math.PI*v)+.101*v));
  for(const v of [0,1])piping(m,t=>band(t,v),26,.008,witch?0xffb4cf:gleam,5);
  if(witch){
    m.group(.292,.11,.198,.972,()=>{
      knot(m,0,0,.025,.152,0xf28aac,0x832854);
      jewel(m,0,0,.069,.052,0xb478ea,gold);
    });
    for(const s of sides){
      const tail=(t,v)=>{
        const k=v-.5;
        return [.298+.165*t+.086*s*t+.197*Math.sin(t*3.486)+k*.114,
          .109-.096*t-.473*t**3+.087*Math.sin(4*t)+.068*s*t+k*.047,
          .191-.759*t-.097*k+.053*Math.sin(7*t+v)];
      };
      sheet(m,tail,13,4,(u,v)=>tint(c,.832+.293*v+.092*Math.sin(u*14)));
      piping(m,t=>tail(t,.923),13,.007,edge,5);
    }
    badge(m,-.147,.272,.239,.085,gold,5);
  }else{
    // Thin, irregular constellations on the bent sapphire crown.
    for(const s of sides){
      const star=t=>[s*(.239-.186*t)+.083*t,.142+.22*t,.243-.107*t+.015*Math.sin(8*t)];
      piping(m,star,9,.005,0x89dcff,4);
      for(const t of [.016,.494,.911])m.group(...star(t),.391*s,()=>{
        badge(m,0,0,.007,t>.7?.044:.027,gleam,4);
      });
    }
    m.group(.034,.095,.361,.058,()=>{
      badge(m,0,0,.009,.112,brass,6);
      badge(m,0,0,.021,.091,gold,6);
      jewel(m,0,0,.033,.042,0x52cafa,gleam);
    });
  }
  if(!m.coarse)for(const s of sides){
    const path=t=>[.13*d*t+s*.271*(1-.432*t),.123+.208*t,-.217+.121*t];
    for(let j=0;j<3;j++)m.group(...path(j*.41),Math.PI-.519*s,()=>{
      badge(m,0,0,.012,.027,j===1?edge:gold,4);
    });
  }
}

export function ceremony(m,id,[dark,c,edge]){
  switch(id){
    case 'wizard':
    case 'sorcerer':{
      const witch=id==='sorcerer';
      m.group(0,1.366,0,0,()=>astrology(m,witch,witch?0xc44283:c,edge),1,0,witch?.108:-.108);
      return;
    }
    case 'priest':
      for(const d of sides){
        // Gold split leaves on both sides of the white mitre.
        m.group(0,1.403,.307*d,d<0?Math.PI:0,()=>{
          for(const s of sides)for(let j=0;j<3;j++){
            leaf(m,[.052*s,.021+j*.035,.015-j*.01],
              [(.143+.028*j)*s,.104+.041*j,-.038-.023*j],.026,
              j===0?brass:gold,{bend:-s*.018,lift:.016});
          }
        });
        if(!m.coarse)m.group(.34*d,1.407,0,d*1.57,()=>jewel(m,0,0,0,.055,0xe99c26,gold));
      }
      jewel(m,0,1.603,.339,.042,0xffb226,gleam);
      return;
    case 'zealot':
      m.group(-.336,1.385,.281,-.685,()=>{
        m.rod(0,.004,-.056,0,.004,.021,.061,brass,8);
        for(const d of sides)leaf(m,[0,0,.019],[d*.148,.136,.04],.034,0xcc6423,
          {bend:-.026*d,shaft:gleam});
        flame(m,0,-.034,.042,.171);
      });
      return;
    case 'dancer':
      for(const d of sides){
        m.group(d*.279,1.399,.207,.824*d,()=>{
          if(!m.coarse)for(const u of sides)
            leaf(m,[0,0,0],[.129*u,.174,.026],.042,0x478769,{shaft:0xbaca6f});
          m.group(0,.043,.077,0,()=>blossom(m,d<0?0xff8296:0xffdad7),.112,-.293,.475*d);
          for(let j=0;j<3;j++){
            m.ellipsoid(d*.037,.011-j*.033,.091,.013,.019,.014,j===2?pearl:gold,6,4);
          }
        });
      }
      if(!m.coarse)m.group(0,1.458,.291,0,()=>blossom(m,pearl,0xffb727),.079,-.52);
  }
}

export function vesture(m,id,[dark,c,edge]){
  const book=id==='sorcerer',star=id==='wizard',fire=id==='zealot';
  if(book||star||fire){
    for(const d of sides){
      const q=panel(m,t=>d*(.622+.15*t),t=>.535-.393*t,
        x=>.207+.081*x*x-.022*Math.sin(6*x),.623,d<0?c:tint(c,.914),
        {rise:t=>.142-.052*t,folds:3,puff:.021,edge:gold,steps:14,rows:7});
      if(!m.coarse)piping(m,t=>q(t,.126,.004),13,.005,book?0xff9bc4:star?0x77d8ff:gleam,4);
      if(fire)mount(m,.598*d,.315,.174,()=>flame(m,0,0,0,.102));
      else if(!m.coarse)for(let j=0;j<3;j++)
        m.group(...q(.235+j*.19,.265+.068*(j%2),.008),.751*d,()=>{
          badge(m,0,0,.003,.018+.014*(j%2),j%2?gleam:edge,4);
        });
    }
    surface(m,finish.metal,()=>{
      if(book)crescent(m,0,.604,.527,.112,0xfce196);
      else if(star){
        badge(m,0,.612,.533,.111,gold,5);
        jewel(m,0,.612,.554,.043,0x76d7ea,gleam);
      }else jewel(m,0,.623,.538,.051,0xeb4631,gold);
    });
  }else if(id==='priest'){
    const cloth=panel(m,0,t=>.306-.104*t,u=>.18+.041*u*u,.625,pearl,
      {rise:t=>.177-.069*t,puff:.016,edge:0xffc844,folds:2});
    if(!m.coarse)for(const v of [.12,.162])piping(m,t=>cloth(t,v,.004),10,.005,0xd98423,4);
    surface(m,finish.metal,()=>{
      jewel(m,0,.591,.526,.052,0xe8891b,gold,7);
      for(const d of sides){
        m.group(.204*d,.334,.399,.512*d,()=>{
          m.block(0,0,0,.023,.104,.016,gold,.005);
          m.block(0,.017,.003,.078,.023,.016,gold,.005);
        });
      }
    });
  }else if(id==='dancer'){
    // A continuous underskirt closes the channels between petals.
    m.lathe([[.154,.35,.345,dark],[.191,.38,.361,0xcb5677],[.303,.408,.38,0xe1738b],
      [.449,.443,.394,0xfd9f9b]],22,true,true);
    for(let j=-3;j<=3;j++){
      panel(m,j*.39,t=>.229-.021*t,u=>.151+.054*u*u+.013*Math.abs(j),
        .447,j%2?0x72c7b0:0xf88ca4,{rise:t=>.202-.132*t,edge:0xffe6a8,puff:.012,steps:6,rows:4});
    }
    mount(m,.272,.496,.153,()=>{
      for(const d of sides)leaf(m,[0,0,0],[d*.127,-.067,.012],.029,edge,{bend:-d*.037});
      m.group(0,0,.016,0,()=>blossom(m,0xffaea7,0xfacc50),.103);
      jewel(m,0,0,.049,.036,gold,gleam);
    });
  }
}
