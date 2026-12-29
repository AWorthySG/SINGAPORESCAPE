import {sides,shade,lock,gold,pearl} from '../creatures/shapes.js';
import {ear} from '../creatures/fiends.js';
import {vaneTip} from '../creatures/vanes.js';
import {bead} from '../../preview-3d/models/figure.js';
import {steps,phase,gaze,digits,laugh} from './smallFolk.js';

const bark=0x813d21,skin=0xc67843,base=0x382332,hair=0x533039,copper=0xad6944;
const styles=[
  // Length of the rear locks, flare, sweep, forelock height, braids.
  [.573,.333,.096,.246,0],[.473,.403,-.137,.327,2],[.532,.351,.172,.306,3],
  [.401,.511,.107,.294,1],[.677,.363,-.081,.331,2],[.549,.327,-.123,.342,4]
];
function tresses(m,p,mode){
  const [len,width,sweep,h,n]=styles[mode];
  const count=m.coarse?9:15;
  const wave=Math.sin(p.t*4.751+mode);
  for(let j=0;j<count;j++){
    const a=1.286+3.713*j/(count-1),x=Math.sin(a),z=Math.cos(a);
    const l=len*(.911+.137*Math.sin(j*3.884))*(mode===3?.782:1);
    const v=x*width*(mode===3?1.42:mode===5?1.276:1);
    const w=.079*Math.sin(p.t*3.192+j*.868);
    const rake=.101*Math.cos(1.616*j+mode);
    const curl=.11*Math.sin(j*1.218)+wave*.051;
    const q=[[.084*x,.174,.042*z,.069,base],[.249*x,.137,.207*z-.014,.108,hair],
      [.269*x,-.051,.241*z-.053,.097,j%2?base:hair],[v+w,-l*.461,.246*z-.118,.071,hair],
      [v+.119*x+w,-l*.682,.207*z-.137+rake,.046,j%2?base:copper],
      [v+.089*x+w*1.19,-l*.91,.231*z-.147+curl,.029,hair],
      [v+w,-l+.051*Math.sin(j*1.296),.262*z-.233+curl,.017,base],
      [v+w+curl,-l+.107,.193*z-.316+rake*.517,.003,base]];
    m.curve(q,8);
    if(!m.coarse)m.curve(q.map(([u,y,b,r],i)=>[u+x*r*.97,y,b+z*r,.009-.0013*i,
      j%3?copper:shade(hair,1.223)]),4);
  }
  for(let i=-3;i<=3;i++){
    const x=.067*i,lean=x*.61+sweep,a=.029*i*i;
    m.curve([[.031*i,.154,.036,.068,base],[x,h+.021*Math.sin(i*2.816)-a*.317,.031,.073,hair],
      [x+lean*.611,h-.039-a*.487,.164-a*.319,.052,shade(hair,1.137)],
      [x+lean,h-.139-a*.674,.22-a*.256,.003,base]],8);
    lock(m,x,.162,.026,-sweep-.061,h*.683-a*.43,-.187,.064,hair,base);
  }
  for(const d of sides){
    for(let j=0;j<3;j++){
      const x=d*(.183-.043*j),l=.134+.027*j;
      m.curve([[x,.14,-.101,.048,hair],[x-.043,.227,-.19,.071,base],
        [x+d*l,.216-j*.031,-.229,.038,hair],[x+d*l*.96,.087-j*.061,-.184,.002,copper]],8);
    }
  }
  if(n)for(const d of sides){
    const x=d*.272;
    for(let j=0;j<n;j++){
      const h=.072*j,dx=.019*Math.sin(j*3.141+.981);
      m.curve([[x,.123-h,.07,.035,copper],[x+.026*d,.071-h,.103,.048,base],
        [x+dx,.049-h,.089,.033,hair]],6);
    }
    if(mode===3||mode===4){
      // Elongate the swept temple locks, holding them back with two
      // copper bindings. Longer tresses are weighted towards the tips.
      const x1=(mode===4?.293:.433)*d,y1=mode===4?.421:.266;
      m.curve([[.159*d,.143,-.051,.087,hair],[.216*d,.252,-.119,.072,copper],
        [x1*.937,y1+.037,-.211,.069,hair],[x1,y1+.083,-.259,.042,base],
        [x1+.088*d,y1+.113,-.303,.002,copper]],8);
      bead(m,x1*.947,y1+.037,-.209,.071,gold);
    }
    const y=.091-.071*n;
    bead(m,x,y,.083,.039,gold);
    lock(m,x,y,.083,.164*d,-.191,.031*wave,.049,base,copper);
  }
}

export function jenglot(m,p){
  const mode=phase(p),{t,hit}=p;
  const h=[.341,.372,.321,.321,.393,.417][mode]+.051*Math.abs(p.step);
  const sway=Math.sin(t*4.043+mode);
  steps(m,p,h,skin,.139,.123,.111);
  m.group(0,h,.079*hit,.161*Math.cos(mode*2.517)*(1-hit),()=>{
    m.lathe([[-.109,0,0,bark],[-.072,.157,.127,bark],[.011,.151,.11,bark],
      [.171,.192,.129,copper],[.23,.119,.108,skin],[.247,0,0,bark]],14,true,true);
    for(let j=0;j<3;j++){
      const n=8+2*j;
      for(let i=0;i<n;i++)m.group(0,.179-j*.078,0,i*6.283/n+.271*j,()=>{
        const r=.271-.026*j+.017*Math.cos(i*2.647);
        vaneTip(m,[0,0,.076],[.011,-.082,.195],[.031,-.198+.032*Math.sin(i),r],
          [.081,.019,.014],i%2?bark:copper,0xb6734f);
      });
    }
    for(const d of sides){
      const wrist=[d*(.217+.031*sway+(mode===3?.134:mode===4?.091:0)),.069+d*.032*sway+(mode===4?.141:0),.251+.287*hit];
      m.curve([[d*.14,.159,.017,.074,bark],[d*.253,.171,.083,.053,skin],
        [d*.26,.143,wrist[2]*.684,.044,copper],[...wrist,.039,skin]],8);
      m.group(...wrist,-.213*d,()=>digits(m,d,skin,.984,true,.052),1,.398);
      for(let i=-1;i<=1;i++)lock(m,.221*d,.174,i*.043+.113,.116*d,.012-.026*i,.051,
        .043,bark,copper);
    }
    m.group(0,.382,.099+.043*hit,(mode===3||mode===5?-.276:.16)+.174*sway,()=>{
      m.lathe([[-.166,0,0,bark],[-.129,.128,.132,skin,.033],[-.037,.229,.191,skin,.023],
        [.071,.231,.213,skin],[.164,.167,.146,copper],[.213,0,0,base]],16,true,true);
      tresses(m,p,mode);
      for(const d of sides){
        m.group(.187*d,-.016,.161,d*.326,()=>ear(m,d,.231,skin,bark,-.311),.771);
        m.group(.101*d,.012,.194,d*.431,()=>gaze(m,d,.059,skin,0x89471c));
      }
      m.group(0,-.084,.191,0,()=>laugh(m,p,.069,true));
      if(mode===2||mode===5)for(const d of sides)for(let i=0;i<(mode===5?3:2);i++){
        vaneTip(m,[d*.149,.207,-.113],[d*(.207+.034*i),.351-.016*i,-.131],
          [d*(.236+.094*i),.476-.083*i,-.221],[.041,.021,.019],copper,pearl);
      }
    },1,.107*hit-.089,-.113+.086*sway);
  },1,.151+.269*hit);
}
