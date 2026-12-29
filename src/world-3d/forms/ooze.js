import {blade,whorl} from '../creatures/foliage.js';
import {sides,pearl,gold} from '../creatures/shapes.js';
import {vaneTip} from '../creatures/vanes.js';
import {crag} from '../creatures/masonry.js';
import {bead} from '../../preview-3d/models/figure.js';
import {undyed} from '../paint/palette.js';

// Height, spread, ridge near the top, lean and number of radial folds.
// A bouncing puddle needs its own squash curve; toppings and eyes
// must use the same deformed surface all the way through the jump.
const recipe={
  swamp_slime:[[1,1,.12,.037,6],[1.036,1.074,.087,-.063,5],[1.114,.907,.084,-.076,7],
    [.876,1.096,.114,.064,4],[.958,1.067,.137,.061,8],[1.117,.956,.134,-.062,7]],
  lumpur_slime:[[.871,1.078,.026,-.07,5],[1.087,.953,.116,.084,7],[.87,1.137,.084,-.048,9],
    [1.093,.856,.131,.041,4],[1.182,1.111,.013,-.112,7],[.948,1.001,.176,.039,6]],
  slag_slime:[[1.067,.939,.023,-.049,5],[1.038,1.043,.11,.077,7],[.947,.918,.192,-.019,6],
    [.934,1.134,.146,.066,6],[1.071,1.083,.072,-.073,5],[1.144,.969,.08,.093,8]],
  laksa_slime:[[.967,.971,.069,.088,8],[.896,1.051,.217,-.094,7],[1.103,.897,.187,.067,6],
    [1.128,.917,.157,-.064,6],[1.086,1.009,.129,.04,8],[.961,1.03,.127,-.063,5]]
};
export function pouring(p){
  const {habitat,stage,rank=0}=p.form||{};
  const marsh=p.key==='swamp_slime';
  const mode=marsh?rank:(stage==='elder'?1:stage==='ancient'?2:0)+(habitat?3:0);
  const [height,width,ridge,lean,n]=(recipe[p.key]||recipe.swamp_slime)[mode]||recipe.swamp_slime[0];
  const shift=marsh&&habitat?-1:1;
  const phase=p.t*(5+.6*Math.cos(mode*1.171))+2.113*mode+shift*1.384;
  const lift=.036*Math.sin(phase)+.125*Math.abs(p.step)-.108*p.hit;
  const body=height*.601+lift;
  const r=(.466-.472*lift)*width;
  return {mode,body,r,ridge,n,lean:lean*shift+.032*Math.sin(phase-1.137)};
}

function marshFlower(m,p,x,y,z,scale){
  m.group(x,y,z,0,()=>{
    whorl(m,7,.147,.058,0xffbce8,.566,.226);
    whorl(m,6,.119,.043,0xffefee,1.02,.084);
    bead(m,0,.071,0,.039,gold);
  },scale,-.142,.073*Math.sin(p.t*4));
}
export function pads(m,p,edge,body,mode){
  const field=!!p.form?.habitat;
  const k=field?0x179368:0x61bc24;
  const count=[2,4,3,4,5,6][mode]-(field?1:0);
  for(let j=0;j<count;j++){
    const a=(j+.5)*6.283/count;
    const [x,y,z]=edge(a,.103,-.074);
    const height=.016*Math.cos(a+p.t*4.27);
    const span=.126+.027*mode+.052*Math.sin(j*2.402);
    m.group(x,y,z,a,()=>{
      m.curve([[0,.043,-.051,.081,0x1a9432],[0,.021,.086,.078,k],
        [0,-.014+height*.411,span,.056,k],[.041,height,span+.033,.02,0xc6ef69]],7);
      if(j%2===0)bead(m,.006,.063,span,.015,pearl);
    });
  }
  if(!field&&mode<2)return;
  for(const d of sides){
    const a=d*(mode%2?1.512:2.05);
    const u=[.044,.136,.117,.255,.121,.227][mode];
    const start=edge(a,body*(mode===1?.416:mode===3&&field?.854:.682),-.032);
    const h=u+.062*d+.042*Math.cos(p.t*3.69+d),l=field?.242:.169;
    m.group(...start,a,()=>{
      if(mode===3&&field){
        // An open pitcher on a fishing-line tendril. Its lid flicks on
        // recoil, but the lower socket always rides the bouncing bell.
        const b=h+.057*d,stalk=0x277340;
        m.curve([[0,0,0,.048,k],[-.097,b*.719,l*.53,.027,stalk],
          [.063,b,l,.017,0x8ac234],[.078,b-.091,l+.089,.021,stalk]],7);
        m.group(.078,b-.049,l+.073,1.076*d,()=>{
          m.lathe([[-.096,0,0,stalk],[-.064,.067,.067,0x7eac22],[.047,.082,.104,k],
            [.114,.071,.085,0xff7d47],[.154,.109,.12,0xf36142],[.168,.099,.105,0xffc36e],
            [.12,.066,.073,0x852246],[.069,0,0,0x361436]],11,true,true);
          m.group(0,.147,-.097,0,()=>blade(m,.194,.106,.266,0xf16836,.016,true),
            1,-1.213+.38*p.hit+.12*Math.sin(p.t*4.61+d));
        },d>0?1.192:.862,.081,-.31*d);
        return;
      }
      m.curve([[0,0,0,.048,k],[-.042,h*.617,l*.441,.026,k],
        [.013,h,l,.013,0x9cad30]],7);
      m.group(.013,h,l,0,()=>blade(m,l,.098,.415,0x74ad2b,.024,true),1,-.216);
      if(field&&(mode===1||mode===4||d>0))marshFlower(m,p,.016,h,l,.836+.113*d);
      else for(let j=0;j<=2;j++){
        const x=(j-1)*.067;
        m.curve([[.013,h,l,.009,k],[x,h+.084,l+.046,.009,k],
          [x+.019,h+.154+.021*j,l+.023,.014,j%2?gold:0xa26022]],6);
      }
    });
  }
}
export function bank(m,p,edge,h,mode){
  const d=mode%2?-1:1;
  for(const side of sides){
    const claw=side===d||mode===2||mode===5;
    const a=side*(claw?1.511:1.81);
    const span=[.177,.258,.213,.242,.171,.293][mode];
    const lift=[.144,.231,.196,.125,.293,.171][mode]+.17*p.hit;
    const mud=0x85452c,red=0xd23d21;
    m.group(...edge(a,h*.38,-.052),a,()=>{
      m.curve([[0,0,0,.082,mud],[0,-.064,.111,.094,0xb56e36],[0,lift*.486,.165,.071,mud],
        [0,lift,span,.051,claw?red:mud]],8);
      if(claw){
        m.group(0,lift,span,-a+.067*side,()=>{
          m.curve([[0,0,-.018,.048,red],[.023*side,.078,.019,.079,0xff7522],
            [.068*side,.169,.031,.046,red],[.017*side,.213,.024,.005,0xffce63]],8);
          m.group(0,.049,.012,0,()=>{
            m.curve([[0,0,0,.056,red],[-.067*side,.041,.039,.04,0xff7425],
              [-.043*side,.119,.021,.004,0xffbc52]],7);
          },1,0,-.519*side*(1-p.hit));
        },.972+.073*mode,-.282,.364*side);
      }else{
        m.group(0,lift,span,0,()=>whorl(m,4,.154,.066,0x6fb440,.471,.272,.023,true));
      }
    });
  }
}

// Cooled basalt breaks along the lower lip. Leave the expression clear
// while the brighter veins climb from the molten base towards the vent.
export function lava(m,p,edge,h,mode){
  const count=[7,8,5,6,9,7][mode],pulse=Math.sin(p.t*5.8);
  for(let j=0;j<count;j++){
    const a=(j+.063)*6.283/count;
    const height=h*(.314+.283*Math.sin(4.705*j+mode)+.351*(Math.cos(a)<.651));
    if(Math.cos(a)<.691){
      const arc=Array.from({length:6},(_,i)=>[...edge(a+.036*(i%2),.064+height*i/6,.007),
        .023-.003*i,i%2?0xff7311:0xffca49]);
      m.sweep(arc,6,true);
      if(!m.coarse)m.sweep(arc.map(([x,y,z,r])=>[x,y,z+.005,r*.502,0xffec85]),5);
    }
    if(Math.cos(a)>.802||(a>0&&a<1.084))continue;
    const start=edge(a,.078,-.017);
    m.group(...start,a,()=>{
      crag(m,0,.019,0,.136,.105,.144,j%2?0x322c43:0x4a3947,-.237*j);
      if(Math.cos(a)>.717)return;
      const height=[.146,.167,.311,.202,.216,.317][mode]+.028*pulse;
      const d=height*(1.157-.496*Math.sin(j*2.407));
      m.sweep([[0,0,-.022,.088,0x5c3d3d],[.024,d*.347,.086,.069,0x3b283e],
        [.042,d,.191,.007,0x957371]],5,true);
    });
  }
  if(mode===4){
    // The older field vent has a split lip with cooling slag running
    // down the longer side. Alternate the two plumes on a short beat.
    for(const d of sides){
      const chimney=d>0?.364:.214;
      m.group(d*.133,h-.131,-.084,0,()=>{
        m.lathe([[0,.094,.096,0x4d292d],[.076,.132,.116,0x291f36],
          [chimney*.758,.117,.087,0x70423f],[chimney,.127,.119,0x482732],
          [chimney+.023,.111,.104,0xf39c32],[chimney+.024,.093,.074,0x941d25],
          [chimney-.031,0,0,0xfe7515]],7);
        for(let i=-1;i<=1;i++){
          const y=chimney+.091+.068*d*pulse-.053*i*i;
          vaneTip(m,[i*.067,chimney-.031,0],[i*.056,y-.027,.023],
            [i*.039+.047,y+.091,-.043],[.041,.014,.021],0xffd461,0xef3d1c);
        }
      },1,-.214,-.369*d);
    }
  }else if(mode===2||mode===3||mode===5){
    const d=mode===3?-1:1;
    const length=mode===2?.439:.322;
    m.group(d*.101,h-.063,-.187,.432,()=>{
      m.lathe([[0,.079,.092,0x41243a],[.123,.107,.106,0x5d4055],
        [.148,.093,.081,0xff8f1a],[.264,.096,.086,0x562e30],
        [length,.121,.117,0x39233a],[length+.018,.088,.089,gold],[length,.017,.017,0xffca41]],8);
      for(let j=-1;j<=1;j++){
        const v=length+.127+.062*Math.sin(j*2.941+p.t*7);
        vaneTip(m,[0,length,0],[.049*j,v,-.02],[.071*j,v+.086,-.111],
          [.042,.009,.018],0xff9c27,0xf34d21);
      }
    },1,-.451,.19*d);
  }
}
export function noodles(m,p,edge,h,mode){
  const count=[2,3,3,4,2,3][mode];
  const lift=[.134,.082,.245,.172,.228,.193][mode];
  undyed(m,()=>{
    for(const d of sides){
      const a=d*(1.426+.131*mode),t=p.t*4.527+d;
      m.group(...edge(a,h*.536,-.048),a,()=>{
        for(let j=0;j<count;j++){
          const x=(j-.5*(count-1))*.046;
          const l=.237+.071*Math.sin(t)+.043*j;
          const row=[];
          for(let i=0;i<=13;i++){
            const u=i/13,wave=Math.sin(u*3.141);
            row.push([x+.037*Math.sin(u*5+t),lift*wave*.83-.187*u*u+.018*j,
              l*wave+.061*u,.018-.003*u,j%2?0xffcc5d:0xffedac]);
          }
          m.curve(row,6);
        }
        if(mode===5||mode===2||d<0){
          const x=.217+.064*Math.sin(t);
          m.group(0,.032+lift*.811,x,0,()=>{
            m.lathe([[-.037,0,0,0xce4a42],[-.028,.098,.097,0xf68074],
              [.013,.098,.098,pearl],[.021,.084,.084,pearl],[.021,0,0,pearl]],12,true);
            const curl=[];
            for(let i=0;i<21;i++){
              const a=i*.592;
              curl.push([.003*i*Math.sin(a),.023,.003*i*Math.cos(a),.009,0xf37a77]);
            }
            m.sweep(curl,4);
          },1,.797,d*.771);
        }
      });
    }
  });
}
