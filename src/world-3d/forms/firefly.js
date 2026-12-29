import {sides,shade,pearl,gold} from '../creatures/shapes.js';
import {vane,vaneTip} from '../creatures/vanes.js';
import {expression} from './tideSpirits.js';
import {bead,loop} from '../../preview-3d/models/figure.js';
import {surface,illuminated,finish} from '../../preview-3d/surfaces.js';
import {phase} from './smallFolk.js';
import {undyed} from '../paint/palette.js';
import {vapour} from './wraiths.js';

const silk=0xffeca2,green=0x509622,lime=0xc9e739,fern=0x355224;

function petals(m,p,i,d){
  const span=[.34,.436,.481,.383,.297,.523][i];
  const n=[3,4,4,2,5,4][i];
  const turn=d*.557*Math.cos(p.t*15.4);
  for(let j=0;j<n;j++){
    const f=j/(n-1);
    const r=span*(1-.31*f);
    const h=.109-.066*f;
    m.group(d*.193,.081-f*.173,-.054,d*.236,()=>{
      const wing=vane(m,[[[0,-.026,0],[0,.013,0]],[[d*r*.233,-h*.63,-.033],[d*r*.241,h*.772,-.036]],
        [[d*r*.512,-h*.918,-.077],[d*r*.5,h*.997,-.082]],
        [[d*r*.703,-h,-.117],[d*r*.693,h+.003,-.115]],
        [[d*r*.864,-h*.901,-.137],[d*r*.84,h*.88,-.139]],
        [[d*r*.968,-h*.561,-.171],[d*r*.953,h*.583,-.172]],
        [[d*r,-.004,-.186],[d*r,.008,-.186]]],j%2?silk:0xfada5d,
        fern,{axis:[0,0,1],camber:.036,band:.102,vein:pearl});
      if(!m.coarse)m.curve([0,.316,.611,.882].map(s=>[...wing(s,.481,.009),.008-s*.008,gold]),5);
    },1,-.203+turn*d,d*(.762-f*1.536)+turn*.313);
  }
}

export function firefly(m,p){
  const {t,hit}=p,i=phase(p);
  const y=.566+.049*Math.cos(t*5)-.121*hit;
  m.group(0,y,.261*hit,0,()=>{
    m.lathe([[-.216,0,0,green],[-.197,.147,.129,green],[-.123,.212,.199,lime],
      [.018,.257,.251,lime],[.118,.24,.207,0xaccf20],[.212,.173,.128,green],
      [.239,.073,.067,lime],[.248,0,0,green]],18,true,true);
    m.group(0,.019,.004,0,()=>expression(m,green,false,true));
    for(const d of sides){
      petals(m,p,i,d);
      for(let j=0;j<2;j++){
        m.curve([[d*.061,-.139,-.03*j,.038,green],[d*.1,-.197,.081-.158*j,.031,fern],
          [d*.127,-.24,.061-.152*j,.029,lime],[d*.147,-.232,.106-.158*j,.026,green]],7);
      }
    }
    // Light organ behind the wing roots. The antenna has its own
    // smaller lamp and wobbles on the forward beat.
    m.group(0,-.076,-.151,0,()=>{
      surface(m,illuminated.lamp,()=>m.ellipsoid(0,0,-.127,.169,.144,.176,lime,14,8));
      m.rod(0,0,-.079,0,0,-.135,.17,green,13);
      m.rod(0,0,-.218,0,0,-.24,.144,green,12);
    },1,-.291);
    const double=i===2||i===3||i===5;
    for(const d of double?sides:[i===1?-1:1]){
      const h=[.443,.528,.501,.391,.527,.438][i];
      const x=d*(.214+.037*Math.sin(t*5.3));
      m.curve([[.024*d,.167,0,.021,fern],[d*.037,h-.101,-.041,.021,fern],
        [x*.61,h,-.04,.018,green],[x,h-.021,0,.017,fern],[x*1.147,h-.122,.063,.014,fern]],8);
      const u=x*1.147,v=h-.136;
      m.frustum(u,v+.027,.064,.054,.046,.04,green,9);
      undyed(m,()=>surface(m,illuminated.lamp,()=>bead(m,u,v-.021,.064,i===0?.076:.062,gold)));
      bead(m,u-.019,v-.013,.118,.013,pearl);
    }
  },1,.141*hit,.157*p.step);
}

const bronze=0xc57626,brown=0x8b421a,brass=0xea9a26;

function keris(m,p,i){
  const turns=[3,5,7,4,3,6][i],len=[.488,.538,.651,.615,.586,.69][i];
  const n=turns*(m.coarse?3:6);
  const rows=[];
  for(let j=0;j<=n;j++){
    const u=j/n,width=(.063+.044*Math.exp(-22*u))*Math.sqrt(1-u);
    const x=.034*Math.sin(2*Math.PI*turns*u)*(1-.557*u);
    const y=-.107-u*len;
    rows.push([[x-width,y,0],[x+width,y,0]]);
  }
  surface(m,finish.bronze,()=>{
    for(const d of sides){
      const blade=vane(m,rows,gold,bronze,{axis:[0,0,d],camber:.029,vein:0xfff8a6,band:.139});
      m.sweep(rows.map((r,j)=>[...blade(j/n,.46,.003),.008*(1-j/n),0xfff5b2]),5);
    }
    for(const d of sides){
      m.curve([[0,-.103,0,.041,brown],[.098*d,-.087,.005,.027,brass],
        [.151*d,-.114,.013,.022,gold],[.131*d,-.149,.018,.013,brass],
        [.097*d,-.121,.021,0,bronze]],7);
      loop(m,.072*d,-.109,.024,.041,.036,.01,gold,10);
    }
    m.curve([[0,-.078,0,.034,bronze],[0,.056,0,.035,gold],[-.018,.116,0,.046,brass],
      [-.087,.132,.013,.038,bronze],[-.096,.09,.036,.017,gold],[-.051,.103,.037,.005,brown]],8);
    bead(m,0,-.107,.053,.034,0xf06a29);
  });
}

export function kerisSpirit(m,p){
  const {hit,t}=p,i=phase(p);
  const hand=i>2?1:-1;
  const z=.25*hit;
  m.group(0,.711+.043*Math.sin(4.371*t)-.059*hit,z,0,()=>{
    m.lathe([[-.173,.086,.119,brown],[-.074,.224,.208,bronze],[.011,.263,.251,gold],
      [.102,.239,.213,brass],[.167,.173,.143,gold,-.026],
      [.247,.089,.067,brass,-.082,0,.039*hand],[.297,0,0,silk,-.152,0,.119*hand]],17,true,true);
    expression(m,brass,true,false,true);
    const y=.046+.107*hit;
    const x=hand*(.296-.069*hit),grip=[x,y,.208+.264*hit];
    m.curve([[.136*hand,-.089,-.011,.091,bronze],[.291*hand,-.041,.096,.061,brass],
      [...grip,.057,gold]],8);
    m.group(...grip,.263*hand,()=>undyed(m,()=>keris(m,p,i)),1,-.273-hit*1.201,-.35*hand+.1*p.step);
    for(let j=-1;j<=1;j++)bead(m,x,y+.034*j,grip[2]+.018,.038,gold);
    const palm=[-.287*hand,-.133+.074*hit,.201];
    m.curve([[-.127*hand,-.076,-.019,.083,bronze],[-.296*hand,-.164,.091,.061,brass],[...palm,.054,gold]],8);
    for(let j=-1;j<=1;j++){
      m.curve([[...palm,.026,brass],[palm[0]+.039*j,palm[1]+.022,.283,.021,gold],
        [palm[0]+.057*j,palm[1]-.061,.332,0,gold]],6);
    }
    for(let j=0;j<(i%3)+2;j++){
      const f=j/(i%3+1),y=-.379+.284*f;
      const w=-hand*(.403+.304*f),v=-.127-.163*f;
      vapour(m,p,[[0,-.063,-.016,.123,gold],[-.083*hand,-.221,-.097,.123,brass],
        [w*.419,y-.153+.149*f,-.124-.115*f,.093,bronze],[w*.807,y-.139+.151*f,v,.074,gold],
        [w,y-.047+.074*f,v-.133,.052,brass],[w*.881,y+.096+.059*f,v-.156,.041,gold],
        [w*.684,y+.077+.053*f,v-.161,.028,brass],[w*.717,y+.041+.04*f,v-.181,.014,pearl],
        [w*.782,y+.093+.038*f,v-.211,0,silk]],j);
    }
    vapour(m,p,[[.025*hand,.173,-.081,.102,brass],[.089*hand,.279,-.143,.052,brass],
      [.114*hand,.313,-.216,.031,gold],[.057*hand,.347,-.236,.016,gold],
      [.013*hand,.317,-.244,.014,brass],[.031*hand,.287,-.246,0,silk]],.83,.44);
    if(i!==0)for(const d of sides)for(let j=0;j<(i%3)+1;j++){
      const x=.261+.094*j,y=.297-.081*j;
      vaneTip(m,[.094*d,.107,0],[x*.83*d,y*.841,-.091],[x*d,y,-.211],
        [.061,.028,.011],brass,shade(gold,.68));
    }
  },1,.082*hit);
}
