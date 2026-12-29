import {blade} from '../creatures/foliage.js';
import {vane,vaneTip} from '../creatures/vanes.js';
import {bell,bead,sides,gold,brass,gleam,shade,ice,gem,leaf} from './forms.js';
import {tau} from './finish.js';

const bark=0x713e27,wax=0xec9f27,dew=0xffd057;
function comb(m,x,y,z,size){
  m.group(x,y,z,0,()=>{
    m.curve([[0,.046,0,.013,bark],[.009,-.032,0,.019,bark],[0,-.126,0,.012,gold]],6);
    m.lathe([[-.262,0,0,brass],[-.229,.069,.056,wax],[-.177,.093,.069,dew],
      [-.126,.08,.063,wax],[-.089,.044,.034,brass],[-.072,0,0,gold]],9,true,true);
    for(let i=-1;i<=1;i++)m.ellipsoid(.043*i,-.15-.037*(i%2),.054,.019,.022,.013,
      i?gold:bark,6,4);
    if(!m.coarse)bead(m,.024,-.253,.014,.014,dew);
  },size,.18,.127);
}
function timber(m,c,x,y,z,r){
  m.curve([[.009,-.132,-.065,r,c],[x*.251,.054,z*.323,r*.842,shade(c,.78)],
    [x*.48,y*.804,z*.63,r*.496,c],[x*.776,y*.829,z*.728,r*.344,shade(c,1.18)],
    [x,y,z,.017,c]],8);
}
// Tualang has a very tall trunk and broad horizontal flowering limbs.
// The rainwood grove grew in two tiers on opposite sides of the crown.
export function honeyTree(m,p,s,chip,clump){
  const wild=p.form?.lair;
  for(let i=0;i<7;i++){
    if(chip&&i%2)continue;
    const a=tau*i/7+.25,r=(wild?.448:.358)+.069*Math.cos(3*i);
    const x=Math.sin(a)*r,z=Math.cos(a)*r-.032;
    const h=(wild?.141+.211*Math.cos(a):.301)+.024*Math.cos(i*2);
    timber(m,p.c,x,h,z,.064);
    clump(m,p,s,x,h,z,.196,i);
    if(i%2&&i!==3)comb(m,x,h-.023,z+.06,wild?1:.738);
  }
  if(chip)return;
  for(let i=-1;i<2;i++){
    const x=.19*i-.076,z=i===0?-.069:.043,h=wild?.457-.055*i*i:.386-.043*i;
    timber(m,p.c,x,h,z,.093);
    clump(m,p,s,x,h,z,wild?.224:.197,i+9);
  }
}
function glassGarden(m,chip){
  for(let i=0;i<12;i++){
    if(chip&&i%3===0)continue;
    const a=i*tau/12,tall=i%2===1;
    m.group(0,0,0,a,()=>{
      const h=tall?.488:.288,z=tall?.337:.592,c=tall?0xdb3376:0xf581ae;
      const tip=[0,h,z];
      vaneTip(m,[0,-.073,.087],[0,h*.44,z*.721],tip,[.097,.063,.018],c,0x844083);
      for(const d of sides)m.sweep([[.019*d,-.063,.085,.021,brass],
        [.076*d,h*.187,z*.512,.014,c],[.097*d,h*.638,z*.899,.021,c],
        [.061*d,h*.976,z*.981,.013,gleam],[...tip,.007,ice]],6,true);
      gem(m,0,h-.022,z,.042,ice);
    });
  }
  m.frustum(0,.039,0,.138,.242,.154,0x862e7b,12);
}
function chimes(m,p,chip){
  for(const d of sides){
    const x=d*(d>0?.526:.461);
    timber(m,p.c,x,.327,.09,.107);
    for(let j=0;j<3;j++){
      const h=.411+.116*Math.sin(2.4*j+d),z=.164-.169*j;
      const u=x+.169*d*(1-j*.73),r=1.086-j*.063;
      m.curve([[x*.76,.262,.073,.051,bark],[x,.347,.09,.043,p.c],
        [x-.033*d,h+.071,z,.032,bark],[u,h,z,.01,p.c]],7);
      for(let i=0;i<4;i++)leaf(m,u,h,z,i*1.46,.169-j*.014,i%2?0x639d35:0xb6df55,-.529+.156*i);
      if(chip)continue;
      m.curve([[u,h,z,.015,brass],[u+.021*d,h-.117,z,.009,bark],[u,h-.223,z,.014,gold]],6);
      bell(m,u,h-.247,z,.073*r,gold);
    }
    if(!chip)for(let i=0;i<3;i++){
      const z=.028-.119*i;
      m.curve([[.219*d,.084,-.022,.037,bark],[.359*d,.031,z,.062,p.c],
        [(.518+.031*i)*d,-.119,z,.055,p.c],[.576*d,-.372,z-.056,.033,bark],
        [(.633+.057*i)*d,-.524-.039*i,z+.039,.011,p.c]],8);
    }
  }
}
export function rainCrown(m,p,s,chip,clump){
  if(s.pink)return glassGarden(m,chip);
  if(s.bell)return chimes(m,p,chip);
  if(s.tembusu){
    // A wind-bent leader and an open branch above the smiling face.
    for(let j=0;j<7;j++){
      if(chip&&j%2)continue;
      const d=j>2?1:-1;
      const x=d*(.144+.157*(j%3)),z=.223*Math.sin(j*2.355);
      const h=.217+.429*x+.081*Math.cos(j*4);
      timber(m,p.c,x,h,z,.091);
      clump(m,p,s,x,h,z,.206,j);
    }
    return;
  }
  for(let i=0;i<8;i++){
    if(chip&&i%2===0)continue;
    const a=i*tau/8,x=.545*Math.sin(a),z=.339*Math.cos(a),h=.122+.116*Math.cos(3*a);
    timber(m,p.c,x,h,z,.078);
    clump(m,p,s,x,h,z,.206,i);
    if(Math.abs(x)>.22){
      const l=.389+.119*Math.cos(a*7);
      for(let j=-1;j<2;j++){
        const u=x+.076*j;
        m.curve([[x,h,z,.033,p.c],[u,h-.107,z,.019,bark],
          [u+.043,h-.164,z-.052,.022,p.c],[u-.031,h-l,z,.008,p.c]],7);
        for(let k=1;k<4;k++)m.group(u,h-l*k*.249,z,j*.988+k,()=>{
          blade(m,.119,.045,.861,k%2?0x528839:0x72ae36,.031,true);
        });
        bead(m,u-.031,h-l,z,.044,0xc52642);
      }
    }
  }
  timber(m,p.c,0,.329,-.054,.088);
  clump(m,p,s,0,.329,-.054,.26,0);
}
export function laksa(m,p,chip){
  for(let i=0;i<13;i++){
    if(chip&&i%3===0)continue;
    const a=i*tau/13;
    m.group(0,0,0,0,()=>{
      const h=.431+.046*Math.cos(3*a)+.028*(i%2);
      const w=i%2?.128:.151,z=i%2?.011:-.057;
      const rows=[[.127,.27,-.121],[.214,.82,-.061],[.271,1,z],[.34,.86,z-.022],
        [h-.044,.437,z-.041],[h,.017,z-.082]].map(([y,r,f])=>
          sides.map(d=>[d*r*w+.042*y,y,f]));
      const leafSkin=vane(m,rows,i%2?p.c:0x41923d,0x184e38,{camber:.064,vein:0x9ec648});
      if(!m.coarse){
        m.sweep([0,.22,.46,.613,.819,1].map(u=>[...leafSkin(u,.5,.004),.005,0xb0d941]),5);
        for(const d of sides)for(let j=0;j<2;j++){
          const s=.36+.183*j;
          m.sweep([0,.318,.64,1].map(v=>[...leafSkin(s+v*.172,.5+d*v*.398,.005),
            .006-.004*v,0xafd855]),4);
        }
      }
      if(i%2)bead(m,...leafSkin(.58,.539,.006),.029,gold);
    },1,0,-a);
  }
  for(let i=0;i<7;i++)m.group(0,0,-.077,0,()=>{
    vaneTip(m,[0,0,0],[0,.166,-.094],[.057,.326,-.036],[.112,.04,.01],p.c,0x23613b);
  },1,0,i*tau/7);
}
